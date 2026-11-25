from decimal import Decimal

from app.extensions import db
from app.models.budget import Budget
from app.services.budget_service import calculate_budget


def budget_payload(month="2026-11", income=50000, rent=20000, food=10000):
    return {
        "month": month,
        "income": income,
        "categories": [
            {"category": "Rent", "user_amount": rent},
            {"category": "Food & Essentials", "user_amount": food},
        ],
    }


# ---------- authentication ----------

def test_budget_requires_login(client):
    assert client.get("/api/budget").status_code == 401
    assert client.get("/api/budget/suggest").status_code == 401
    assert client.put(
        "/api/budget",
        json=budget_payload(),
    ).status_code == 401


# ---------- suggestions ----------

def test_suggest_budget_uses_profile_income(
    client, user_one, auth_headers_one
):
    user_one.income_amount = 50000
    user_one.income_frequency = "monthly"
    db.session.commit()

    response = client.get(
        "/api/budget/suggest",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    data = response.get_json()

    assert data["income"] == 50000
    assert data["income_source"] == "monthly"
    assert len(data["categories"]) == 4
    assert data["total_allocated"] == 46000
    assert data["estimated_savings"] == 4000


def test_suggest_budget_accepts_income_override(
    client, auth_headers_one
):
    response = client.get(
        "/api/budget/suggest?income=25000",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    data = response.get_json()

    assert data["income"] == 25000
    assert data["income_source"] == "query_monthly"


def test_suggest_budget_converts_daily_income(
    client, user_one, auth_headers_one
):
    user_one.income_amount = 1000
    user_one.income_frequency = "daily"
    db.session.commit()

    response = client.get(
        "/api/budget/suggest",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    assert response.get_json()["income"] == 30000


# ---------- create and retrieve ----------

def test_create_budget(client, auth_headers_one):
    response = client.put(
        "/api/budget",
        json=budget_payload(),
        headers=auth_headers_one,
    )

    assert response.status_code == 201

    data = response.get_json()
    assert data["month"] == "2026-11"
    assert float(data["income"]) == 50000
    assert float(data["total_allocated"]) == 30000
    assert float(data["estimated_savings"]) == 20000


def test_get_saved_budget(client, auth_headers_one):
    client.put(
        "/api/budget",
        json=budget_payload(),
        headers=auth_headers_one,
    )

    response = client.get(
        "/api/budget?month=2026-11",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    assert response.get_json()["month"] == "2026-11"


def test_get_missing_budget_returns_404(client, auth_headers_one):
    response = client.get(
        "/api/budget?month=2026-11",
        headers=auth_headers_one,
    )

    assert response.status_code == 404


# ---------- update and monthly separation ----------

def test_update_existing_budget(client, auth_headers_one):
    first = client.put(
        "/api/budget",
        json=budget_payload(),
        headers=auth_headers_one,
    )
    assert first.status_code == 201

    updated_payload = budget_payload(rent=15000, food=12000)

    second = client.put(
        "/api/budget",
        json=updated_payload,
        headers=auth_headers_one,
    )

    assert second.status_code == 200
    data = second.get_json()

    assert float(data["total_allocated"]) == 27000
    assert float(data["estimated_savings"]) == 23000


def test_user_can_save_separate_monthly_budgets(
    client, auth_headers_one
):
    november = client.put(
        "/api/budget",
        json=budget_payload(month="2026-11"),
        headers=auth_headers_one,
    )

    december = client.put(
        "/api/budget",
        json=budget_payload(month="2026-12", rent=18000),
        headers=auth_headers_one,
    )

    assert november.status_code == 201
    assert december.status_code == 201

    response = client.get(
        "/api/budget?month=2026-11",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    assert response.get_json()["month"] == "2026-11"


# ---------- validation and user privacy ----------

def test_budget_rejects_allocations_above_income(
    client, auth_headers_one
):
    response = client.put(
        "/api/budget",
        json=budget_payload(rent=40000, food=20000),
        headers=auth_headers_one,
    )

    assert response.status_code == 400


def test_budget_rejects_invalid_month(client, auth_headers_one):
    response = client.put(
        "/api/budget",
        json=budget_payload(month="2026-13"),
        headers=auth_headers_one,
    )

    assert response.status_code == 400


def test_users_cannot_access_each_others_budgets(
    client, auth_headers_one, auth_headers_two
):
    created = client.put(
        "/api/budget",
        json=budget_payload(),
        headers=auth_headers_one,
    )

    assert created.status_code == 201

    response = client.get(
        "/api/budget?month=2026-11",
        headers=auth_headers_two,
    )

    assert response.status_code == 404


# ---------- surplus recommendations ----------

def test_surplus_is_split_between_debt_and_emergency_savings():
    result = calculate_budget(
        income=10000,
        categories=[
            {"category": "Rent", "user_amount": 6000},
        ],
        active_debt_remaining=Decimal("10000"),
    )

    recommendation = result["surplus_recommendation"]

    assert recommendation["strategy"] == "debt_and_emergency_split"
    assert recommendation["recommended_debt_payment"] == 2800
    assert recommendation["recommended_emergency_savings"] == 1200


def test_debt_payment_does_not_exceed_remaining_debt():
    result = calculate_budget(
        income=10000,
        categories=[
            {"category": "Rent", "user_amount": 6000},
        ],
        active_debt_remaining=Decimal("1000"),
    )

    recommendation = result["surplus_recommendation"]

    assert recommendation["recommended_debt_payment"] == 1000
    assert recommendation["recommended_emergency_savings"] == 3000


def test_no_debt_directs_surplus_to_emergency_savings():
    result = calculate_budget(
        income=10000,
        categories=[
            {"category": "Rent", "user_amount": 6000},
        ],
    )

    recommendation = result["surplus_recommendation"]

    assert recommendation["strategy"] == "emergency_savings"
    assert recommendation["recommended_debt_payment"] == 0
    assert recommendation["recommended_emergency_savings"] == 4000
