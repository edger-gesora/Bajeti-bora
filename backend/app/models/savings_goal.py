 feat/backend-savings
import datetime as dt
from app.extensions import db


class SavingsGoal(db.Model):
    __tablename__ = "savings_goals"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    target_amount = db.Column(db.Integer, nullable=False)
    current_amount = db.Column(db.Integer, default=0, nullable=False)
    daily_amount = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=dt.datetime.utcnow)
    updated_at = db.Column(
        db.DateTime, default=dt.datetime.utcnow, onupdate=dt.datetime.utcnow
    )

    @property
    def progress_percent(self):
        if not self.target_amount:
            return 0
        return min(round(self.current_amount / self.target_amount * 100), 100)

    @property
    def is_complete(self):
        return self.current_amount >= self.target_amount

    def __repr__(self):
        return f"<SavingsGoal {self.id} {self.name}>"

import datetime as dt
from app.extensions import db

class SavingsGoal(db.Model):
    __tablename__ = "savings_goals"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    target_amount = db.Column(db.Integer, nullable=False)
    current_amount = db.Column(db.Integer, default=0, nullable=False)
    daily_amount = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=dt.datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=dt.datetime.utcnow, onupdate=dt.datetime.utcnow)

    @property
    def progress_percent(self):
        if not self.target_amount:
            return 0
        return min(round(self.current_amount / self.target_amount * 100), 100)

    @property
    def is_complete(self):
        return self.current_amount >= self.target_amount

    def __repr__(self):
        return f"<SavingsGoal {self.id} {self.name}>"
 development
