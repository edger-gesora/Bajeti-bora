import datetime as dt
from app.extensions import db


class Debt(db.Model):
    __tablename__ = "debts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    title = db.Column(db.String(120), nullable=False)
    creditor = db.Column(db.String(100), nullable=False)
    creditor_type = db.Column(db.String(20), nullable=False, default="other")
    amount = db.Column(db.Float, nullable=False)
    amount_paid = db.Column(db.Float, nullable=False, default=0.0)
    due_date = db.Column(db.Date, nullable=True)
    status = db.Column(db.String(20), nullable=False, default="active")
    created_at = db.Column(db.DateTime, default=dt.datetime.utcnow)

    @property
    def remaining_amount(self):
        return round((self.amount or 0) - (self.amount_paid or 0), 2)

    def __repr__(self):
        return f"<Debt {self.id} {self.title}>"