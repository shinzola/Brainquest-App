#!/usr/bin/env bash
set -e

if [ ! -f /app/backend/.env ]; then
  cp /app/backend/.env.docker /app/backend/.env
fi

if [ ! -f /app/frontend/.env ]; then
  cp /app/frontend/.env.docker /app/frontend/.env
fi

cd /app/backend

if [ "$RUN_MIGRATIONS" = "true" ]; then
  echo "Aguardando MySQL ficar disponivel..."
  for i in $(seq 1 30); do
    if python -c "import pymysql; pymysql.connect(host='mysql', port=3306, user='root', password='${MYSQL_ROOT_PASSWORD:-root}', database='${MYSQL_DATABASE:-brainquest_db}', connect_timeout=3)" 2>/dev/null; then
      echo "MySQL conectado!"
      break
    fi
    echo "Tentativa $i/30..."
    sleep 3
  done
  alembic upgrade head
fi
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --reload-dir /app/backend/app &
BACKEND_PID=$!

cd /app/frontend
npm run dev -- --host 0.0.0.0 --port 5173 &
FRONTEND_PID=$!

cleanup() {
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
}

trap cleanup EXIT INT TERM
wait -n "$BACKEND_PID" "$FRONTEND_PID"
