
import pytest
from flask_jwt_extended import create_access_token
from app import create_app
from app.extensions import db as _db
from app.models.user import User


@pytest.fixture(scope="function")
def app():
    test_config = {
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        "SQLALCHEMY_TRACK_MODIFICATIONS": False,
        "JWT_SECRET_KEY": "test-jwt-secret-key",
    }
    app = create_app(test_config) if _accepts_config(create_app) else _create_fallback_app(test_config)

    with app.app_context():
        _db.create_all()
        yield app
        _db.session.remove()
        _db.drop_all()


def _accepts_config(fn):
    import inspect
    return len(inspect.signature(fn).parameters) > 0


def _create_fallback_app(test_config):
    app = create_app()
    app.config.update(test_config)
    return app


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def user_one(app):
    user = User(name="Edger Gesora", email="edger@example.com")
    if hasattr(user, "set_password"):
        user.set_password("password123")
    else:
        user.password_hash = "hashed_pw_1"
    _db.session.add(user)
    _db.session.commit()
    return user


@pytest.fixture
def user_two(app):
    user = User(name="Moha", email="moha@example.com")
    if hasattr(user, "set_password"):
        user.set_password("password123")
    else:
        user.password_hash = "hashed_pw_2"
    _db.session.add(user)
    _db.session.commit()
    return user


@pytest.fixture
def auth_headers_one(app, user_one):
    token = create_access_token(identity=str(user_one.id))
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def auth_headers_two(app, user_two):
    token = create_access_token(identity=str(user_two.id))
    return {"Authorization": f"Bearer {token}"}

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

