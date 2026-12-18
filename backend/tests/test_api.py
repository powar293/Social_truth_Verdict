from fastapi.testclient import TestClient
from app.main import app
from app.core.security import validate_youtube_url

client = TestClient(app)


def test_health_endpoint():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert "model" in data


def test_validate_youtube_url_accepts_shorts():
    canonical = validate_youtube_url("https://www.youtube.com/shorts/abc123XYZ", "abc123XYZ")
    assert canonical == "https://www.youtube.com/shorts/abc123XYZ"


def test_analyze_rejects_non_youtube_url():
    resp = client.post(
        "/api/analyze",
        json={
            "video_id": "abc123XYZ",
            "url": "https://evil.example.com/shorts/abc123XYZ",
            "title": "Test Short",
        },
    )
    assert resp.status_code == 400
    assert "YouTube" in resp.json()["detail"]
