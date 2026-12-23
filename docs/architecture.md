# TaskFlow System Architecture

TaskFlow is a lightweight, containerized task management application designed to demonstrate full DevOps practices: Git collaboration, automated testing, CI/CD, and multi-container deployment with Docker Compose.

## High-Level Overview

```mermaid
flowchart LR
    User["User Browser"] -->|HTTP| Web["Flask Web Server (app/)"]
    Web -->|Jinja2 + Static| UI["HTML / CSS / Bootstrap 5 / JS"]
    UI -->|fetch /api/tasks| API["REST API Blueprint (/api)"]
    API -->|SQLAlchemy ORM| DB[("PostgreSQL Database")]
```

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | HTML5, CSS3, Bootstrap 5, Vanilla JavaScript, Jinja2 |
| Backend | Python 3, Flask, Flask-SQLAlchemy, Gunicorn |
| Database | PostgreSQL (Docker / production), SQLite (local fallback & Pytest) |
| Testing | Pytest |
| Version Control | Git & GitHub |
| CI/CD & Containers | GitHub Actions, Docker, Docker Compose (Member 4) |

## Repository Structure

```text
TaskFlow-DevOps/
├── app/
│   ├── __init__.py          # Flask app factory, blueprint registration, 404 handler
│   ├── database.py          # SQLAlchemy instance, env-based Config & TestConfig
│   ├── models.py            # Task model and to_dict() serializer
│   ├── routes.py            # Index page route (/) and REST API (/api/*)
│   ├── templates/
│   │   └── index.html       # Responsive TaskFlow dashboard (Jinja2)
│   └── static/
│       ├── style.css        # Custom neutral theme and responsive styles
│       └── script.js        # API client, CRUD handlers, filters, validation
├── tests/
│   └── test_api.py          # Automated Pytest backend test suite
├── docs/
│   ├── api-contract.md      # REST API specification and JSON schemas
│   ├── architecture.md      # System design and repository layout
│   ├── setup-and-testing.md # Local setup, env vars, and testing guide
│   └── git-workflow.md      # Branching strategy and collaboration rules
├── .env.example             # Environment variable template
├── requirements.txt         # Python dependencies
├── run.py                   # Local Flask entry point
└── README.md                # Project overview and quick start
```

## Team Ownership

| Member | Role | Branch | Primary Ownership |
| :--- | :--- | :--- | :--- |
| Member 1 | Backend Developer | `feature/member-1-backend` | `app/__init__.py`, `app/database.py`, `app/models.py`, `app/routes.py`, `run.py`, `tests/` |
| Member 2 | Frontend Developer | `feature/member-2-frontend` | `app/templates/index.html`, `app/static/style.css`, `app/static/script.js` |
| Member 3 | Documentation & Architecture | `feature/member-3-documentation` | `README.md`, `docs/` |
| Member 4 | DevOps & Integration | `feature/member-4-devops` | `Dockerfile`, `docker-compose.yml`, `.github/workflows/` |
