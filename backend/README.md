# To-do List API

FastAPI, MongoDB/Beanie, and Firebase ID-token authentication for the To-do List PRD.

## Run locally

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

Set `MONGODB_URI` and one Firebase credential setting before making authenticated requests. The client must send `Authorization: Bearer <Firebase ID token>`.

`GET /health` is public. Interactive API docs are at `/docs`; protected endpoints show the required bearer token field.
