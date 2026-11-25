import datetime as dt

import pytest

from app.extensions import db
from app.models.transaction import Transaction


def add_expense(user_id, amount, category, date):
    transaction = Transaction(
        user_id=user_id,
        type="expense",
        amount=amount,
        category=category,
        trans_date=dt.date.fromisoformat(date),
    )
    db.session.add(transaction)
    db.session.commit()
    return transaction


def test_budget_insights_requires_login(client):
    response = client.get("/api/budget/insights")
    assert response.status_code == 401


def test_budget_insights_uses_profile_income(
    client, user_one, auth_headers_one
):
    user_one.income_amount = 50000
    user_one.income_frequency = "monthly"
    db.session.commit()

    add_expense(user_one.id, 5000, "Food & Essentials", "2026-11-10")
    add_expense(user_one.id, 3000, "Transport", "2026-11-12")

    response = client.get(
        "/api/budget/insights?month=2026-11",
        headers=auth_headers_one,
    )

    assert response.status_code == 200

    data = response.get_json()
    assert data["top_burn_category"] == "Food & Essentials"
    assert data["burn_percentage_of_income"] == 10.0
    assert len(data["insights"]) > 0


def test_budget_insights_uses_saved_budget_income(
    client, user_one, auth_headers_one
):
    from app.models.budget import Budget

    budget = Budget(
        user_id=user_one.id,
        month="2026-11",
        income=40000,
        categories=[],
        total_allocated=0,
        estimated_savings=40000,
        surplus_recommendation={},
    )
    db.session.add(budget)
    db.session.commit()

    add_expense(user_one.id, 8000, "Food", "2026-11-10")

    response = client.get(
        "/api/budget/insights?month=2026-11",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    assert response.get_json()["burn_percentage_of_income"] == 20.0


def test_budget_insights_only_counts_selected_month(
    client, user_one, auth_headers_one
):
    user_one.income_amount = 50000
    user_one.income_frequency = "monthly"
    db.session.commit()

    add_expense(user_one.id, 9000, "Rent", "2026-10-15")
    add_expense(user_one.id, 2000, "Food", "2026-11-15")

    response = client.get(
        "/api/budget/insights?month=2026-11",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    data = response.get_json()

    assert data["top_burn_category"] == "Food"
    assert data["burn_percentage_of_income"] == 4.0


def test_budget_insights_does_not_include_other_users_expenses(
    client, user_one, user_two, auth_headers_one
):
    user_one.income_amount = 50000
    user_one.income_frequency = "monthly"
    db.session.commit()

    add_expense(user_one.id, 1000, "Food", "2026-11-10")
    add_expense(user_two.id, 20000, "Rent", "2026-11-10")

    response = client.get(
        "/api/budget/insights?month=2026-11",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    assert response.get_json()["top_burn_category"] == "Food"


def test_budget_insights_returns_empty_result_without_expenses(
    client, user_one, auth_headers_one
):
    user_one.income_amount = 50000
    user_one.income_frequency = "monthly"
    db.session.commit()

    response = client.get(
        "/api/budget/insights?month=2026-11",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    assert response.get_json() == {
        "top_burn_category": None,
        "burn_percentage_of_income": 0,
        "insights": [],
    }


def test_budget_insights_rejects_invalid_month(
    client, auth_headers_one
):
    response = client.get(
        "/api/budget/insights?month=2026-13",
        headers=auth_headers_one,
    )

    assert response.status_code == 400


def test_budget_insights_requires_income(
    client, auth_headers_one
):
    response = client.get(
        "/api/budget/insights?month=2026-11",
        headers=auth_headers_one,
    )

    assert response.status_code == 400
