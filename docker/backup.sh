#!/usr/bin/env bash
# docker/backup.sh — backup do banco do BrainQuest (mysqldump -> gzip)
# Uso (no host Ubuntu, dentro de ~/Brainquest-App):
#   ./docker/backup.sh
# Agendamento automatico (crontab -e):
#   0 3 * * * cd /home/ubuntu/Brainquest-App && ./docker/backup.sh >> /home/ubuntu/brainquest_backups/backup.log 2>&1
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [ ! -f "$PROJECT_DIR/.env" ]; then
  echo "ERRO: .env nao encontrado em $PROJECT_DIR" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
. "$PROJECT_DIR/.env"
set +a

MYSQL_USER="${MYSQL_USER:-MasterBrain69}"
MYSQL_PASSWORD="${MYSQL_PASSWORD:-}"
MYSQL_DATABASE="${MYSQL_DATABASE:-brainquest_db}"

if [ -z "$MYSQL_PASSWORD" ]; then
  echo "ERRO: MYSQL_PASSWORD vazio no .env" >&2
  exit 1
fi

BACKUP_DIR="$HOME/brainquest_backups"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d_%H%M%S)"
FILE="$BACKUP_DIR/brainquest_${STAMP}.sql.gz"

docker exec -e MYSQL_PWD="$MYSQL_PASSWORD" brainquest-mysql \
  mysqldump --single-transaction --routines --triggers \
  -u "$MYSQL_USER" "$MYSQL_DATABASE" | gzip > "$FILE"

SIZE="$(du -h "$FILE" | cut -f1)"
echo "[OK] $FILE ($SIZE)"

ls -1t "$BACKUP_DIR"/brainquest_*.sql.gz 2>/dev/null | tail -n +15 | xargs -r rm -f
echo "[OK] backup antigos mantidos: 14 mais recentes"
