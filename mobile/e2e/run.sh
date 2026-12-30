#!/usr/bin/env bash
# Runs the app tests against a throwaway ClassKit backend (SQLite, demo data).
# Usage: e2e/run.sh <server address as seen from the phone>   The app must already be installed.
set -euo pipefail
SERVER=$1
E2E=$(cd "$(dirname "$0")" && pwd)
OUT="$E2E/results"
command -v maestro > /dev/null || { echo "Maestro is not installed"; exit 1; }
WORK=$(mktemp -d)
mkdir -p "$OUT"
export DEBUG=True SECRET_KEY=e2e-only DATABASE_URL="sqlite:///$WORK/db.sqlite3" MEDIA_ROOT="$WORK/media"
export ALLOWED_HOSTS=127.0.0.1,localhost,10.0.2.2

python3 -m venv "$WORK/venv"
PY="$WORK/venv/bin/python"
"$PY" -m pip install -q -r "$E2E/../../backend/requirements.txt"
cd "$E2E/../../backend"
"$PY" manage.py migrate -v 0
"$PY" manage.py seed_pilot > /dev/null
"$PY" manage.py shell -c "exec(open('$E2E/seed.py').read())"
"$PY" manage.py runserver --noreload 0.0.0.0:8000 > "$OUT/server.log" 2>&1 &
trap "kill $!" EXIT
curl -s --retry 20 --retry-connrefused --retry-delay 1 -o /dev/null http://127.0.0.1:8000/

# After a failed flow, print what was on screen and what the server saw.
explain() {
  echo "--- on screen:"
  maestro hierarchy 2> /dev/null | grep -E '"(text|accessibilityText|resource-id)" *: *"[^"]+"' | sed 's/^ *//' | sort | uniq -c | head -120 || true
  echo "--- server log:"
  tail -25 "$OUT/server.log"
  # Only when testing on Android: without a device, adb would wait forever.
  if command -v adb > /dev/null && [ "$(adb get-state 2> /dev/null)" = device ]; then
    echo "--- app log:"
    adb logcat -d -t 2000 2> /dev/null | grep -E "ReactNative|AndroidRuntime|FATAL|chromium" | tail -30 || true
  fi
}

cd "$OUT"
status=0
for flow in "$E2E"/flows/[0-9]*.yaml; do
  maestro test -e SERVER="$SERVER" --debug-output "$OUT/debug" "$flow" || { status=1; explain; }
done

# The photo must have reached the server intact.
cd "$E2E/../../backend"
"$PY" manage.py shell -v 0 -c "
from homework.models import *
from django.apps import apps
from PIL import Image
files = [f for m in apps.get_app_config('homework').get_models() for f in m.objects.all() if hasattr(f, 'file')]
assert files, 'no homework file reached the server'
for f in files:
    im = Image.open(f.file); im.load(); print('received', f.file.name, im.format, im.size)
" || status=1
exit $status
