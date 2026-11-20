import os

# config.py reads DATABASE_URL the moment it is imported, so give it a harmless
# default BEFORE anything imports config. These tests never touch Neon.
os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")

import pytest

from app import create_app
from app.extensions import db
from config import TestConfig


@pytest.fixture
def app():
    app = create_app(TestConfig)

    # Register our blueprints only if create_app has not done it yet, so these
    # tests work both before and after the team wires them in.
    from app.routes.auth import auth_bp
    from app.routes.dashboard import dashboard_bp

    if "auth" not in app.blueprints:
        app.register_blueprint(auth_bp, url_prefix="/api")
    if "dashboard" not in app.blueprints:
        app.register_blueprint(dashboard_bp, url_prefix="/api")

    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()