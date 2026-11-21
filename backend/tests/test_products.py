def test_create_product_success(client, auth_headers_one):
    payload = {
        "name": "Rice",
        "unit": "2kg",
        "category": "Food",
        "price": 210,
        "previous_price": 225,
        "store": "Naivas",
        "town": "Nairobi",
        "is_essential": True,
    }
    res = client.post("/api/products", json=payload, headers=auth_headers_one)
    assert res.status_code == 201
    data = res.get_json()
    assert data["name"] == "Rice"
    assert data["price"] == 210
    assert data["is_essential"] is True
    assert data["reported_by"] == "Edger Gesora"


def test_create_product_rejects_client_user_id(client, auth_headers_one):
    payload = {
        "user_id": 999,
        "name": "Sugar",
        "category": "Food",
        "price": 300,
        "store": "Quickmart",
    }
    res = client.post("/api/products", json=payload, headers=auth_headers_one)
    assert res.status_code == 400
    assert "user_id" in res.get_json()["details"]


def test_create_product_validation_error(client, auth_headers_one):
    payload = {
        "name": "Cooking Oil",
        "category": "InvalidCategory",
        "price": -50,
        "store": "Naivas",
    }
    res = client.post("/api/products", json=payload, headers=auth_headers_one)
    assert res.status_code == 400
    body = res.get_json()
    assert body["error"] == "Validation failed."
    assert "category" in body["details"]
    assert "price" in body["details"]


def test_list_and_filter_products_crowd_sourced(client, auth_headers_one, auth_headers_two):
    client.post(
        "/api/products",
        json={"name": "Maize Flour", "category": "Food", "price": 165, "store": "Naivas", "town": "Nairobi", "is_essential": True},
        headers=auth_headers_one,
    )
    client.post(
        "/api/products",
        json={"name": "Detergent", "category": "Household", "price": 250, "store": "Quickmart", "town": "Mombasa", "is_essential": False},
        headers=auth_headers_two,
    )

    # User 1 sees all crowd-sourced products
    res_all = client.get("/api/products", headers=auth_headers_one)
    assert res_all.status_code == 200
    body = res_all.get_json()
    assert body["total"] == 2
    assert len(body["items"]) == 2

    # Filter by town (case-insensitive) and essential=true
    res_filtered = client.get("/api/products?town=nairobi&essential=true&q=maize", headers=auth_headers_two)
    assert res_filtered.status_code == 200
    filtered_body = res_filtered.get_json()
    assert filtered_body["total"] == 1
    assert filtered_body["items"][0]["name"] == "Maize Flour"


def test_owner_can_update_and_delete_product(client, auth_headers_one):
    create_res = client.post(
        "/api/products",
        json={"name": "Rice", "category": "Food", "price": 210, "store": "Naivas"},
        headers=auth_headers_one,
    )
    product_id = create_res.get_json()["id"]

    put_res = client.put(
        f"/api/products/{product_id}",
        json={"price": 199.5},
        headers=auth_headers_one,
    )
    assert put_res.status_code == 200
    assert put_res.get_json()["price"] == 199.5

    del_res = client.delete(f"/api/products/{product_id}", headers=auth_headers_one)
    assert del_res.status_code == 204
    assert del_res.data == b""