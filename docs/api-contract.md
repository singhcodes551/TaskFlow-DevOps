# TaskFlow REST API Contract

This document defines the agreed REST API contract between **Member 1 (Backend)** and **Member 2 (Frontend)**.

## Base URL

- Local development: `http://localhost:5000`
- All API routes are prefixed with `/api`.
- Requests and responses use `Content-Type: application/json`.

## Task Resource Schema

| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` | `integer` | Primary key, auto-increment | Unique task identifier |
| `title` | `string` | Required, max 120 chars | Short title of the task |
| `description` | `string` | Optional, max 300 chars, default `""` | Additional task details |
| `status` | `string` | `"pending"` or `"completed"`, default `"pending"` | Current task status |
| `created_at` | `string` (ISO 8601 UTC) | Auto-generated on creation | Timestamp when the task was created |
| `updated_at` | `string` (ISO 8601 UTC) | Auto-updated on modification | Timestamp when the task was last updated |

Example task object:

```json
{
  "id": 1,
  "title": "Write Dockerfile for Flask",
  "description": "Coordinate base image with Member 4",
  "status": "pending",
  "created_at": "2026-12-23T15:30:00+00:00",
  "updated_at": "2026-12-23T15:30:00+00:00"
}
```

## Endpoints

| Method | Endpoint | Purpose | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Render the TaskFlow web dashboard | `200 OK` |
| `GET` | `/api/health` | Health check for Docker and CI | `200 OK` |
| `GET` | `/api/tasks` | List all tasks (newest first) | `200 OK` |
| `GET` | `/api/tasks/<id>` | Retrieve a single task by ID | `200 OK` |
| `POST` | `/api/tasks` | Create a new task | `201 Created` |
| `PUT` | `/api/tasks/<id>` | Update task title, description, or status | `200 OK` |
| `PATCH` | `/api/tasks/<id>/complete` | Mark an existing task as `"completed"` | `200 OK` |
| `DELETE` | `/api/tasks/<id>` | Delete a task by ID | `200 OK` |

## Request & Response Examples

### `GET /api/health`

Response (`200 OK`):

```json
{ "status": "ok" }
```

### `POST /api/tasks`

Request body:

```json
{
  "title": "Set up CI pipeline",
  "description": "Add GitHub Actions workflow"
}
```

Response (`201 Created`): returns the created task object.

### `PUT /api/tasks/<id>`

Request body (any subset of fields):

```json
{
  "title": "Write production Dockerfile",
  "description": "Use slim Python image",
  "status": "pending"
}
```

Response (`200 OK`): returns the updated task object.

### `PATCH /api/tasks/<id>/complete`

No request body required.

Response (`200 OK`): returns the updated task object with `"status": "completed"`.

### `DELETE /api/tasks/<id>`

Response (`200 OK`):

```json
{ "message": "Task deleted" }
```

## Error Format

Error responses return JSON with an `error` message:

```json
{ "error": "Task title is required" }
```

| Status Code | Meaning |
| :--- | :--- |
| `400 Bad Request` | Missing/empty title, field length exceeded, or invalid `status` value |
| `404 Not Found` | Task ID does not exist or route/identifier is invalid |
