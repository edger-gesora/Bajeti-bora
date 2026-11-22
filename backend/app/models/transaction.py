import datetime as dt
from app.extensions import db


class Transaction(db.Model):
    __tablename__ = "transactions"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    type = db.Column(db.String(20), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(80), nullable=False)
    description = db.Column(db.String(255), nullable=True)
    trans_date = db.Column(db.Date, default=dt.date.today, nullable=False)
    created_at = db.Column(db.DateTime, default=dt.datetime.utcnow)

    @property
    def date(self):
        return self.trans_date