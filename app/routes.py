"""Page and REST API routes for TaskFlow."""

from flask import Blueprint, jsonify, render_template, request

from app.database import db
from app.models import VALID_STATUSES, Task

pages_bp = Blueprint("pages", __name__)
api_bp = Blueprint("api", __name__, url_prefix="/api")


@pages_bp.get("/")
def index():
    """Render the main TaskFlow dashboard."""
    return render_template("index.html")


@api_bp.get("/health")
def health_check():
    """Lightweight health endpoint for Docker and CI checks."""
    return jsonify({"status": "ok"}), 200


@api_bp.get("/tasks")
def list_tasks():
    """Return all tasks ordered newest first."""
    tasks = Task.query.order_by(Task.created_at.desc(), Task.id.desc()).all()
    return jsonify([task.to_dict() for task in tasks]), 200


@api_bp.get("/tasks/<int:task_id>")
def get_task(task_id):
    """Return a single task by ID."""
    task = db.session.get(Task, task_id)
    if not task:
        return jsonify({"error": "Task not found"}), 404
    return jsonify(task.to_dict()), 200


@api_bp.post("/tasks")
def create_task():
    """Create a new task."""
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    description = str(data.get("description", "")).strip()
    status = str(data.get("status", "pending")).strip().lower()

    if not title:
        return jsonify({"error": "Task title is required"}), 400
    if len(title) > 120:
        return jsonify({"error": "Task title must be 120 characters or fewer"}), 400
    if len(description) > 300:
        return jsonify({"error": "Description must be 300 characters or fewer"}), 400
    if status not in VALID_STATUSES:
        return jsonify({"error": "Status must be 'pending' or 'completed'"}), 400

    task = Task(title=title, description=description, status=status)
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201


@api_bp.put("/tasks/<int:task_id>")
def update_task(task_id):
    """Update an existing task's title, description, or status."""
    task = db.session.get(Task, task_id)
    if not task:
        return jsonify({"error": "Task not found"}), 404

    data = request.get_json(silent=True) or {}

    if "title" in data:
        title = str(data.get("title", "")).strip()
        if not title:
            return jsonify({"error": "Task title cannot be empty"}), 400
        if len(title) > 120:
            return jsonify({"error": "Task title must be 120 characters or fewer"}), 400
        task.title = title

    if "description" in data:
        description = str(data.get("description", "")).strip()
        if len(description) > 300:
            return jsonify({"error": "Description must be 300 characters or fewer"}), 400
        task.description = description

    if "status" in data:
        status = str(data.get("status", "")).strip().lower()
        if status not in VALID_STATUSES:
            return jsonify({"error": "Status must be 'pending' or 'completed'"}), 400
        task.status = status

    db.session.commit()
    return jsonify(task.to_dict()), 200


@api_bp.patch("/tasks/<int:task_id>/complete")
def complete_task(task_id):
    """Mark an existing task as completed."""
    task = db.session.get(Task, task_id)
    if not task:
        return jsonify({"error": "Task not found"}), 404

    task.status = "completed"
    db.session.commit()
    return jsonify(task.to_dict()), 200


@api_bp.delete("/tasks/<int:task_id>")
def delete_task(task_id):
    """Delete a task by ID."""
    task = db.session.get(Task, task_id)
    if not task:
        return jsonify({"error": "Task not found"}), 404

    db.session.delete(task)
    db.session.commit()
    return jsonify({"message": "Task deleted"}), 200
