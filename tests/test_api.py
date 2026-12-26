"""Automated tests for the TaskFlow REST API."""

import pytest

from app import create_app
from app.database import TestConfig, db


@pytest.fixture()
def client():
    """Create a fresh Flask test client with an isolated in-memory database."""
    app = create_app(TestConfig)
    with app.test_client() as test_client:
        yield test_client
    with app.app_context():
        db.drop_all()


def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.get_json() == {"status": "ok"}


def test_create_and_list_tasks(client):
    create_resp = client.post(
        "/api/tasks",
        json={"title": "Set up CI pipeline", "description": "Add GitHub Actions workflow"},
    )
    assert create_resp.status_code == 201
    created = create_resp.get_json()
    assert created["title"] == "Set up CI pipeline"
    assert created["description"] == "Add GitHub Actions workflow"
    assert created["status"] == "pending"
    assert created["created_at"] is not None
    assert created["updated_at"] is not None
    assert isinstance(created["id"], int)

    list_resp = client.get("/api/tasks")
    assert list_resp.status_code == 200
    tasks = list_resp.get_json()
    assert len(tasks) == 1
    assert tasks[0]["id"] == created["id"]


def test_get_single_task(client):
    created = client.post("/api/tasks", json={"title": "Inspect database"}).get_json()
    response = client.get(f"/api/tasks/{created['id']}")
    assert response.status_code == 200
    assert response.get_json()["title"] == "Inspect database"


def test_create_task_requires_title(client):
    response = client.post("/api/tasks", json={"title": "   "})
    assert response.status_code == 400
    assert "error" in response.get_json()


def test_create_task_rejects_invalid_status(client):
    response = client.post("/api/tasks", json={"title": "Bad status", "status": "done"})
    assert response.status_code == 400
    assert "error" in response.get_json()


def test_update_task(client):
    created = client.post("/api/tasks", json={"title": "Write Dockerfile"}).get_json()
    task_id = created["id"]

    update_resp = client.put(
        f"/api/tasks/{task_id}",
        json={"title": "Write production Dockerfile", "description": "Multi-stage build"},
    )
    assert update_resp.status_code == 200
    updated = update_resp.get_json()
    assert updated["title"] == "Write production Dockerfile"
    assert updated["description"] == "Multi-stage build"
    assert updated["status"] == "pending"


def test_complete_task(client):
    created = client.post("/api/tasks", json={"title": "Verify API contract"}).get_json()
    task_id = created["id"]

    complete_resp = client.patch(f"/api/tasks/{task_id}/complete")
    assert complete_resp.status_code == 200
    assert complete_resp.get_json()["status"] == "completed"


def test_delete_task(client):
    created = client.post("/api/tasks", json={"title": "Remove old draft"}).get_json()
    task_id = created["id"]

    delete_resp = client.delete(f"/api/tasks/{task_id}")
    assert delete_resp.status_code == 200

    get_resp = client.get(f"/api/tasks/{task_id}")
    assert get_resp.status_code == 404


def test_missing_and_invalid_task_ids(client):
    missing_resp = client.put("/api/tasks/9999", json={"title": "Does not exist"})
    assert missing_resp.status_code == 404
    assert "error" in missing_resp.get_json()

    invalid_resp = client.get("/api/tasks/not-a-number")
    assert invalid_resp.status_code == 404
    assert "error" in invalid_resp.get_json()


# Temporary test for CI failure demonstration (remove after capturing failed run)
def test_ci_failure_demo(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.get_json() == {"status": "intentional-ci-failure"}
