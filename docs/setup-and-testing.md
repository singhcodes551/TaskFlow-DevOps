# Local Setup & Testing Guide

This guide covers running TaskFlow locally on **Windows PowerShell** and running the automated backend test suite.

## Prerequisites

- Python 3.11+
- Git
- PostgreSQL (optional for local development — SQLite is used as a fallback when `DATABASE_URL` is not set)

## 1. Clone the Repository

```powershell
git clone https://github.com/singhcodes551/TaskFlow-DevOps.git
cd TaskFlow-DevOps
```

## 2. Create & Activate a Virtual Environment

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## 3. Configure Environment Variables

Copy `.env.example` to `.env` and adjust values as needed:

```powershell
Copy-Item .env.example .env
```

| Variable | Purpose | Default / Example |
| :--- | :--- | :--- |
| `FLASK_ENV` | Runtime mode | `development` |
| `SECRET_KEY` | Flask secret key | `change-this-secret-in-production` |
| `DATABASE_URL` | PostgreSQL connection string | `sqlite:///taskflow.db` (if unset) |
| `PORT` | HTTP server port | `5000` |

## 4. Run the Application

```powershell
python run.py
```

Open `http://localhost:5000` in your browser. Verify backend health at `http://localhost:5000/api/health`.

## 5. Run Automated Tests (Pytest)

The backend test suite in `tests/test_api.py` uses an isolated in-memory SQLite database (`TestConfig`) so tests never modify development data.

```powershell
pytest -v
```

### Latest Verified Output (`feature/member-1-backend`, Python 3.13.0)

```text
collected 9 items

tests/test_api.py::test_health_check PASSED                              [ 11%]
tests/test_api.py::test_create_and_list_tasks PASSED                     [ 22%]
tests/test_api.py::test_get_single_task PASSED                           [ 33%]
tests/test_api.py::test_create_task_requires_title PASSED                [ 44%]
tests/test_api.py::test_create_task_rejects_invalid_status PASSED        [ 55%]
tests/test_api.py::test_update_task PASSED                               [ 66%]
tests/test_api.py::test_complete_task PASSED                             [ 77%]
tests/test_api.py::test_delete_task PASSED                               [ 88%]
tests/test_api.py::test_missing_and_invalid_task_ids PASSED              [100%]

============================== 9 passed in 2.60s ==============================
```

### What `tests/test_api.py` Covers

- Health check (`GET /api/health`)
- Create and list tasks (`POST /api/tasks`, `GET /api/tasks`)
- Fetch a single task (`GET /api/tasks/<id>`)
- Reject empty title and invalid `status` values (`400 Bad Request`)
- Update task title and description (`PUT /api/tasks/<id>`)
- Mark task as completed (`PATCH /api/tasks/<id>/complete`)
- Delete task and confirm removal (`DELETE /api/tasks/<id>`)
- Missing and non-numeric task IDs (`404 Not Found`)

## 6. Quick Manual API Smoke Test (PowerShell)

```powershell
Invoke-RestMethod http://localhost:5000/api/health
Invoke-RestMethod -Method Post http://localhost:5000/api/tasks -ContentType "application/json" -Body '{"title":"Test task","description":"Created from PowerShell"}'
Invoke-RestMethod http://localhost:5000/api/tasks
```
