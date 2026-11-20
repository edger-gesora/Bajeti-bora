import pytest
from flask_jwt_extended import create_access_token

from app import create_app
from app.extensions import db
from app.models.user import User
from config import TestConfig


@pytest.fixture
def app():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


def make_user(email):
    user = User(name="Test User", email=email, password_hash="not-a-real-hash")
    db.session.add(user)
    db.session.commit()
    return user


def auth_headers(user):
    token = create_access_token(identity=str(user.id))
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def headers(app):
    return auth_headers(make_user("alice@example.com"))


@pytest.fixture
def other_headers(app):
    return auth_headers(make_user("bob@example.com"))


def create_goal(client, headers, **overrides):
    payload = {"title": "Emergency fund", "target_amount": 5000}
    payload.update(overrides)
    return client.post("/api/savings-goals", json=payload, headers=headers)


# ---------- create ----------

def test_create_goal(client, headers):
    res = create_goal(client, headers)
    assert res.status_code == 201
    body = res.get_json()
    assert body["title"] == "Emergency fund"
    assert body["target_amount"] == 5000
    assert body["saved_amount"] == 0
    assert body["progress_percent"] == 0
    assert body["goal_type"] == "general"
    assert body["frequency"] == "monthly"


def test_create_requires_login(client):
    res = client.post("/api/savings-goals", json={"title": "x", "target_amount": 10})
    assert res.status_code == 401


def test_create_empty_body(client, headers):
    res = client.post("/api/savings-goals", json={}, headers=headers)
    assert res.status_code == 400


def test_create_validation_errors(client, headers):
    res = create_goal(client, headers, title="   ", target_amount=0)
    assert res.status_code == 400
    details = res.get_json()["details"]
    assert "title" in details
    assert "target_amount" in details


def test_create_rejects_user_id_in_body(client, headers):
    res = create_goal(client, headers, user_id=999)
    assert res.status_code == 400


# ---------- list and get ----------

def test_list_only_returns_own_goals(client, headers, other_headers):
    create_goal(client, headers, title="Mine")
    create_goal(client, other_headers, title="Not mine")
    res = client.get("/api/savings-goals", headers=headers)
    assert res.status_code == 200
    body = res.get_json()
    assert body["total"] == 1
    assert [goal["title"] for goal in body["items"]] == ["Mine"]


def test_get_goal(client, headers):
    goal_id = create_goal(client, headers).get_json()["id"]
    res = client.get(f"/api/savings-goals/{goal_id}", headers=headers)
    assert res.status_code == 200
    assert res.get_json()["id"] == goal_id


def test_get_missing_goal_returns_404(client, headers):
    res = client.get("/api/savings-goals/9999", headers=headers)
    assert res.status_code == 404


def test_cannot_access_another_users_goal(client, headers, other_headers):
    goal_id = create_goal(client, headers).get_json()["id"]
    url = f"/api/savings-goals/{goal_id}"
    assert client.get(url, headers=other_headers).status_code == 404
    res = client.put(url, json={"title": "Hacked"}, headers=other_headers)
    assert res.status_code == 404
    assert client.delete(url, headers=other_headers).status_code == 404
    res = client.post(f"{url}/contribute", json={"amount": 10}, headers=other_headers)
    assert res.status_code == 404


# ---------- contribute and withdraw ----------

def test_contribute_adds_to_saved_amount(client, headers):
    goal_id = create_goal(client, headers).get_json()["id"]
    url = f"/api/savings-goals/{goal_id}/contribute"
    first = client.post(url, json={"amount": 2500}, headers=headers)
    assert first.status_code == 200
    assert first.get_json()["saved_amount"] == 2500
    second = client.post(url, json={"amount": 500}, headers=headers)
    assert second.get_json()["saved_amount"] == 3000


def test_contribute_rejects_zero_and_negative(client, headers):
    goal_id = create_goal(client, headers).get_json()["id"]
    url = f"/api/savings-goals/{goal_id}/contribute"
    assert client.post(url, json={"amount": 0}, headers=headers).status_code == 400
    assert client.post(url, json={"amount": -50}, headers=headers).status_code == 400


def test_withdraw_cannot_exceed_saved_amount(client, headers):
    goal_id = create_goal(client, headers).get_json()["id"]
    base = f"/api/savings-goals/{goal_id}"
    client.post(f"{base}/contribute", json={"amount": 100}, headers=headers)
    res = client.post(f"{base}/withdraw", json={"amount": 500}, headers=headers)
    assert res.status_code == 400