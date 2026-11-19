
from flask import Flask
from config import DevConfig
from app.extensions import db, migrate, jwt, ma, bcrypt, cors
from app import models


def create_app(config_class=DevConfig):
    app = Flask(__name__)

    if isinstance(config_class, dict):
        app.config.from_object(DevConfig)
        app.config.update(config_class)
    else:
        app.config.from_object(config_class)

    # 1. Initialize extensions with the app
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    ma.init_app(app)
    bcrypt.init_app(app)

    # 2. Configure CORS
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})

    # 3. Register Blueprints
    from app.routes.health import health_bp
    from app.routes.transactions import transactions_bp
    from app.routes.savings_goals import savings_goals_bp
    from app.routes.products import products_bp
    from app.routes.debts import debts_bp
    from app.routes.auth import auth_bp
    from app.routes.dashboard import dashboard_bp

    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(transactions_bp, url_prefix="/api")
    app.register_blueprint(savings_goals_bp, url_prefix="/api")
    app.register_blueprint(products_bp, url_prefix="/api")
    app.register_blueprint(debts_bp, url_prefix="/api")
    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(dashboard_bp, url_prefix="/api")

    @app.route("/")
    def index():
        return {"message": "Bajeti Bora API is running"}

    return app
