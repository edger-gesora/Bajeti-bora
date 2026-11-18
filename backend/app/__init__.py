from flask import Flask
from config import DevConfig
from app.extensions import db, migrate, jwt, ma, bcrypt, cors
from app import models
from app.routes.transactions import transactions_bp
 feat/backend-savings
from app.routes.savings_goals import savings_goals_bp

from app.routes.products import products_bp
from app.routes.health import health_bp
from app.routes.debts import debts_bp
 development

def create_app(config_class=DevConfig):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    ma.init_app(app)
    bcrypt.init_app(app)

    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
    )

    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(transactions_bp, url_prefix="/api")
 feat/backend-savings
    app.register_blueprint(savings_goals_bp, url_prefix="/api")

    app.register_blueprint(products_bp, url_prefix="/api")
    app.register_blueprint(debts_bp, url_prefix="/api")
 development

    @app.route("/")
    def index():
        return {"message": "Bajeti Bora API is running"}

    return app