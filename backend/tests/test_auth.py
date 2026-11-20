import re
from datetime import date

from app.extensions import db
from app.models.debt import Debt
from app.models.savings_goal import SavingsGoal
from app.models.transaction import Transaction

EMAIL = "jeff@example.com"
PASSWORD = "password123"
USER_KEYS = {
    "id",
    "name",
    "email",
    "occupation",
    "income_frequency",
    "income_amount",
    "created_at",
}


def register(client, email=EMAIL, password=PASSWORD, name="Jeff", **extra):
    body = {"name": name, "email": email, "password": password, **extra}
    return client.post("/api/auth/register", json=body)


def login(client, email=EMAIL, password=PASSWORD):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def auth_header(token):
    return {"Authorization": f"Bearer {token}"}


def add_transaction(user_id, kind, amount, category):
    db.session.add(
        Transaction(
            user_id=user_id,
            type=kind,
            amount=amount,
            category=category,
            trans_date=date.today(),
        )
    )


def make_savings_goal(user_id, title, target, saved):
    """Build a SavingsGoal with whichever column names the model uses."""
    cols = SavingsGoal.__table__.columns.keys()
    title_key = "title" if "title" in cols else "name"
    saved_key = "current_amount" if "current_amount" in cols else "saved_amount"
    return SavingsGoal(
        user_id=user_id,
        target_amount=target,
        **{title_key: title, saved_key: saved},
    )


# --- Register -------------------------------------------------------------
def test_register_success(client):
    res = register(client)
    assert res.status_code == 201
    assert res.json["access_token"]
    assert res.json["user"]["email"] == EMAIL


def test_register_returns_contract_shape(client):
    res = register(client)
    assert set(res.json.keys()) == {"access_token", "user"}
    assert set(res.json["user"].keys()) == USER_KEYS
    assert re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d", res.json["user"]["created_at"])


def test_register_defaults(client):
    user = register(client).json["user"]
    assert user["occupation"] is None
    assert user["income_frequency"] == "monthly"
    assert user["income_amount"] is None


def test_register_does_not_leak_password(client):
    user = register(client).json["user"]
    assert "password" not in user
    assert "password_hash" not in user


def test_register_duplicate_email(client):
    register(client)
    res = register(client)
    assert res.status_code == 400  # the contract has no 409
    assert res.json["error"] == "Validation failed."
    assert "email" in res.json["details"]


def test_register_duplicate_email_ignores_case(client):
    register(client)
    assert register(client, email="JEFF@example.com").status_code == 400


def test_register_weak_password(client):
    res = register(client, password="123")
    assert res.status_code == 400
    assert res.json["error"] == "Validation failed."
    assert "password" in res.json["details"]


def test_register_password_min_is_six(client):
    assert register(client, email="five@example.com", password="abc12").status_code == 400
    assert register(client, email="six@example.com", password="abc123").status_code == 201


def test_register_password_too_long_for_bcrypt(client):
    assert register(client, password="a" * 73).status_code == 400


def test_register_invalid_email(client):
    assert register(client, email="not-an-email").status_code == 400


def test_register_missing_fields(client):
    assert client.post("/api/auth/register", json={}).status_code == 400


def test_register_saves_profile(client):
    user = register(
        client,
        occupation="Mama Mboga",
        income_amount=43300,
        income_frequency="weekly",
    ).json["user"]
    assert user["occupation"] == "Mama Mboga"
    assert user["income_amount"] == 43300
    assert user["income_frequency"] == "weekly"


def test_register_rejects_zero_income(client):
    res = register(client, income_amount=0)
    assert res.status_code == 400
    assert "income_amount" in res.json["details"]


def test_register_rejects_bad_frequency(client):
    assert register(client, income_frequency="yearly").status_code == 400


def test_register_rejects_unknown_field(client):
    # The contract says user_id from the body is rejected with 400
    assert register(client, user_id=99).status_code == 400


# --- Login ----------------------------------------------------------------
def test_login_success(client):
    register(client)
    res = login(client)
    assert res.status_code == 200
    assert res.json["access_token"]
    assert res.json["user"]["email"] == EMAIL


def test_login_wrong_password(client):
    register(client)
    res = login(client, password="wrongpass")
    assert res.status_code == 401
    assert res.json["error"] == "Invalid email or password."


def test_login_very_long_password_is_401_not_500(client):
    register(client)
    assert login(client, password="a" * 100).status_code == 401


def test_login_unknown_email(client):
    assert login(client, email="nobody@example.com").status_code == 401


# --- Profile: GET and PUT /api/auth/me ------------------------------------
def test_me_requires_token(client):
    assert client.get("/api/auth/me").status_code == 401


def test_me_rejects_bad_token(client):
    res = client.get("/api/auth/me", headers=auth_header("not.a.token"))
    # Flask-JWT-Extended answers 422 for a malformed token (contract: 401 or 422)
    assert res.status_code in (401, 422)


def test_me_returns_user_object(client):
    token = register(client).json["access_token"]
    res = client.get("/api/auth/me", headers=auth_header(token))
    assert res.status_code == 200
    assert set(res.json.keys()) == USER_KEYS
    assert res.json["email"] == EMAIL


def test_update_me_requires_token(client):
    assert client.put("/api/auth/me", json={"occupation": "x"}).status_code == 401


def test_update_me_changes_only_sent_fields(client):
    token = register(client, occupation="Teacher").json["access_token"]
    res = client.put(
        "/api/auth/me",
        json={
            "occupation": "Boda Boda Rider",
            "income_amount": 25000,
            "income_frequency": "weekly",
        },
        headers=auth_header(token),
    )
    assert res.status_code == 200
    assert res.json["occupation"] == "Boda Boda Rider"
    assert res.json["income_amount"] == 25000
    assert res.json["income_frequency"] == "weekly"
    assert res.json["name"] == "Jeff"  # not sent, so unchanged

    again = client.get("/api/auth/me", headers=auth_header(token)).json
    assert again["occupation"] == "Boda Boda Rider"


def test_update_me_rejects_zero_income(client):
    token = register(client).json["access_token"]
    res = client.put(
        "/api/auth/me", json={"income_amount": 0}, headers=auth_header(token)
    )
    assert res.status_code == 400
    assert "income_amount" in res.json["details"]


def test_update_me_rejects_email_change(client):
    token = register(client).json["access_token"]
    res = client.put(
        "/api/auth/me", json={"email": "new@example.com"}, headers=auth_header(token)
    )
    assert res.status_code == 400


def test_update_me_rejects_empty_body(client):
    token = register(client).json["access_token"]
    res = client.put("/api/auth/me", json={}, headers=auth_header(token))
    assert res.status_code == 400


# --- Dashboard (API_CONTRACT.md, section 7) -------------------------------
def test_dashboard_requires_token(client):
    assert client.get("/api/dashboard").status_code == 401


def test_dashboard_empty_user_matches_contract_keys(client):
    token = register(client).json["access_token"]
    res = client.get("/api/dashboard", headers=auth_header(token))
    assert res.status_code == 200
    assert res.json == {
        "total_income": 0,
        "total_expenses": 0,
        "total_debt": 0,
        "total_savings": 0,
        "expenses_by_category": [],
    }


def test_dashboard_totals(client):
    res = register(client)
    token, user_id = res.json["access_token"], res.json["user"]["id"]

    add_transaction(user_id, "income", 50000, "Salary")
    add_transaction(user_id, "expense", 1500, "Food")
    add_transaction(user_id, "expense", 800, "Food")
    add_transaction(user_id, "expense", 3000, "Rent")
    db.session.add(
        Debt(
            user_id=user_id,
            title="Fuliza",
            creditor="Safaricom",
            amount=5000,
            amount_paid=1000,
        )
    )
    db.session.add(make_savings_goal(user_id, "Emergency", target=2000, saved=500))
    db.session.commit()

    body = client.get("/api/dashboard", headers=auth_header(token)).json
    assert body["total_income"] == 50000
    assert body["total_expenses"] == 5300
    assert body["total_debt"] == 4000  # 5000 - 1000
    assert body["total_savings"] == 500
    # biggest category first, like the contract example
    assert body["expenses_by_category"] == [
        {"category": "Rent", "total": 3000},
        {"category": "Food", "total": 2300},
    ]


def test_dashboard_only_counts_own_data(client):
    first = register(client)
    second = register(client, email="other@example.com", name="Other")

    add_transaction(second.json["user"]["id"], "expense", 9999, "Food")
    db.session.commit()

    body = client.get(
        "/api/dashboard", headers=auth_header(first.json["access_token"])
    ).json
    assert body["total_expenses"] == 0
    assert body["expenses_by_category"] == []