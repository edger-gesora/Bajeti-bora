
from flask import Flask
from config import DevConfig
from app.extensions import db, migrate, jwt, ma, bcrypt, cors
from app import models


def create_app(config_class=DevConfig, test_config=None):
    app = Flask(__name__)

    # Support create_app(test_config) as well as
    # create_app(test_config=...) for automated tests.
    if isinstance(config_class, dict):
        test_config = config_class
        config_class = DevConfig

    app.config.from_object(config_class)

    # Apply test overrides BEFORE initializing extensions.
    if test_config:
        app.config.update(test_config)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    ma.init_app(app)
    bcrypt.init_app(app)

    # Configure CORS
    cors.init_app(
        app,
        resources={
            r"/api/*": {
                "origins": app.config.get("CORS_ORIGINS", "*")
            }
        }
    )

    # Register Blueprints
    from app.routes.health import health_bp
    from app.routes.transactions import transactions_bp
    from app.routes.savings_goals import savings_goals_bp
    from app.routes.products import products_bp
    from app.routes.debts import debts_bp
    from app.routes.auth import auth_bp
    from app.routes.dashboard import dashboard_bp
    from app.routes.budgets import budget_bp

    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(transactions_bp, url_prefix="/api")
    app.register_blueprint(savings_goals_bp, url_prefix="/api")
    app.register_blueprint(products_bp, url_prefix="/api")
    app.register_blueprint(debts_bp, url_prefix="/api")
    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(dashboard_bp, url_prefix="/api")
    app.register_blueprint(budget_bp, url_prefix="/api")

    from flask_swagger_ui import get_swaggerui_blueprint

    swagger_bp = get_swaggerui_blueprint(
        "/docs",
        "/static/openapi.json",
        config={"app_name": "Bajeti Bora API"},
    )
    app.register_blueprint(swagger_bp, url_prefix="/docs")

    @app.route("/")
    def index():
        return {"message": "Bajeti Bora API is running"}

    return app
