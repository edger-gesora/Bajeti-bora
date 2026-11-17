from flask import Flask
from flask_cors import CORS
from config import Config
from app.extensions import db, migrate, jwt


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    CORS(app, origins=app.config["CORS_ORIGINS"])

    from app import models  # noqa: F401

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    from app.utils.errors import register_error_handlers
    register_error_handlers(app)
    
    return app