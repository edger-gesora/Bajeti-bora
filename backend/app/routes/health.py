from flask import Blueprint
from sqlalchemy import text

from app.extensions import db

health_bp = Blueprint("health", __name__)


@health_bp.route("/health", methods=["GET"])
def health_check():
    return {
        "status": "ok",
        "message": "Bajeti Bora API is healthy",
    }, 200


@health_bp.route("/ready", methods=["GET"])
def readiness_check():
    try:
        db.session.execute(text("SELECT 1"))

        return {
            "status": "ok",
            "database": "connected",
        }, 200

    except Exception:
        return {
            "status": "error",
            "database": "disconnected",
        }, 503