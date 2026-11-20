import datetime as dt
from decimal import Decimal

from app.extensions import db


class SavingsGoal(db.Model):
    __tablename__ = "savings_goals"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=False, index=True
    )
    title = db.Column(db.String(120), nullable=False)
    goal_type = db.Column(db.String(20), nullable=False, default="general")
    frequency = db.Column(db.String(20), nullable=False, default="monthly")
    withdrawal_window_days = db.Column(db.Integer, nullable=True)
    target_amount = db.Column(db.Numeric(12, 2), nullable=False)
    saved_amount = db.Column(
        db.Numeric(12, 2), nullable=False, default=Decimal("0.00")
    )
    last_withdrawal_at = db.Column(db.DateTime, nullable=True)
    deadline = db.Column(db.Date, nullable=True)
    created_at = db.Column(db.DateTime, default=dt.datetime.utcnow)

    @property
    def progress_percent(self):
        target = float(self.target_amount or 0)
        saved = float(self.saved_amount or 0)
        if target <= 0:
            return 0.0
        return min(round(saved / target * 100, 1), 100.0)

    def __repr__(self):
        return f"<SavingsGoal {self.id} {self.title}>"