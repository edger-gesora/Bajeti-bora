"""Dashboard summary for the logged-in user (API_CONTRACT.md, section 7).

Returns exactly these keys:
  total_income, total_expenses, total_debt, total_savings, expenses_by_category

Only the logged-in user's own records are counted.
"""
from sqlalchemy import func

from app.extensions import db
from app.models.debt import Debt
from app.models.savings_goal import SavingsGoal
from app.models.transaction import Transaction
from app.models.user import User


def _number(value):
    """Whole numbers come back as int (85000), anything else rounded to 2 places."""
    value = round(float(value or 0), 2)
    return int(value) if value.is_integer() else value


def _transaction_total(user_id: int, kind: str):
    total = (
        db.session.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(Transaction.user_id == user_id, func.lower(Transaction.type) == kind)
        .scalar()
    )
    return _number(total)


def _total_debt(user_id: int):
    """Remaining unpaid debt: amount - amount_paid, never below zero per debt."""
    debts = Debt.query.filter_by(user_id=user_id).all()
    remaining = sum(
        max(float(d.amount or 0) - float(d.amount_paid or 0), 0) for d in debts
    )
    return _number(remaining)


def _total_savings(user_id: int):
    # The contract calls it saved_amount, the database column is current_amount.
    # Use whichever one the model has, so a rename cannot crash the dashboard.
    column = None
    for name in ("current_amount", "saved_amount"):
        if hasattr(SavingsGoal, name):
            column = getattr(SavingsGoal, name)
            break
    if column is None:
        return 0
    total = (
        db.session.query(func.coalesce(func.sum(column), 0))
        .filter(SavingsGoal.user_id == user_id)
        .scalar()
    )
    return _number(total)


def _expenses_by_category(user_id: int):
    total = func.sum(Transaction.amount)
    rows = (
        db.session.query(Transaction.category, total)
        .filter(Transaction.user_id == user_id, func.lower(Transaction.type) == "expense")
        .group_by(Transaction.category)
        .order_by(total.desc())
        .all()
    )
    return [{"category": category, "total": _number(amount)} for category, amount in rows]


def get_dashboard(user_id: int):
    """Return the dashboard dict, or None if the user does not exist."""
    if db.session.get(User, user_id) is None:
        return None

    return {
        "total_income": _transaction_total(user_id, "income"),
        "total_expenses": _transaction_total(user_id, "expense"),
        "total_debt": _total_debt(user_id),
        "total_savings": _total_savings(user_id),
        "expenses_by_category": _expenses_by_category(user_id),
    }