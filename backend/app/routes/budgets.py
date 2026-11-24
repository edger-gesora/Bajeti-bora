
import datetime as dt
from decimal import Decimal, InvalidOperation

from flask import Blueprint, request

from app.extensions import db
from app.models.budget import Budget
from app.models.user import User
from app.schemas.budget import budget_input_schema, budget_output_schema
from app.services.budget_service import (
    CATEGORY_PERCENTAGES,
    calculate_budget,
    get_active_debt_remaining,
)
from app.services.budget_insights_service import get_budget_insights
from app.utils.responses import error_response, success_response
from app.utils.security import auth_required, current_user_id


budget_bp = Blueprint("budgets", __name__)


def _get_month(raw_month=None):
    """Return a validated YYYY-MM month, defaulting to the current month."""
    month = raw_month or dt.date.today().strftime("%Y-%m")

    try:
        parsed = dt.datetime.strptime(month, "%Y-%m")
        if parsed.strftime("%Y-%m") != month:
            raise ValueError
    except (ValueError, TypeError):
        return None, error_response(
            "Invalid month. Use YYYY-MM format, for example 2026-11.",
            400,
        )

    return month, None


def _get_monthly_income(user, supplied_income=None):
    """
    Return monthly income and its source.

    A supplied income query parameter is treated as monthly income.
    Profile income is converted using:
    daily = amount * 30
    weekly = amount * 4.33
    monthly = amount
    """
    if supplied_income is not None:
        try:
            income = Decimal(supplied_income)
        except (InvalidOperation, TypeError, ValueError):
            return None, None, error_response(
                "Income must be a valid number.",
                400,
            )

        if not income.is_finite() or income <= 0:
            return None, None, error_response(
                "Income must be greater than zero.",
                400,
            )

        return income, "query_monthly", None

    if user.income_amount is None:
        return None, None, error_response(
            "No income found. Add your income to your profile "
            "or provide it using ?income=25000.",
            400,
        )

    try:
        income = Decimal(str(user.income_amount))
    except (InvalidOperation, TypeError, ValueError):
        return None, None, error_response(
            "Your saved profile income is invalid.",
            400,
        )

    if not income.is_finite() or income <= 0:
        return None, None, error_response(
            "Your saved profile income must be greater than zero.",
            400,
        )

    frequency = (user.income_frequency or "monthly").lower()

    if frequency == "daily":
        income *= Decimal("30")
    elif frequency == "weekly":
        income *= Decimal("4.33")
    elif frequency != "monthly":
        return None, None, error_response(
            "Unsupported income frequency. Use daily, weekly, or monthly.",
            400,
        )

    return income, frequency, None


@budget_bp.get("/budget/suggest")
@auth_required
def suggest_budget():
    user_id = current_user_id()
    user = db.session.get(User, user_id)

    if not user:
        return error_response("User not found.", 404)

    income, income_source, error = _get_monthly_income(
        user,
        request.args.get("income"),
    )

    if error:
        return error

    categories = []

    for category, percentage in CATEGORY_PERCENTAGES.items():
        suggested_amount = (
            income * percentage
        ).quantize(Decimal("0.01"))

        display_category = category.title()

        categories.append({
            "category": display_category,
            "suggested_amount": float(suggested_amount),
            "user_amount": float(suggested_amount),
        })

    try:
        calculated = calculate_budget(
            income=income,
            categories=categories,
            active_debt_remaining=get_active_debt_remaining(user_id),
        )
    except ValueError as exc:
        return error_response(str(exc), 400)

    return success_response({
        "income": float(income),
        "income_source": income_source,
        "categories": calculated["categories"],
        "total_allocated": float(calculated["total_allocated"]),
        "estimated_savings": float(calculated["estimated_savings"]),
        "surplus_recommendation": calculated["surplus_recommendation"],
    })


@budget_bp.get("/budget")
@auth_required
def get_budget():
    month, error = _get_month(request.args.get("month"))
    if error:
        return error

    budget = Budget.query.filter_by(
        user_id=current_user_id(),
        month=month,
    ).first()

    if not budget:
        return error_response("Budget not found for this month.", 404)

    return success_response(budget_output_schema.dump(budget))


@budget_bp.put("/budget")
@auth_required
def save_budget():
    json_data = request.get_json(silent=True)

    if not json_data:
        return error_response("No input data provided.", 400)

    errors = budget_input_schema.validate(json_data)
    if errors:
        return error_response(
            "Validation failed.",
            400,
            details=errors,
        )

    data = budget_input_schema.load(json_data)

    month, error = _get_month(data.get("month"))
    if error:
        return error

    user_id = current_user_id()

    budget = Budget.query.filter_by(
        user_id=user_id,
        month=month,
    ).first()

    created = budget is None

    try:
        calculated = calculate_budget(
            income=data["income"],
            categories=data["categories"],
            active_debt_remaining=get_active_debt_remaining(user_id),
            previous_categories=budget.categories if budget else None,
        )
    except ValueError as exc:
        return error_response(str(exc), 400)

    if created:
        budget = Budget(
            user_id=user_id,
            month=month,
        )

    budget.income = data["income"]
    budget.categories = calculated["categories"]
    budget.total_allocated = calculated["total_allocated"]
    budget.estimated_savings = calculated["estimated_savings"]
    budget.surplus_recommendation = calculated["surplus_recommendation"]

    if created:
        db.session.add(budget)

    db.session.commit()

    return success_response(
        budget_output_schema.dump(budget),
        201 if created else 200,
    )


@budget_bp.get("/budget/insights")
@auth_required
def budget_insights():
    month, error = _get_month(request.args.get("month"))

    if error:
        return error

    data, status_code = get_budget_insights(
        user_id=current_user_id(),
        month=month,
    )

    if status_code != 200:
        return error_response(data["error"], status_code)

    return success_response(data)
