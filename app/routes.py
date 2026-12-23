"""Page and REST API routes for TaskFlow."""

from flask import Blueprint, jsonify, render_template, request

from app.models import Task, db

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
