#!/usr/bin/env bash
# Fails when the shop does not answer, or when one of its containers is not healthy, such as a backup that stopped.
#
# Required: HOSTINGER_API_KEY, HOSTINGER_VM_ID. Optional: DOMAIN. All as in deploy.sh
set -euo pipefail

vm_id=${HOSTINGER_VM_ID#srv}
if [ -n "${DOMAIN:-}" ]; then
  domains=("$DOMAIN" "admin.$DOMAIN")
else
  domains=("butcher-shop.srv$vm_id.hstgr.cloud" "butcher-shop-admin.srv$vm_id.hstgr.cloud")
fi
failed=0

for domain in "${domains[@]}"; do
  # Three tries in half a minute, so a release or a lost packet is not an alarm
  if curl -fsS --max-time 10 --retry 3 --retry-delay 10 --retry-all-errors "${SCHEME:-https}://$domain/api/health" 2>/dev/null | grep '"status":"ok"' >/dev/null; then
    echo "Online: $domain"
  else
    echo "::error::$domain does not answer"; failed=1
  fi
done

url="${HOSTINGER_API_URL:-https://developers.hostinger.com}/api/vps/v1/virtual-machines/$vm_id/docker/butcher-shop/containers"
if containers=$(curl -fsS --max-time 30 --retry 3 --retry-all-errors -H "Authorization: Bearer $HOSTINGER_API_KEY" "$url"); then
  sick=$(jq -r '.[] | select(.state != "running" or .health == "unhealthy") | "\(.name): \(.state) \(.health // "")"' <<<"$containers")
  [ "$(jq length <<<"$containers")" -ge 5 ] || sick="${sick:+$sick, }some containers are missing"
  if [ -n "$sick" ]; then echo "::error::${sick//$'\n'/, }"; failed=1; else echo "All containers are healthy"; fi
else
  echo "::error::Hostinger did not say how the containers are"; failed=1
fi
exit $failed
