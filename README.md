# ZIVO AI

AI-assisted interactive analytics dashboard builder.

## Current repository
- `index.html`: browser-based frontend prototype.
- `backend/main.py`: FastAPI upload, profiling and dashboard-spec API.
- `backend/requirements.txt`: Python dependencies.
- `backend/.env.example`: environment variable template.

## Run the API locally

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Add your OpenAI API key to .env to enable AI dashboard planning.
uvicorn main:app --reload
```

API docs: http://127.0.0.1:8000/docs

## API flow
1. POST `/api/upload` with multipart field `file`.
2. Keep the returned `dataset_id`.
3. POST `/api/dashboard` with JSON: `{"dataset_id":"...","prompt":"Show revenue by month"}`.
4. GET `/health` to check service status.

## Important MVP limitations
Datasets are held in server memory and disappear when the process restarts. This is a single-process development backend, not production storage. Add authentication, per-user authorization, persistent storage, rate limits, background jobs and private object storage before public deployment. Keep API keys on the server only.
