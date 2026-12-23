# Git & GitHub Collaboration Workflow

This document explains how the TaskFlow team collaborates using Git branches, Pull Requests, code reviews, and conflict resolution without overwriting each other's work.

## 1. Repository & Branch Structure

- **Repository:** `https://github.com/singhcodes551/TaskFlow-DevOps`
- **`main`:** Protected integration branch. **Never push directly to `main`.**
- **Feature branches:**
  - `feature/member-1-backend` — Flask, SQLAlchemy, PostgreSQL, REST API, and Pytest.
  - `feature/member-2-frontend` — HTML5, CSS3, Bootstrap 5, JavaScript, and Jinja2 templates.
  - `feature/member-3-documentation` — README, architecture, workflow, API contract, and setup docs.
  - `feature/member-4-devops` — Dockerfile, Docker Compose, and GitHub Actions CI/CD.

```mermaid
flowchart LR
    Main["main"] --> B1["feature/member-1-backend"]
    Main --> B2["feature/member-2-frontend"]
    Main --> B3["feature/member-3-documentation"]
    Main --> B4["feature/member-4-devops"]
    B1 --> PR1["Pull Request #2"]
    B2 --> PR2["Pull Request #1"]
    B3 --> PR3["Pull Request #3"]
    B4 --> PR4["Pull Request (pending)"]
    PR1 --> Review["Review & Merge"]
    PR2 --> Review
    PR3 --> Review
    PR4 --> Review
    Review --> MainFinal["main (integrated)"]
```

## 2. Working on a Feature Branch

```powershell
git switch feature/member-3-documentation
git pull origin feature/member-3-documentation
git branch --show-current
git status
```

Make focused, genuine changes, verify them, and commit with clear conventional messages:

```powershell
git add <files>
git commit -m "docs: describe the change clearly"
git push origin feature/member-3-documentation
```

### Commit Message Style

- `feat:` — New feature or functionality
- `fix:` — Bug fix or error handling improvement
- `refactor:` — Structural improvement without changing behavior
- `style:` — CSS or formatting updates
- `test:` — Automated tests
- `docs:` — Documentation updates
- `chore:` — Dependencies or project configuration

## 3. Pull Request & Code Review Process

1. Push your completed feature branch to GitHub.
2. Open a Pull Request targeting **`main`**.
3. Write a clear PR description including:
   - Summary of changes
   - List of files added/modified
   - Commits included
   - Verification / test notes
4. Request review from a teammate.
5. Address any review comments with follow-up commits on the same feature branch.

## 4. Merge Process

1. Confirm the PR status is **`MERGEABLE`** and has no unintended changes outside the member's owned folders.
2. Confirm automated checks pass (once GitHub Actions CI is added by Member 4).
3. Merge into `main` via GitHub Pull Request (never direct push).
4. Team members update their local `main` branch:
   ```powershell
   git switch main
   git pull origin main
   ```

## 5. Merge Conflict Demonstration (Academic Exercise)

To demonstrate conflict resolution safely during review/presentation:

1. Create two temporary branches editing the same line in a non-critical file (for example, a heading in `README.md` or a practice doc).
2. Merge the first branch into `main`.
3. When merging the second branch, Git reports a conflict marker block:
   ```text
   <<<<<<< HEAD
   version from main
   =======
   version from feature branch
   >>>>>>> feature/example
   ```
4. Manually choose or combine the intended text and remove the `<<<<<<<`, `=======`, and `>>>>>>>` markers.
5. Stage, commit, and verify:
   ```powershell
   git add <resolved-file>
   git commit -m "fix: resolve merge conflict"
   git status
   ```
