import datetime as dt
from decimal import Decimal

from sqlalchemy import func

from app.extensions import db
from app.models.budget import Budget
from app.models.transaction import Transaction
from app.models.user import User


def _monthly_income(user_id, month):
    """Get the saved budget income, falling back to profile income."""
    budget = Budget.query.filter_by(
        user_id=user_id,
        month=month,
    ).first()

    if budget:
        return Decimal(str(budget.income))

    user = db.session.get(User, user_id)

    if not user or user.income_amount is None:
        return None

    income = Decimal(str(user.income_amount))
    frequency = (user.income_frequency or "monthly").lower()

    if frequency == "daily":
        income *= Decimal("30")
    elif frequency == "weekly":
        income *= Decimal("4.33")
    elif frequency != "monthly":
        return None

    return income


def _category_insights(category, percentage):
    """Return practical tips relevant to a spending category."""
    key = category.lower()

    if "utilit" in key or "electric" in key or "gas" in key:
        return [
            {
                "id": "insight-gas-01",
                "category": category,
                "type": "cheaper_alternative",
                "severity": "high",
                "title": "Review Cooking Gas Costs",
                "message": (
                    "Compare refill prices from local vendors and "
                    "check for energy-efficient cooking options."
                ),
                "search_query": "cooking gas",
            },
            {
                "id": "insight-elec-01",
                "category": category,
                "type": "cheaper_alternative",
                "severity": "medium",
                "title": "Reduce Electricity Costs",
                "message": (
                    "Consider energy-efficient bulbs and switch off "
                    "appliances when they are not in use."
                ),
                "search_query": "energy saving bulb",
            },
            {
                "id": "insight-habit-01",
                "category": category,
                "type": "habit_tip",
                "severity": "low",
                "title": "Plan Your Electricity Use",
                "message": (
                    "Group activities that use electricity together "
                    "where practical to avoid unnecessary usage."
                ),
                "search_query": None,
            },
        ]

    if "food" in key or "grocer" in key or "essential" in key:
        return [
            {
                "id": "insight-food-01",
                "category": category,
                "type": "cheaper_alternative",
                "severity": "high",
                "title": "Compare Grocery Prices",
                "message": (
                    "Compare prices across nearby shops before buying "
                    "your regular household essentials."
                ),
                "search_query": "food essentials",
            },
            {
                "id": "insight-food-02",
                "category": category,
                "type": "habit_tip",
                "severity": "medium",
                "title": "Plan Your Shopping",
                "message": (
                    "Prepare a shopping list and plan meals ahead "
                    "to reduce unplanned purchases."
                ),
                "search_query": None,
            },
        ]

    if "transport" in key or "fuel" in key:
        return [
            {
                "id": "insight-transport-01",
                "category": category,
                "type": "habit_tip",
                "severity": "high",
                "title": "Plan Your Trips",
                "message": (
                    "Combine errands and plan journeys ahead to "
                    "avoid unnecessary trips."
                ),
                "search_query": None,
            },
            {
                "id": "insight-transport-02",
                "category": category,
                "type": "cheaper_alternative",
                "severity": "medium",
                "title": "Compare Transport Options",
                "message": (
                    "Compare available transport options and fares "
                    "for your regular journeys."
                ),
                "search_query": "fuel",
            },
        ]

    if "rent" in key or "housing" in key:
        return [
            {
                "id": "insight-housing-01",
                "category": category,
                "type": "habit_tip",
                "severity": "medium",
                "title": "Review Housing Costs",
                "message": (
                    "Review recurring housing-related costs and "
                    "include them in your monthly plan."
                ),
                "search_query": None,
            },
        ]

    return [
        {
            "id": "insight-general-01",
            "category": category,
            "type": "habit_tip",
            "severity": "medium",
            "title": "Review This Spending",
            "message": (
                "Review recent purchases in this category and "
                "identify any expenses you can reduce."
            ),
            "search_query": None,
        },
    ]


def get_budget_insights(user_id, month=None):
    """Analyse the user's expenses for one calendar month."""
    month = month or dt.date.today().strftime("%Y-%m")

    start_date = dt.datetime.strptime(month, "%Y-%m").date()
    if start_date.month == 12:
        next_month = dt.date(start_date.year + 1, 1, 1)
    else:
        next_month = dt.date(start_date.year, start_date.month + 1, 1)

    income = _monthly_income(user_id, month)

    if income is None or income <= 0:
        return {
            "error": (
                "Monthly income is unavailable. Save a budget or "
                "add valid income to your profile first."
            )
        }, 400

    total = func.sum(Transaction.amount)

    rows = (
        db.session.query(Transaction.category, total.label("total"))
        .filter(
            Transaction.user_id == user_id,
            func.lower(Transaction.type) == "expense",
            Transaction.trans_date >= start_date,
            Transaction.trans_date < next_month,
        )
        .group_by(Transaction.category)
        .order_by(total.desc())
        .all()
    )

    if not rows:
        return {
            "top_burn_category": None,
            "burn_percentage_of_income": 0,
            "insights": [],
        }, 200

    top_category, top_amount = rows[0]
    top_amount = Decimal(str(top_amount or 0))

    percentage = (
        top_amount / income * Decimal("100")
    ).quantize(Decimal("0.01"))

    insights = _category_insights(
        top_category,
        percentage,
    )

    return {
        "top_burn_category": top_category,
        "burn_percentage_of_income": float(percentage),
        "insights": insights,
    }, 200
