"""Flask application factory for TaskFlow."""

from dotenv import load_dotenv
from flask import Flask

from app.config import Config
from app.models import db
from app.routes import api_bp, pages_bp


def create_app(config_class=Config):
    """Create and configure the Flask application instance."""
    load_dotenv()

    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)

    app.register_blueprint(pages_bp)
    app.register_blueprint(api_bp)

    with app.app_context():
        db.create_all()

    return app
