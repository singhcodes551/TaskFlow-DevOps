# TaskFlow — Containerized Task Management System

A lightweight web-based task management application built as a college DevOps mini-project to demonstrate collaborative Git workflows, automated testing, CI/CD automation, and containerized deployment.

## Problem Statement

Managing everyday tasks often relies on scattered notes or spreadsheets, while academic software projects frequently focus only on coding without adopting real-world delivery practices. **TaskFlow** addresses both by providing a clean, reliable task tracker developed using structured branching, Pull Requests, automated tests, and reproducible deployment documentation.

## Project Objectives

1. Build a simple, responsive task management web application (create, view, edit, mark completed, delete).
2. Expose a clean REST API backed by SQLAlchemy and PostgreSQL (with SQLite fallback for local runs and automated tests).
3. Practice collaborative Git/GitHub workflows using feature branches, meaningful commits, and Pull Requests.
4. Verify backend reliability with automated `pytest` unit tests.
5. Prepare clear architecture, workflow, and DevOps documentation (Docker and CI/CD documented once confirmed by Member 4).

## Scope

- **In scope:** Task CRUD UI & REST API, automated backend tests, Git/PR workflow, documentation, Docker & CI/CD *(pending Member 4)*.
- **Out of scope:** User authentication/JWT, payments, role management, AI features.

## Key Features

- Create, view, edit, and delete tasks
- Mark tasks as **Completed** or **Pending**
- Live **Total**, **Pending**, and **Completed** summary counters
- Status filters (**All**, **Pending**, **Completed**) and context-aware empty states
- Responsive desktop and mobile dashboard built with Bootstrap 5
- RESTful Flask backend with SQLAlchemy ORM (PostgreSQL / SQLite fallback)
- Automated backend tests using Pytest (`9 passed`)

## Technology Stack

| Category | Technology | Status |
| :--- | :--- | :--- |
| Backend | Python 3, Flask 3.0.3, Flask-SQLAlchemy 3.1.1, Gunicorn 22.0.0 | Implemented (PR #2) |
| Database | PostgreSQL (`psycopg2-binary 2.9.10`), SQLite fallback | Implemented (PR #2) |
| Frontend | HTML5, CSS3, Bootstrap 5.3.3, Vanilla JS, Jinja2 | Implemented (PR #1) |
| Testing | Pytest 8.2.2 | Implemented & Verified (PR #2) |
| Version Control | Git & GitHub | Active |
| CI/CD | GitHub Actions | Pending (Member 4) |
| Containerization | Docker & Docker Compose | Pending (Member 4) |

## Architecture Overview

```text
User
  |
  v
Frontend (HTML5 / CSS3 / Bootstrap 5 / JS)
  |
  v
Flask Backend (REST API /api/*)
  |
  v
PostgreSQL Database (SQLite fallback locally & in Pytest)
```

See [docs/architecture.md](docs/architecture.md) for the full architecture breakdown.

## Repository Structure

```text
TaskFlow-DevOps/
├── app/
│   ├── __init__.py          # Flask app factory & 404 handler (PR #2)
│   ├── database.py          # SQLAlchemy instance & env-based config (PR #2)
│   ├── models.py            # Task model & serializer (PR #2)
│   ├── routes.py            # Page & REST API routes (PR #2)
│   ├── templates/
│   │   └── index.html       # Responsive dashboard template (PR #1)
│   └── static/
│       ├── style.css        # Custom theme & responsive styles (PR #1)
│       └── script.js        # API client & CRUD UI handlers (PR #1)
├── tests/
│   └── test_api.py          # Automated Pytest backend tests (PR #2)
├── docs/
│   ├── architecture.md      # System, frontend, backend & DB architecture
│   ├── workflow.md          # Git branching, PR, review & conflict demo guide
│   ├── api-contract.md      # REST API contract & JSON schemas
│   ├── setup-and-testing.md # Local setup & verified pytest instructions
│   └── screenshots/         # Verified project screenshots (Phase 4)
├── .env.example             # Environment variable template (PR #2)
├── requirements.txt         # Pinned Python dependencies (PR #2)
├── run.py                   # Flask entry point (PR #2)
└── README.md                # Project overview & quick start
```

## Installation & Running Locally (Windows PowerShell)

```powershell
git clone https://github.com/singhcodes551/TaskFlow-DevOps.git
cd TaskFlow-DevOps
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env   # optional; defaults to SQLite fallback
python run.py
```

Open `http://localhost:5000` in your browser. Health check: `http://localhost:5000/api/health`.

*(Note: PR #1 and PR #2 must be merged into `main` to run frontend and backend together from a single branch.)*

## Running Tests

```powershell
pytest -v
```

Latest verified result on `feature/member-1-backend` (`Python 3.13.0`, `pytest-8.2.2`): **9 passed in 2.60s**.

## Docker Execution

*Pending Member 4 (`feature/member-4-devops`). Docker and Docker Compose commands will be added here once the `Dockerfile` and `docker-compose.yml` are implemented and verified.*

## Documentation

- [Architecture Documentation](docs/architecture.md)
- [Git & Collaboration Workflow](docs/workflow.md)
- [REST API Contract](docs/api-contract.md)
- [Local Setup & Testing Guide](docs/setup-and-testing.md)

## Team Member Contributions

| Member | Role | Branch | Status |
| :--- | :--- | :--- | :--- |
| Member 1 | Backend Developer | `feature/member-1-backend` | Completed (PR #2) |
| Member 2 | Frontend Developer | `feature/member-2-frontend` | Completed (PR #1) |
| Member 3 | Documentation & Architecture | `feature/member-3-documentation` | In progress |
| Member 4 | DevOps & Integration | `feature/member-4-devops` | Pending |
