
from decimal import Decimal, ROUND_HALF_UP

from sqlalchemy import func

from app.extensions import db
from app.models.debt import Debt


MONEY = Decimal("0.01")

# Suggested allocation percentages based on the API contract example.
CATEGORY_PERCENTAGES = {
    "rent": Decimal("0.40"),
    "food & essentials": Decimal("0.30"),
    "transport & fuel": Decimal("0.12"),
    "utilities (gas & electricity)": Decimal("0.10"),
}


def to_money(value):
    return Decimal(str(value)).quantize(
        MONEY,
        rounding=ROUND_HALF_UP,
    )


def get_active_debt_remaining(user_id):
    """Calculate outstanding balances for the user's active debts."""
    debts = Debt.query.filter(
        Debt.user_id == user_id,
        func.lower(Debt.status) == "active",
    ).all()

    total = sum(
        (
            max(
                to_money(debt.amount) - to_money(debt.amount_paid),
                Decimal("0.00"),
            )
            for debt in debts
        ),
        Decimal("0.00"),
    )

    return total


def calculate_budget(
    income,
    categories,
    active_debt_remaining=Decimal("0.00"),
    previous_categories=None,
):
    income = to_money(income)
    active_debt_remaining = to_money(active_debt_remaining)

    previous_categories = {
        item["category"].strip().lower(): item
        for item in (previous_categories or [])
    }

    normalized_categories = []
    total_allocated = Decimal("0.00")

    for item in categories:
        category = item["category"].strip()
        category_key = category.lower()
        user_amount = to_money(item["user_amount"])

        previous = previous_categories.get(category_key)

        if previous:
            suggested_amount = to_money(previous["suggested_amount"])
        else:
            percentage = CATEGORY_PERCENTAGES.get(
                category_key,
                Decimal("0.00"),
            )
            suggested_amount = to_money(income * percentage)

        total_allocated += user_amount

        normalized_categories.append({
            "category": category,
            "suggested_amount": float(suggested_amount),
            "user_amount": float(user_amount),
        })

    estimated_savings = income - total_allocated

    if estimated_savings < 0:
        raise ValueError(
            "Your category allocations cannot exceed your income."
        )

    recommended_debt_payment = Decimal("0.00")
    recommended_emergency_savings = Decimal("0.00")

    if estimated_savings == 0:
        strategy = "no_surplus"
        reason = "Your entire income has been allocated."

    elif active_debt_remaining > 0:
        recommended_debt_payment = min(
            to_money(estimated_savings * Decimal("0.70")),
            active_debt_remaining,
        )

        recommended_emergency_savings = (
            estimated_savings - recommended_debt_payment
        )

        strategy = "debt_and_emergency_split"

        reason = (
            f"You have KSh {active_debt_remaining:,.2f} "
            f"in active debt. We recommend KSh "
            f"{recommended_debt_payment:,.2f} toward debt "
            f"and KSh {recommended_emergency_savings:,.2f} "
            "toward emergency savings."
        )

    else:
        recommended_emergency_savings = estimated_savings
        strategy = "emergency_savings"
        reason = (
            "You have no active debt. Direct your planned surplus "
            "toward building emergency savings."
        )

    return {
        "categories": normalized_categories,
        "total_allocated": total_allocated,
        "estimated_savings": estimated_savings,
        "surplus_recommendation": {
            "strategy": strategy,
            "recommended_debt_payment": float(
                recommended_debt_payment
            ),
            "recommended_emergency_savings": float(
                recommended_emergency_savings
            ),
            "reason": reason,
        },
    }
