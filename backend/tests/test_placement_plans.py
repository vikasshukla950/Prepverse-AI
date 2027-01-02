from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.models import User
from app.routers import placement_plans
from app.routers.auth import get_current_user


def test_plan_creation_progress_and_ownership():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    sessions = sessionmaker(bind=engine)
    def db_dependency():
        with sessions() as db:
            yield db
    app = FastAPI()
    app.include_router(placement_plans.router)
    app.dependency_overrides[get_db] = db_dependency
    app.dependency_overrides[get_current_user] = lambda: User(id=1)
    with TestClient(app) as client:
        assert client.get("/api/placement-plans/").json() is None
        payload = {"role": "Web Developer", "track": "web", "total_days": 60,
                   "minutes_per_day": 60, "start_date": "2026-01-01"}
        response = client.post("/api/placement-plans/", json=payload)
        assert response.status_code == 200
        plan = response.json()
        assert len(plan["days"]) == 60
        assert plan["days"][0]["tasks"][0]["title"] == "Practice Semantic HTML"
        assert all(sum(t["minutes"] for t in d["tasks"]) == 60 for d in plan["days"])
        path = f'/api/placement-plans/{plan["id"]}/task'
        update = {"day": 1, "task": 1, "completed": True}
        assert client.patch(path, json=update).json()["completed_count"] == 1
        assert client.patch(path, json=update).json()["completed_count"] == 1
        assert client.get("/api/placement-plans/").json()["days"][0]["tasks"][0]["completed"]
        assert client.patch(path, json={**update, "day": 61}).status_code == 422
        assert client.post("/api/placement-plans/", json={**payload, "total_days": 2}).status_code == 422
        app.dependency_overrides[get_current_user] = lambda: User(id=2)
        assert client.get("/api/placement-plans/").json() is None
        assert client.patch(path, json=update).status_code == 404
    engine.dispose()
