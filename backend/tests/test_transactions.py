
import pytest


def get_data(response):
    """Support responses wrapped in a data object or returned directly."""
    body = response.get_json()
    return body.get("data", body) if isinstance(body, dict) else body


def test_create_transaction_success(client, auth_headers_one):
    response = client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json={
            "type": "expense",
            "amount": 1500.50,
            "category": "Food",
            "description": "Lunch",
            "date": "2026-11-20",
        },
    )

    assert response.status_code == 201

    transaction = get_data(response)
    assert transaction["type"] == "expense"
    assert transaction["amount"] == 1500.50
    assert transaction["category"] == "Food"
    assert transaction["description"] == "Lunch"
    assert transaction["date"] == "2026-11-20"
    assert "id" in transaction


def test_create_transaction_requires_authentication(client):
    response = client.post(
        "/api/transactions",
        json={
            "type": "expense",
            "amount": 500,
            "category": "Food",
        },
    )

    assert response.status_code == 401


def test_create_transaction_rejects_missing_data(client, auth_headers_one):
    response = client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json={},
    )

    assert response.status_code == 400


@pytest.mark.parametrize(
    "payload",
    [
        {
            "type": "invalid",
            "amount": 500,
            "category": "Food",
        },
        {
            "type": "expense",
            "amount": 0,
            "category": "Food",
        },
        {
            "type": "expense",
            "amount": 500,
            "category": "",
        },
        {
            "type": "expense",
            "category": "Food",
        },
    ],
)
def test_create_transaction_validation_error(
    client, auth_headers_one, payload
):
    response = client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json=payload,
    )

    assert response.status_code == 400


def test_get_transactions_returns_only_current_users_transactions(
    client, auth_headers_one, auth_headers_two
):
    client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json={
            "type": "expense",
            "amount": 100,
            "category": "Food",
        },
    )

    client.post(
        "/api/transactions",
        headers=auth_headers_two,
        json={
            "type": "income",
            "amount": 1000,
            "category": "Salary",
        },
    )

    response = client.get(
        "/api/transactions",
        headers=auth_headers_one,
    )

    assert response.status_code == 200

    body = response.get_json()
    transactions = body.get("items", body.get("data", []))

    if isinstance(transactions, dict):
        transactions = transactions.get("items", [])

    assert len(transactions) == 1
    assert transactions[0]["category"] == "Food"


def test_get_transaction_success(client, auth_headers_one):
    create_response = client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json={
            "type": "income",
            "amount": 5000,
            "category": "Salary",
        },
    )

    transaction = get_data(create_response)
    transaction_id = transaction["id"]

    response = client.get(
        f"/api/transactions/{transaction_id}",
        headers=auth_headers_one,
    )

    assert response.status_code == 200
    assert get_data(response)["id"] == transaction_id


def test_user_cannot_access_another_users_transaction(
    client, auth_headers_one, auth_headers_two
):
    create_response = client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json={
            "type": "expense",
            "amount": 200,
            "category": "Transport",
        },
    )

    transaction_id = get_data(create_response)["id"]

    response = client.get(
        f"/api/transactions/{transaction_id}",
        headers=auth_headers_two,
    )

    assert response.status_code == 404


def test_update_transaction_success(client, auth_headers_one):
    create_response = client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json={
            "type": "expense",
            "amount": 200,
            "category": "Food",
        },
    )

    transaction_id = get_data(create_response)["id"]

    response = client.put(
        f"/api/transactions/{transaction_id}",
        headers=auth_headers_one,
        json={
            "amount": 350,
            "category": "Shopping",
        },
    )

    assert response.status_code == 200

    updated = get_data(response)
    assert updated["amount"] == 350
    assert updated["category"] == "Shopping"
    assert updated["type"] == "expense"


def test_update_transaction_rejects_invalid_data(
    client, auth_headers_one
):
    create_response = client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json={
            "type": "expense",
            "amount": 200,
            "category": "Food",
        },
    )

    transaction_id = get_data(create_response)["id"]

    response = client.put(
        f"/api/transactions/{transaction_id}",
        headers=auth_headers_one,
        json={"amount": -10},
    )

    assert response.status_code == 400


def test_delete_transaction_success(client, auth_headers_one):
    create_response = client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json={
            "type": "expense",
            "amount": 200,
            "category": "Food",
        },
    )

    transaction_id = get_data(create_response)["id"]

    response = client.delete(
        f"/api/transactions/{transaction_id}",
        headers=auth_headers_one,
    )

    assert response.status_code == 204

    get_response = client.get(
        f"/api/transactions/{transaction_id}",
        headers=auth_headers_one,
    )

    assert get_response.status_code == 404


def test_user_cannot_delete_another_users_transaction(
    client, auth_headers_one, auth_headers_two
):
    create_response = client.post(
        "/api/transactions",
        headers=auth_headers_one,
        json={
            "type": "expense",
            "amount": 200,
            "category": "Food",
        },
    )

    transaction_id = get_data(create_response)["id"]

    response = client.delete(
        f"/api/transactions/{transaction_id}",
        headers=auth_headers_two,
    )

    assert response.status_code == 404
