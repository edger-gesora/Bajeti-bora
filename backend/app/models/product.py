import datetime as dt
from app.extensions import db



class Product(db.Model):
    __tablename__ = "products"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    name = db.Column(db.String(120), nullable=False)
    unit = db.Column(db.String(40), nullable=True)
    category = db.Column(db.String(50), nullable=False, index=True)
    price = db.Column(db.Float, nullable=False)
    previous_price = db.Column(db.Float, nullable=True)
    store = db.Column(db.String(80), nullable=False)
    town = db.Column(db.String(80), nullable=False, default="Nairobi", index=True)
    is_essential = db.Column(db.Boolean, nullable=False, default=False, index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=dt.datetime.utcnow)

    reporter = db.relationship("User", backref=db.backref("products", lazy=True))

    @property
    def reported_by(self):
        return self.reporter.name if self.reporter else "Community Member"