# Small-VPS ops (2-school pilot)

## Infrastructure

Preferred on this Mac for now: **Homebrew PostgreSQL 16/14 + Redis** (already used).

On a real VPS, install them from the OS packages (no Docker):

```bash
sudo apt install postgresql-16 postgresql-16-pgvector redis-server
sudo -u postgres createuser -P education && sudo -u postgres createdb -O education education_ai
```

Postgres tuning for a ~2–4 GB RAM host (`postgresql.conf`); don't copy onto a large box:

```
shared_buffers = 128MB
effective_cache_size = 512MB
maintenance_work_mem = 64MB
work_mem = 4MB
max_connections = 50
wal_buffers = 4MB
checkpoint_completion_target = 0.9
random_page_cost = 1.1
log_min_duration_statement = 1000
```

Redis: enable snapshotting with `save 60 1` in `redis.conf`.
Migration `ingestion.0007` creates the `vector` extension itself when pgvector is installed.

## App bring-up

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # set DATABASE_URL, GROQ_*, ALLOW_OPEN_ASK=False in prod
python manage.py migrate
python manage.py seed_pilot
python manage.py createsuperuser   # optional platform operator
python manage.py runserver 0.0.0.0:8000
# separate terminal:
celery -A config worker -l info
```

## Frontend (repo root)

```bash
cd frontend
npm install
npm run dev   # http://127.0.0.1:5173 — proxies /api to :8000
```

## Pilot logins (from `seed_pilot`)

Password for all: `changeme123`

| School | Admin | Manager | Teacher | Student |
|--------|-------|---------|---------|---------|
| Greenfield High | `greenfield_admin` | `greenfield_manager` | `greenfield_teacher` | `greenfield_student` |
| Riverside Academy | `riverside_admin` | `riverside_manager` | `riverside_teacher` | `riverside_student` |

DRF tokens are created for each user (usable as `Authorization: Token …`).
Join codes are printed by `seed_pilot` and shown on `/app/` for admins/managers.

## Important flags

- `ALLOW_OPEN_ASK=True` — only for local pilot. **Set False on any public VPS.**
- Files stay on local disk under `backend/media/schools/{school_id}/buckets/{bucket_id}/documents/`.
