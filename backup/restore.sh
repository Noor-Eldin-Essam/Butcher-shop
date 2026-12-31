#!/usr/bin/env bash
# restore list          the copies in the storage
# restore check [COPY]  restores a copy into a temporary database, says what is in it, and removes that database
# restore run [COPY]    puts a copy in place of the shop's database, and brings back the pictures. Stop the server first
# Without COPY, the newest one.
set -euo pipefail
source /usr/local/lib/storage.sh

is_storage_set || { echo "Set the BACKUP_ settings first (see README)"; exit 1; }
open_storage

command=${1:-}
database=$PGDATABASE
restored=restored_$(date +%s)
# The other databases are managed from this one
export PGDATABASE=postgres
sql() { psql -XqAt -v ON_ERROR_STOP=1 "$@"; }

case $command in
  list) rclone lsf backup:database | sort; exit ;;
  check | run) ;;
  *) sed -n 's/^# //p' "$0"; exit 1 ;;
esac

copy=${2:-$(rclone lsf backup:database | sort | tail -n 1)}
[ -n "$copy" ] || { echo "There are no copies in the storage, or BACKUP_PASSWORD is not the one they were made with"; exit 1; }
if [ "$command" = run ]; then
  [ -w /uploads ] || { echo "Add --user 1000:1000, who owns the pictures"; exit 1; }
  users=$(sql -v name="$database" <<<"SELECT count(*) FROM pg_stat_activity WHERE datname = :'name'")
  [ "$users" = 0 ] || { echo "The database is in use. First: docker compose stop server"; exit 1; }
fi

echo "Restoring $copy"
rclone copyto "backup:database/$copy" /tmp/restore.dump
sql -c "CREATE DATABASE $restored"
pg_restore --dbname="$restored" --no-owner --exit-on-error /tmp/restore.dump
sql -d "$restored" -c "SELECT 'orders: ' || (SELECT count(*) FROM orders) || ', users: ' || (SELECT count(*) FROM users)
  || ', products: ' || (SELECT count(*) FROM products)"

if [ "$command" = check ]; then
  sql -c "DROP DATABASE $restored"
  echo "pictures: $(rclone lsf backup:uploads --recursive --files-only | wc -l)"
  exit
fi

rclone copy backup:uploads /uploads --ignore-existing
# The old database stays under another name, in case this was the wrong copy
sql --single-transaction -c "ALTER DATABASE \"$database\" RENAME TO before_$restored" \
  -c "ALTER DATABASE $restored RENAME TO \"$database\""
echo "Done. The database from before is kept as before_$restored. Now: docker compose start server"
