from functools import wraps

from flask_jwt_extended import (
    create_access_token,
    get_jwt_identity,
    verify_jwt_in_request,
)

from app.extensions import bcrypt


def hash_password(password: str) -> str:
    """Hash with the team's bcrypt extension. Never store the plain password."""
    return bcrypt.generate_password_hash(password).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.check_password_hash(password_hash, password)
    except ValueError:  # e.g. password longer than bcrypt's 72-byte limit
        return False


def make_token(user_id: int) -> str:
    """Create a login token. Flask-JWT-Extended needs the identity as a string."""
    return create_access_token(identity=str(user_id))


def current_user_id() -> int:
    """The id of the logged-in user. Call only inside an @auth_required route."""
    return int(get_jwt_identity())


def auth_required(fn):
    """Block the route unless a valid Bearer token is sent."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        return fn(*args, **kwargs)

    return wrapper