FROM rclone/rclone:1.76.1 AS rclone

# The same version as the database: pg_dump refuses a newer server
FROM postgres:19
COPY --from=rclone /usr/local/bin/rclone /usr/local/bin/rclone
COPY storage.sh /usr/local/lib/storage.sh
COPY --chmod=755 backup.sh /usr/local/bin/backup
COPY --chmod=755 restore.sh /usr/local/bin/restore
# The postgres user can read the pictures and cannot change them
USER postgres
ENV TZ=Africa/Cairo HOME=/tmp
# The database image starts a database, and this one does not
ENTRYPOINT []
CMD ["backup"]
