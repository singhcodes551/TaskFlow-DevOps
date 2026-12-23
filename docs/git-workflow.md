# Git & GitHub Collaboration Workflow

This repository follows a simple branch-and-PR workflow so all four team members can work in parallel without overwriting each other's code.

## Branch Strategy

- `main` — Protected integration branch. **Never push directly to `main`.**
- `feature/member-1-backend` — Flask, SQLAlchemy, PostgreSQL, REST API, and Pytest.
- `feature/member-2-frontend` — HTML, CSS, Bootstrap 5, JavaScript, and Jinja2 templates.
- `feature/member-3-documentation` — Architecture, API contract, setup, and workflow docs.
- `feature/member-4-devops` — Dockerfile, Docker Compose, and GitHub Actions CI/CD.

## Working on Your Branch

```powershell
git switch feature/member-3-documentation
git pull origin feature/member-3-documentation
git status
```

Make focused changes, verify them, and commit with clear conventional messages:

```powershell
git add <files>
git commit -m "docs: describe the change clearly"
git push origin feature/member-3-documentation
```

## Commit Message Style

- `feat:` — New feature or functionality
- `fix:` — Bug fix or error handling improvement
- `refactor:` — Structural improvement without changing behavior
- `style:` — CSS or formatting updates
- `test:` — Automated tests
- `docs:` — Documentation updates
- `chore:` — Dependencies or project configuration

## Pull Request Rules

1. Open a Pull Request from your feature branch into `main`.
2. Include a clear summary, files changed, commit list, and test notes.
3. Verify the PR is `MERGEABLE` with no unintended files modified.
4. Wait for review before merging into `main`.
