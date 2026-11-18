from flask import Blueprint
from app.extensions import db
from sqlalchemy import text

health_bp = Blueprint("health", __name__)

@health_bp.route("/health", methods=["GET"])
def health_check():
    return {"status": "ok", "message": "Bajeti Bora API is healthy"}, 200

@health_bp.route("/ready", methods=["GET"])
def readiness_check():
    try:
        db.session.execute(text("SELECT 1"))
        return {"status": "ok", "database":  "connected"}
    except Exception as e:
        return {"status": "error", "database": "disconnected", "details": str(e)}, 503