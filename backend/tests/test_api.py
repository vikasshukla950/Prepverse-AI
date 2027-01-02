import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import engine, Base
from app.seed import seed_database

@pytest.fixture(scope="module", autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    seed_database()

def test_root_endpoint():
    with TestClient(app) as client:
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["app"] == "PrepVerse AI Backend API"
        assert data["status"] == "online"

def test_auth_login():
    with TestClient(app) as client:
        response = client.post("/api/auth/login", json={
            "email": "student@prepverse.ai",
            "password": "password123"
        })
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["role"] == "student"

def test_questions_endpoint():
    with TestClient(app) as client:
        login_res = client.post("/api/auth/login", json={"email": "student@prepverse.ai", "password": "password123"})
        token = login_res.json()["access_token"]
        
        response = client.get("/api/questions/", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200
        questions = response.json()
        assert isinstance(questions, list)
        assert len(questions) > 0

def test_coding_problems_endpoint():
    with TestClient(app) as client:
        response = client.get("/api/coding/problems")
        assert response.status_code == 200
        problems = response.json()
        assert isinstance(problems, list)
        assert len(problems) > 0

def test_mentors_endpoint():
    with TestClient(app) as client:
        response = client.get("/api/mentors/")
        assert response.status_code == 200
        mentors = response.json()
        assert isinstance(mentors, list)
        assert len(mentors) > 0
        assert all(mentor["hourly_rate"] == 0 for mentor in mentors)

def test_mentor_booking_is_free():
    from app.database import SessionLocal
    from app.models import MentorBooking

    with TestClient(app) as client:
        login = client.post("/api/auth/login", json={"email": "student@prepverse.ai", "password": "password123"})
        token = login.json()["access_token"]
        mentor = client.get("/api/mentors/").json()[0]
        response = client.post("/api/mentors/book", headers={"Authorization": f"Bearer {token}"}, json={
            "mentor_id": mentor["id"], "session_date": "2099-01-01", "session_time": "10:00 AM",
            "session_type": "1-on-1 Mock Interview"
        })
        assert response.status_code == 200
        with SessionLocal() as db:
            booking = db.get(MentorBooking, response.json()["booking_id"])
            assert booking.payment_status == "Free"
        sessions = client.get("/api/mentors/my-sessions", headers={"Authorization": f"Bearer {token}"})
        assert sessions.status_code == 200
        assert any(item["id"] == response.json()["booking_id"] for item in sessions.json())
