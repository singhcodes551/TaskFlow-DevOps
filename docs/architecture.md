# TaskFlow System Architecture

TaskFlow is a lightweight, containerized task management application designed to demonstrate full DevOps practices: Git collaboration, automated testing, CI/CD, and multi-container deployment with Docker Compose.

## 1. High-Level System Architecture

```text
User
  |
  v
Frontend (HTML5 / CSS3 / Bootstrap 5 / JavaScript)
  |
  v
Flask Backend (REST API /api/*)
  |
  v
PostgreSQL Database (SQLite fallback locally & in Pytest)
```

```mermaid
flowchart LR
    User["User Browser"] -->|HTTP| Web["Flask Web Server (app/)"]
    Web -->|Jinja2 + Static| UI["HTML5 / CSS3 / Bootstrap 5 / JS"]
    UI -->|fetch /api/tasks| API["REST API Blueprint (/api)"]
    API -->|SQLAlchemy ORM| DB[("PostgreSQL / SQLite")]
```

## 2. Frontend Architecture *(Member 2 — Implemented, PR #1)*

- **`app/templates/index.html`:** Semantic HTML5 dashboard rendered via Flask/Jinja2 using `url_for('static', filename='...')`, Bootstrap 5.3.3 CDN, and Bootstrap Icons.
- **`app/static/style.css`:** Neutral custom design tokens, responsive card layout, pending/completed visual distinction, and mobile touch-target/accessibility styles.
- **`app/static/script.js`:** Vanilla JavaScript client with a modular async `taskService` layer communicating with `/api/tasks`, live counters, edit modal, validation, status filters, empty states, and HTML escaping.

## 3. Backend Architecture *(Member 1 — Implemented, PR #2)*

- **`run.py`:** Application entry point supporting `PORT` and `FLASK_ENV`.
- **`app/__init__.py`:** Flask application factory (`create_app`), blueprint registration, database initialization (`db.create_all()`), and JSON 404 handler.
- **`app/database.py`:** Shared SQLAlchemy `db` instance, `Config` (reads `DATABASE_URL` and `SECRET_KEY` from environment variables with SQLite fallback), and `TestConfig` (isolated in-memory SQLite).
- **`app/models.py`:** `Task` SQLAlchemy model and `to_dict()` JSON serializer.
- **`app/routes.py`:** `pages_bp` (`GET /`) and `api_bp` (`GET /api/health`, `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/<id>`, `PATCH /api/tasks/<id>/complete`).

## 4. Database Architecture

Table: `tasks`

| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `Integer` | Primary key, auto-increment |
| `title` | `String(120)` | Required (`NOT NULL`) |
| `description` | `String(300)` | Default `""` |
| `status` | `String(20)` | `"pending"` or `"completed"`, default `"pending"` |
| `created_at` | `DateTime(timezone=True)` | UTC timestamp on creation |
| `updated_at` | `DateTime(timezone=True)` | UTC timestamp updated automatically |

## 5. Application Communication Flow

1. User opens `http://localhost:5000` → Flask serves `app/templates/index.html` and static assets.
2. Browser JS calls `GET /api/tasks` to load tasks and render summary counters.
3. User creates a task → `POST /api/tasks` returns `201 Created` with the saved task JSON.
4. User edits a task or marks it pending → `PUT /api/tasks/<id>` returns `200 OK`.
5. User marks a task completed → `PATCH /api/tasks/<id>/complete` returns `200 OK`.
6. User deletes a task → `DELETE /api/tasks/<id>` returns `200 OK`.
7. Validation/missing-resource errors return JSON `{"error": "..."}` with `400` or `404`.

## 6. Docker Architecture *(Member 4 — Implemented & Verified)*

TaskFlow runs as a two-container application orchestrated with **Docker Compose** (`docker-compose.yml`).

```mermaid
flowchart LR
    User["User Browser"] -->|"localhost:5000"| Web["taskflow-web (Gunicorn + Flask)"]
    subgraph Network["taskflow_network (bridge)"]
        Web -->|"db:5432"| DB[("taskflow-db (postgres:16-alpine)")]
    end
    DB --- Vol[("taskflow_data (named volume)")]
```

- **Published Docker Hub image:** `singhcodes551/taskflow-devops:latest`
- **Web container (`taskflow-web`):**
  - Built from `docker/Dockerfile` using `python:3.11-slim` with `.dockerignore` excluding local/test artifacts (`.git`, `.github`, `.venv`, `__pycache__`, `*.pyc`, `.pytest_cache`, `.coverage`, `.env`, `instance`, `tests`).
  - Runs Flask through **Gunicorn** (`gunicorn --bind 0.0.0.0:5000 --workers 2 run:app`).
  - Runs as a dedicated non-root system user (`appuser`, group `appgroup`).
  - Includes a container `HEALTHCHECK` polling `http://127.0.0.1:5000/api/health` every `30s` (timeout `5s`, start period `10s`, `3` retries).
  - Connects to PostgreSQL via `DATABASE_URL=postgresql+psycopg2://taskflow:taskflow@db:5432/taskflow_db` and waits for `db` to become healthy (`depends_on` with `condition: service_healthy`).
- **Database container (`taskflow-db`):**
  - Runs **PostgreSQL 16** (`postgres:16-alpine`) as a separate container.
  - Persists database files using the named volume **`taskflow_data`** mounted at `/var/lib/postgresql/data`.
  - Health check runs `pg_isready -U taskflow -d taskflow_db` every `10s` (timeout `5s`, `5` retries).
- **Networking & restart policy:** Both containers communicate over the custom bridge network **`taskflow_network`** (`driver: bridge`) and use `restart: unless-stopped`.
- **Verified deployment:** Successfully deployed and verified using:
  ```powershell
  docker compose up -d --no-build
  ```

## 7. CI/CD Architecture *(Member 4 — Implemented & Verified)*

Continuous Integration is implemented via **GitHub Actions** in `.github/workflows/ci.yml` (`TaskFlow CI`).

```mermaid
flowchart LR
    Trigger["Push (main / feature/**) or PR (main)"] --> Checkout["actions/checkout@v4"]
    Checkout --> Python["actions/setup-python@v5 (Python 3.11)"]
    Python --> Install["Install requirements.txt"]
    Install --> Test["python -m pytest -v"]
```

- **Workflow file:** `.github/workflows/ci.yml`
- **Triggers:**
  - `push` to `main` and `feature/**`
  - `pull_request` targeting `main`
- **Job (`test` — Run Backend Tests, `ubuntu-latest`):**
  1. Checks out the repository (`actions/checkout@v4`).
  2. Sets up **Python 3.11** (`actions/setup-python@v5`).
  3. Upgrades `pip` and installs dependencies from `requirements.txt`.
  4. Runs automated backend tests with `python -m pytest -v`.

*Note: The current GitHub Actions workflow runs automated backend tests only; it does not run Docker builds or artifact uploads.*

## 8. Team Ownership

| Member | Role | Branch | Primary Ownership |
| :--- | :--- | :--- | :--- |
| Member 1 | Backend Developer | `feature/member-1-backend` | `app/__init__.py`, `app/database.py`, `app/models.py`, `app/routes.py`, `run.py`, `tests/` |
| Member 2 | Frontend Developer | `feature/member-2-frontend` | `app/templates/index.html`, `app/static/style.css`, `app/static/script.js` |
| Member 3 | Documentation & Architecture | `feature/member-3-documentation` | `README.md`, `docs/` |
| Member 4 | DevOps & Integration | `feature/member-4-devops` | `docker/Dockerfile`, `.dockerignore`, `docker-compose.yml`, `.github/workflows/ci.yml` |
