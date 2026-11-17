from marshmallow import ValidationError
from werkzeug.exceptions import HTTPException
from app.extensions import jwt
from app.utils.responses import error

CODES = {400: "VALIDATION_ERROR", 401: "UNAUTHORIZED", 404: "NOT_FOUND",
         409: "CONFLICT", 429: "RATE_LIMITED"}


def register_error_handlers(app):
    @app.errorhandler(ValidationError)
    def handle_validation(e):
        return error("VALIDATION_ERROR", "Invalid input.", 400, e.messages)

    @app.errorhandler(HTTPException)
    def handle_http(e):
        return error(CODES.get(e.code, "ERROR"), e.description, e.code)

    @app.errorhandler(Exception)
    def handle_unexpected(e):
        app.logger.exception(e)
        return error("INTERNAL_ERROR", "Something went wrong.", 500)

    @jwt.unauthorized_loader
    def missing_token(reason):
        return error("UNAUTHORIZED", "Login required.", 401)

    @jwt.expired_token_loader
    def expired_token(header, payload):
        return error("UNAUTHORIZED", "Session expired, log in again.", 401)

    @jwt.invalid_token_loader
    def invalid_token(reason):
        return error("UNAUTHORIZED", "Invalid token.", 401)