#!/usr/bin/env bash
set -e

cp /app/backend/.env.docker /app/backend/.env
cp /app/frontend/.env.docker /app/frontend/.env

cd /app/backend

if [ "$RUN_MIGRATIONS" = "true" ]; then
  echo "Aguardando MySQL ficar disponivel... (host=mysql, senha=\${MYSQL_PASSWORD:-bqapp123})"
  CONNECTED=0
  for i in $(seq 1 30); do
    if python -c "
import pymysql, sys
try:
    pymysql.connect(host='mysql', port=3306, user='${MYSQL_USER:-bqapp}', password='${MYSQL_PASSWORD:-bqapp123}', database='${MYSQL_DATABASE:-brainquest_db}', connect_timeout=3)
except Exception as e:
    sys.stderr.write('ERRO: %s\n' % e)
    sys.exit(1)
" 2>/tmp/mysql_err.txt; then
      echo "MySQL conectado!"
      CONNECTED=1
      break
    fi
    echo "Tentativa $i/30..."
    sleep 3
  done
  if [ "$CONNECTED" != "1" ]; then
    echo "FALHA: nao foi possivel conectar ao MySQL apos 30 tentativas."
    echo "Ultimo erro:"
    cat /tmp/mysql_err.txt || true
    echo "Dica: confira se o container mysql esta de pe (docker compose ps)."
    echo "Se o volume foi criado com outra senha, rode: docker compose down -v && docker compose up -d --build"
    exit 1
  fi
  alembic upgrade head
fi
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --reload-dir /app/backend/app &
BACKEND_PID=$!

cd /app/frontend
npm run build
npm run preview -- --host 0.0.0.0 --port 5173 --strictPort &
FRONTEND_PID=$!

cleanup() {
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
}

trap cleanup EXIT INT TERM
wait -n "$BACKEND_PID" "$FRONTEND_PID"
