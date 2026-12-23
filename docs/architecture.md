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

## 6. Docker Architecture *(Pending — Member 4)*

> Not yet implemented on `feature/member-4-devops`. This section and its container diagram will be updated with verified details once `Dockerfile` and `docker-compose.yml` are merged (image build, multi-container networking, PostgreSQL volume persistence, and container health checks).

## 7. CI/CD Architecture *(Pending — Member 4)*

> Not yet implemented on `feature/member-4-devops`. This section and its pipeline diagram will be updated with verified GitHub Actions workflow details once `.github/workflows/` is added and tested.

## 8. Team Ownership

| Member | Role | Branch | Primary Ownership |
| :--- | :--- | :--- | :--- |
| Member 1 | Backend Developer | `feature/member-1-backend` | `app/__init__.py`, `app/database.py`, `app/models.py`, `app/routes.py`, `run.py`, `tests/` |
| Member 2 | Frontend Developer | `feature/member-2-frontend` | `app/templates/index.html`, `app/static/style.css`, `app/static/script.js` |
| Member 3 | Documentation & Architecture | `feature/member-3-documentation` | `README.md`, `docs/` |
| Member 4 | DevOps & Integration | `feature/member-4-devops` | `Dockerfile`, `docker-compose.yml`, `.github/workflows/` |
