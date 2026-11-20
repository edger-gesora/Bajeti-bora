from flask import Blueprint, request
from marshmallow import ValidationError

from app.extensions import db
from app.models.user import User
from app.schemas.user import (
    LoginSchema,
    RegisterSchema,
    UpdateProfileSchema,
    UserSchema,
)
from app.utils.responses import error_response, success_response
from app.utils.security import (
    auth_required,
    current_user_id,
    hash_password,
    make_token,
    verify_password,
)

# No url_prefix here: the app factory adds "/api" when it registers this blueprint.
auth_bp = Blueprint("auth", __name__)


def _validation_error(err):
    return error_response("Validation failed.", 400, details=err.messages)


@auth_bp.post("/auth/register")
def register():
    try:
        data = RegisterSchema().load(request.get_json(silent=True) or {})
    except ValidationError as err:
        return _validation_error(err)

    email = data["email"].lower()
    if User.query.filter_by(email=email).first():
        # The contract has no 409, so a duplicate email is a 400 validation error
        return error_response(
            "Validation failed.", 400, details={"email": ["Email already registered."]}
        )

    user = User(
        name=data["name"],
        email=email,
        password_hash=hash_password(data["password"]),
        occupation=data["occupation"],
        income_frequency=data["income_frequency"],
        income_amount=data["income_amount"],
    )
    db.session.add(user)
    db.session.commit()

    return success_response(
        {"access_token": make_token(user.id), "user": UserSchema().dump(user)}, 201
    )


@auth_bp.post("/auth/login")
def login():
    try:
        data = LoginSchema().load(request.get_json(silent=True) or {})
    except ValidationError as err:
        return _validation_error(err)

    user = User.query.filter_by(email=data["email"].lower()).first()
    # Same message for wrong email and wrong password, so attackers learn nothing
    if not user or not verify_password(data["password"], user.password_hash):
        return error_response("Invalid email or password.", 401)

    return success_response(
        {"access_token": make_token(user.id), "user": UserSchema().dump(user)}
    )


@auth_bp.get("/auth/me")
@auth_required
def me():
    user = db.session.get(User, current_user_id())
    if not user:
        return error_response("User not found.", 404)
    return success_response(UserSchema().dump(user))


@auth_bp.put("/auth/me")
@auth_required
def update_me():
    user = db.session.get(User, current_user_id())
    if not user:
        return error_response("User not found.", 404)

    body = request.get_json(silent=True)
    if not body:
        return error_response("No input data provided.", 400)

    try:
        data = UpdateProfileSchema().load(body)
    except ValidationError as err:
        return _validation_error(err)

    for field, value in data.items():
        setattr(user, field, value)
    db.session.commit()

    return success_response(UserSchema().dump(user))