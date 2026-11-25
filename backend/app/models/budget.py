
import datetime as dt

from app.extensions import db


class Budget(db.Model):
    __tablename__ = "budgets"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    # Calendar month stored as YYYY-MM, e.g. 2026-11
    month = db.Column(db.String(7), nullable=False)

    income = db.Column(db.Numeric(12, 2), nullable=False)

    categories = db.Column(db.JSON, nullable=False, default=list)

    total_allocated = db.Column(
        db.Numeric(12, 2),
        nullable=False,
        default=0,
    )

    estimated_savings = db.Column(
        db.Numeric(12, 2),
        nullable=False,
        default=0,
    )

    surplus_recommendation = db.Column(
        db.JSON,
        nullable=False,
        default=dict,
    )

    created_at = db.Column(
        db.DateTime,
        nullable=False,
        default=dt.datetime.utcnow,
    )

    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=dt.datetime.utcnow,
        onupdate=dt.datetime.utcnow,
    )

    __table_args__ = (
        db.UniqueConstraint(
            "user_id",
            "month",
            name="uq_budget_user_month",
        ),
    )

    def __repr__(self):
        return f"<Budget {self.user_id} {self.month}>"
