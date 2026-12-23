# TaskFlow — Containerized Task Management System

A lightweight web-based task management application built as a college DevOps mini-project to demonstrate Git collaboration, automated testing, CI/CD, Docker, and multi-container deployment.

## Features

- Create, view, edit, and delete tasks
- Mark tasks as **Completed** or **Pending**
- Live **Total**, **Pending**, and **Completed** summary counters
- Status filters (**All**, **Pending**, **Completed**) and context-aware empty states
- Responsive desktop and mobile dashboard built with Bootstrap 5
- RESTful Flask backend with SQLAlchemy ORM (PostgreSQL / SQLite fallback)
- Automated backend tests using Pytest

## Technology Stack

- **Backend:** Python, Flask, Flask-SQLAlchemy, Gunicorn
- **Database:** PostgreSQL (SQLite fallback for local development & tests)
- **Frontend:** HTML5, CSS3, Bootstrap 5, Vanilla JavaScript, Jinja2
- **Testing:** Pytest
- **DevOps:** Git, GitHub, GitHub Actions, Docker & Docker Compose

## Quick Start (Windows PowerShell)

```powershell
git clone https://github.com/singhcodes551/TaskFlow-DevOps.git
cd TaskFlow-DevOps
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python run.py
```

Open `http://localhost:5000` in your browser, and run tests with:

```powershell
pytest -v
```

## Documentation

- [REST API Contract](docs/api-contract.md)
- [System Architecture](docs/architecture.md)
- [Local Setup & Testing Guide](docs/setup-and-testing.md)
- [Git & GitHub Workflow](docs/git-workflow.md)

## Team Roles

| Member | Role | Branch |
| :--- | :--- | :--- |
| Member 1 | Backend Developer | `feature/member-1-backend` |
| Member 2 | Frontend Developer | `feature/member-2-frontend` |
| Member 3 | Documentation & Architecture | `feature/member-3-documentation` |
| Member 4 | DevOps & Integration | `feature/member-4-devops` |
