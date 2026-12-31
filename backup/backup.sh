#!/usr/bin/env bash
# Every day at 4 in the morning, and once at the start: a copy of the database and of the pictures goes to the storage.
# "backup once" makes one copy and ends.
set -euo pipefail
source /usr/local/lib/storage.sh

make_backup() (
  set -euo pipefail
  name=$(date -u +%Y-%m-%dT%H-%M-%SZ).dump
  # Into a file first: straight into the storage, a dump that fails halfway would look like a good one.
  # The same file every time, so nothing piles up
  pg_dump --format=custom --file=/tmp/copy.dump
  pg_restore --file=/dev/null /tmp/copy.dump
  rclone copyto /tmp/copy.dump "backup:database/$name"
  # After the database, so every picture that it names is there. Pictures never change, and old copies need the old ones
  rclone copy /uploads backup:uploads --ignore-existing
  # Older than a month, and only once there is a new one
  rclone delete backup:database --min-age 30d
  echo "Backup $name is in the storage"
)

if ! is_storage_set; then
  echo "WARNING: there are no backups. Set the BACKUP_ settings (see README)"
  [ "${1:-}" != once ] || exit 1
  touch /tmp/not-set
  exec sleep infinity
fi

open_storage
if [ "${1:-}" = once ]; then
  make_backup
  exit
fi

while true; do
  # Not in an "if": bash would then go on after an error inside, and call half a backup a good one
  set +e
  make_backup
  result=$?
  set -e
  if [ $result -eq 0 ]; then
    # The healthcheck in docker-compose.yml looks at how old this is
    touch /tmp/last-success
    next=$(date -d 'today 04:00' +%s)
    [ "$next" -gt "$(date +%s)" ] || next=$(date -d 'tomorrow 04:00' +%s)
    wait_seconds=$((next - $(date +%s)))
  else
    echo "ERROR: the backup failed. Trying again in 10 minutes"
    wait_seconds=600
  fi
  sleep "$wait_seconds"
done
