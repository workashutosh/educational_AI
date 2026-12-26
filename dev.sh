#!/usr/bin/env bash
# Ensure Postgres/Redis (Homebrew services), then start Django API, Celery worker, and Vite frontend.
# Usage (from repo root):  ./dev.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

BACKEND_PORT=8000
FRONTEND_PORT=5173

BACKEND_PID=""
CELERY_PID=""
FRONTEND_PID=""

# Free a TCP listen port (macOS / Linux). Kills whatever is bound to it.
free_port() {
  local port="$1"
  local pids=""
  if command -v lsof >/dev/null 2>&1; then
    pids="$(lsof -nP -iTCP:"$port" -sTCP:LISTEN -t 2>/dev/null || true)"
  elif command -v fuser >/dev/null 2>&1; then
    # Linux fallback
    fuser -k "${port}/tcp" >/dev/null 2>&1 || true
    return 0
  else
    echo "Warning: cannot free port $port (no lsof/fuser)."
    return 0
  fi

  if [[ -z "${pids}" ]]; then
    return 0
  fi

  echo "Port $port in use — stopping PID(s): $(echo "$pids" | tr '\n' ' ')"
  # shellcheck disable=SC2086
  kill $pids 2>/dev/null || true
  sleep 0.4
  # Force if still listening
  pids="$(lsof -nP -iTCP:"$port" -sTCP:LISTEN -t 2>/dev/null || true)"
  if [[ -n "${pids}" ]]; then
    # shellcheck disable=SC2086
    kill -9 $pids 2>/dev/null || true
    sleep 0.2
  fi
}

cleanup() {
  echo ""
  echo "Stopping…"
  for pid in "$FRONTEND_PID" "$CELERY_PID" "$BACKEND_PID"; do
    if [[ -n "${pid}" ]] && kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
      wait "$pid" 2>/dev/null || true
    fi
  done
  echo "Done."
}
trap cleanup EXIT INT TERM

if [[ ! -d "$ROOT/backend/.venv" ]]; then
  echo "Missing backend/.venv — create it first:"
  echo "  cd backend && python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt"
  exit 1
fi

if [[ ! -f "$ROOT/backend/.env" ]]; then
  echo "Missing backend/.env — copy from example and edit:"
  echo "  cp backend/.env.example backend/.env"
  exit 1
fi

if [[ ! -d "$ROOT/frontend/node_modules" ]]; then
  echo "Installing frontend dependencies…"
  (cd "$ROOT/frontend" && npm install)
fi

# Postgres + Redis run as Homebrew services (no Docker needed).
ensure_service() {
  local name="$1" check="$2"
  if eval "$check" >/dev/null 2>&1; then
    return 0
  fi
  if command -v brew >/dev/null 2>&1 && brew list --formula "$name" >/dev/null 2>&1; then
    echo "Starting $name…"
    brew services start "$name" >/dev/null
    for _ in $(seq 1 20); do
      eval "$check" >/dev/null 2>&1 && return 0
      sleep 0.5
    done
  fi
  echo "$name is not reachable. Install/start it, e.g.:  brew install $name && brew services start $name"
  exit 1
}

PG_FORMULA="$(brew list --formula 2>/dev/null | grep -E '^postgresql(@[0-9]+)?$' | head -1 || true)"
ensure_service "${PG_FORMULA:-postgresql@16}" "pg_isready -h 127.0.0.1 -p 5432"
# Redis is only needed when the broker is Redis (local dev can use filesystem://).
if ! grep -qE '^CELERY_BROKER_URL=filesystem://' "$ROOT/backend/.env"; then
  ensure_service redis "redis-cli ping"
fi

# shellcheck disable=SC1091
source "$ROOT/backend/.venv/bin/activate"

echo "Running migrations…"
(cd "$ROOT/backend" && python manage.py migrate --noinput)

echo "Freeing ports ${BACKEND_PORT} and ${FRONTEND_PORT} if needed…"
free_port "$BACKEND_PORT"
free_port "$FRONTEND_PORT"

echo "Starting Django → http://127.0.0.1:${BACKEND_PORT}"
(cd "$ROOT/backend" && python manage.py runserver "127.0.0.1:${BACKEND_PORT}") &
BACKEND_PID=$!

echo "Starting Celery worker…"
(
  cd "$ROOT/backend"
  export OBJC_DISABLE_INITIALIZE_FORK_SAFETY=YES
  celery -A config worker -l info --pool=solo --without-gossip --without-mingle --without-heartbeat
) &
CELERY_PID=$!

echo "Starting frontend → http://127.0.0.1:${FRONTEND_PORT}"
(cd "$ROOT/frontend" && npm run dev -- --host 127.0.0.1 --port "$FRONTEND_PORT") &
FRONTEND_PID=$!

echo ""
echo "All services running. Press Ctrl+C to stop."
echo "  App:     http://127.0.0.1:${FRONTEND_PORT}/"
echo "  API docs: http://127.0.0.1:${BACKEND_PORT}/api/docs/"
echo ""

wait
