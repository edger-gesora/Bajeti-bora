
from unittest.mock import patch


def test_health_check_returns_healthy(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.get_json() == {
        "status": "ok",
        "message": "Bajeti Bora API is healthy",
    }


def test_readiness_check_returns_database_connected(client):
    response = client.get("/api/ready")

    assert response.status_code == 200
    assert response.get_json() == {
        "status": "ok",
        "database": "connected",
    }


def test_readiness_check_returns_503_when_database_fails(client):
    with patch(
        "app.routes.health.db.session.execute",
        side_effect=Exception("Database connection failed"),
    ):
        response = client.get("/api/ready")

    assert response.status_code == 503

    data = response.get_json()
    assert data["status"] == "error"
    assert data["database"] == "disconnected"
    assert "Database connection failed" in data["details"]
