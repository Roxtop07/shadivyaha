#!/bin/bash
# Start the backend (port 8000) and the website (port 3000) together for local use.
#   ./start-local.sh                 uses the local Postgres database "shaddi_vivah"
#   DB_NAME=other ./start-local.sh   uses another local database
# Open http://localhost:3000 — or http://<this-Mac's-IP>:3000 from a phone on the same Wi-Fi.
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
DB_NAME="${DB_NAME:-shaddi_vivah}"
export DATABASE_URL="${DATABASE_URL:-postgresql+asyncpg://$(whoami)@localhost:5432/$DB_NAME}"

if ! pg_isready -h localhost -q; then
  echo "Postgres is not running. Start it first (e.g. 'brew services start postgresql')." >&2
  exit 1
fi

(cd "$ROOT/backend" && exec .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000) &
BACKEND_PID=$!
trap 'kill $BACKEND_PID 2>/dev/null' EXIT

for _ in $(seq 1 30); do
  curl -sf http://127.0.0.1:8000/health >/dev/null && break
  kill -0 $BACKEND_PID 2>/dev/null || { echo "Backend failed to start (see messages above)." >&2; exit 1; }
  sleep 1
done
echo "Backend ready on http://127.0.0.1:8000"

cd "$ROOT/shaadi-main/shaadi-main"
BACKEND_URL=http://127.0.0.1:8000 npm run dev
