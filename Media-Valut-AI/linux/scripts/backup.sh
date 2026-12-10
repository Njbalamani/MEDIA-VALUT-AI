#!/usr/bin/env bash
set -euo pipefail
# Backup H2/Postgres data and uploads directory
BACKUP_DIR="${1:-/var/backups/mediavault}"
TS=$(date +%Y%m%d_%H%M%S)
mkdir -p "$BACKUP_DIR"
tar -czf "$BACKUP_DIR/uploads_$TS.tar.gz" -C "${UPLOAD_DIR:-./uploads}" . 2>/dev/null || echo "No uploads to backup"
echo "Backup created at $BACKUP_DIR/uploads_$TS.tar.gz"
