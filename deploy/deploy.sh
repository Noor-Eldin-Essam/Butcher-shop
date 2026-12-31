#!/usr/bin/env bash
# Deploys docker-compose.yml to a Hostinger VPS through the Docker Manager API,
# then waits until the new version answers on its public address.
#
# Required: HOSTINGER_API_KEY, HOSTINGER_VM_ID, POSTGRES_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD,
#           IMAGE_PREFIX, IMAGE_TAG
# Optional: DOMAIN (without it, the free srvXXXX.hstgr.cloud address is used)
#           SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM (without them, no emails)
#           BACKUP_S3_ENDPOINT, BACKUP_S3_REGION, BACKUP_S3_BUCKET, BACKUP_S3_KEY_ID, BACKUP_S3_SECRET,
#           BACKUP_PASSWORD (without them, no backups)
set -euo pipefail
cd "$(dirname "$0")/.."

for name in HOSTINGER_API_KEY HOSTINGER_VM_ID POSTGRES_PASSWORD ADMIN_EMAIL ADMIN_PASSWORD IMAGE_PREFIX IMAGE_TAG; do
  [ -n "${!name:-}" ] || { echo "::error::$name is not set"; exit 1; }
done

# Characters such as $ and # change meaning on their way through the environment file,
# and the admin could then not log in with the password they chose
if [[ ! $ADMIN_PASSWORD =~ ^[A-Za-z0-9]{12,72}$ ]]; then
  echo "::error::ADMIN_PASSWORD must be 12 to 72 English letters and digits"; exit 1
fi

if [ -n "${SMTP_HOST:-}" ]; then
  for name in SMTP_USER SMTP_PASSWORD MAIL_FROM; do
    [ -n "${!name:-}" ] || { echo "::error::SMTP_HOST is set, but $name is not"; exit 1; }
  done
  if [[ $SMTP_PASSWORD =~ [^A-Za-z0-9._-] ]]; then
    echo "::error::SMTP_PASSWORD can have English letters, digits, dots and dashes only, without spaces"; exit 1
  fi
fi

if [ -n "${BACKUP_S3_BUCKET:-}" ]; then
  for name in BACKUP_S3_ENDPOINT BACKUP_S3_KEY_ID BACKUP_S3_SECRET BACKUP_PASSWORD; do
    [ -n "${!name:-}" ] || { echo "::error::BACKUP_S3_BUCKET is set, but $name is not"; exit 1; }
  done
  if [[ $BACKUP_S3_SECRET$BACKUP_PASSWORD =~ [^A-Za-z0-9+/=._-] ]]; then
    echo "::error::BACKUP_S3_SECRET or BACKUP_PASSWORD has a character that does not survive the environment file"; exit 1
  fi
else
  echo "::warning::There are no backups: BACKUP_S3_BUCKET is not set (see README). Set it before the first real order"
fi

vm_id=${HOSTINGER_VM_ID#srv}
vm_url="${HOSTINGER_API_URL:-https://developers.hostinger.com}/api/vps/v1/virtual-machines/$vm_id"
poll=${POLL_SECONDS:-5}
project=butcher-shop

if [ -n "${DOMAIN:-}" ]; then
  store_domain=$DOMAIN
  admin_domain=admin.$DOMAIN
else
  store_domain=butcher-shop.srv$vm_id.hstgr.cloud
  admin_domain=butcher-shop-admin.srv$vm_id.hstgr.cloud
fi

# api METHOD PATH [JSON]: prints the response body. Only reads are retried.
api() {
  local method=$1 path=$2 response status attempts=1
  local args=(-sS --max-time 60 -w '\n%{http_code}' -X "$method"
    -H "Authorization: Bearer $HOSTINGER_API_KEY" -H 'Content-Type: application/json')
  if [ "$method" = GET ]; then attempts=4; else args+=(--data "$3"); fi
  while true; do
    response=$(curl "${args[@]}" "$vm_url$path") || response=$'\n000'
    status=${response##*$'\n'}
    response=${response%$'\n'*}
    if [[ $status == 2* ]]; then
      printf '%s' "$response"
      return
    fi
    attempts=$((attempts - 1))
    if [ "$attempts" -eq 0 ] || [[ $status == 401 || $status == 403 || $status == 404 ]]; then break; fi
    sleep "$poll"
  done
  echo "::error::Hostinger API: $method ${path:-/} returned $status $(jq -r '.message // .error // empty' <<<"$response" 2>/dev/null)" >&2
  return 1
}

# The VPS runs one action at a time
wait_unlocked() {
  local vm
  for _ in {1..60}; do
    vm=$(api GET "")
    [ "$(jq -r .actions_lock <<<"$vm")" = unlocked ] && return
    sleep "$poll"
  done
  echo "::error::The VPS is still busy with another action"; return 1
}

# start_project NAME FILE ENVIRONMENT
start_project() {
  local body action id state
  wait_unlocked
  body=$(jq -n --arg name "$1" --rawfile content "$2" --arg env "$3" \
    '{project_name: $name, content: $content, environment: $env}')
  action=$(api POST /docker "$body")
  id=$(jq -r .id <<<"$action")
  for _ in {1..120}; do
    action=$(api GET "/actions/$id")
    state=$(jq -r .state <<<"$action")
    case $state in
      success) return ;;
      error | cancelled) echo "::error::Deploying $1 ended with: $state"; return 1 ;;
    esac
    sleep "$poll"
  done
  echo "::error::Deploying $1 did not finish in time"; return 1
}

# wait_running NAME COUNT IMAGE_TEXT: all containers up, and one runs the expected image
wait_running() {
  local containers='[]'
  for _ in {1..60}; do
    containers=$(api GET "/docker/$1/containers")
    if jq -e --argjson count "$2" --arg image "$3" '
      length >= $count
      and all(.[]; .state == "running" and (.health // "" | IN("", "healthy")))
      and any(.[]; .image | contains($image))' <<<"$containers" >/dev/null; then
      return
    fi
    sleep "$poll"
  done
  echo "::error::$1 did not become healthy. Its logs are in hPanel, Docker Manager."
  jq -r '.[] | "\(.name): \(.state) \(.health // "")"' <<<"$containers"
  return 1
}

# wait_online URL: retries while DNS and the HTTPS certificate settle
wait_online() {
  for _ in {1..60}; do
    if curl -fsS --max-time 10 "$1" 2>/dev/null | grep '"status":"ok"' >/dev/null; then
      echo "Online: $1"; return
    fi
    sleep "$poll"
  done
  echo "::error::$1 does not answer. Check that the domain points to the VPS and that ports 80 and 443 are open."
  return 1
}

projects=$(api GET /docker)
if ! jq -e 'any(.[].containers[]?; .image | test("(^|/)traefik(:|@|$)"))' <<<"$projects" >/dev/null; then
  echo "Installing Traefik"
  start_project traefik deploy/traefik.yml ""
  wait_running traefik 1 traefik
fi

echo "Deploying $project ($IMAGE_TAG)"
start_project "$project" docker-compose.yml "IMAGE_PREFIX=$IMAGE_PREFIX
IMAGE_TAG=$IMAGE_TAG
POSTGRES_PASSWORD=$POSTGRES_PASSWORD
ADMIN_EMAIL=$ADMIN_EMAIL
ADMIN_PASSWORD=$ADMIN_PASSWORD
STORE_DOMAIN=$store_domain
ADMIN_DOMAIN=$admin_domain
SMTP_HOST=${SMTP_HOST:-}
SMTP_PORT=${SMTP_PORT:-}
SMTP_USER=${SMTP_USER:-}
SMTP_PASSWORD=${SMTP_PASSWORD:-}
MAIL_FROM=${MAIL_FROM:-}
BACKUP_S3_ENDPOINT=${BACKUP_S3_ENDPOINT:-}
BACKUP_S3_REGION=${BACKUP_S3_REGION:-}
BACKUP_S3_BUCKET=${BACKUP_S3_BUCKET:-}
BACKUP_S3_KEY_ID=${BACKUP_S3_KEY_ID:-}
BACKUP_S3_SECRET=${BACKUP_S3_SECRET:-}
BACKUP_PASSWORD=${BACKUP_PASSWORD:-}"
wait_running "$project" 5 "butcher-shop-server:$IMAGE_TAG"

wait_online "https://$store_domain/api/health"
wait_online "https://$admin_domain/api/health"
