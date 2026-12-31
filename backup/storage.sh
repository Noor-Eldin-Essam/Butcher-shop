# shellcheck shell=bash
# Where the copies go: an S3 bucket, encrypted before anything leaves this server. Used by backup.sh and restore.sh.

is_storage_set() {
  [ -n "${BACKUP_S3_ENDPOINT:-}" ] && [ -n "${BACKUP_S3_BUCKET:-}" ] && [ -n "${BACKUP_S3_KEY_ID:-}" ] &&
    [ -n "${BACKUP_S3_SECRET:-}" ] && [ -n "${BACKUP_PASSWORD:-}" ]
}

# rclone reads these instead of a settings file. "backup:" is the encrypted view of the bucket
open_storage() {
  export RCLONE_CONFIG=/dev/null
  export RCLONE_CONFIG_BUCKET_TYPE=s3 RCLONE_CONFIG_BUCKET_PROVIDER=Other
  export RCLONE_CONFIG_BUCKET_ENDPOINT=$BACKUP_S3_ENDPOINT RCLONE_CONFIG_BUCKET_REGION=${BACKUP_S3_REGION:-auto}
  export RCLONE_CONFIG_BUCKET_ACCESS_KEY_ID=$BACKUP_S3_KEY_ID RCLONE_CONFIG_BUCKET_SECRET_ACCESS_KEY=$BACKUP_S3_SECRET
  # The key may be for this bucket only, and does not need the right to make one
  export RCLONE_CONFIG_BUCKET_NO_CHECK_BUCKET=true
  export RCLONE_CONFIG_BACKUP_TYPE=crypt RCLONE_CONFIG_BACKUP_REMOTE=bucket:$BACKUP_S3_BUCKET/butcher-shop
  RCLONE_CONFIG_BACKUP_PASSWORD=$(printf '%s' "$BACKUP_PASSWORD" | rclone obscure -)
  export RCLONE_CONFIG_BACKUP_PASSWORD
}
