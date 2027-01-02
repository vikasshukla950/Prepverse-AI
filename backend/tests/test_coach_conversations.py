from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.models import User, Profile
from app.routers import ai_coach
from app.routers.auth import get_current_user


def test_conversation_persistence_and_ownership(monkeypatch):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    sessions = sessionmaker(bind=engine)
    with sessions() as db:
        db.add_all([User(id=1, email="one@example.com", full_name="One", hashed_password="test"),
                    User(id=2, email="two@example.com", full_name="Two", hashed_password="test")])
        db.add(Profile(user_id=1, target_role="Developer"))
        db.commit()

    def get_test_db():
        with sessions() as db:
            yield db

    app = FastAPI()
    app.include_router(ai_coach.router)
    app.dependency_overrides[get_db] = get_test_db
    app.dependency_overrides[get_current_user] = lambda: User(id=1)
    monkeypatch.setattr(ai_coach, "configured_models", lambda: {"openai": {"model": "test"}})
    calls = []
    def fake_model(provider, messages, context):
        calls.append(messages)
        return "A useful plan", "openai", "test"
    monkeypatch.setattr(ai_coach, "ask_model", fake_model)
    with TestClient(app) as client:
        first = client.post("/api/coach/query", json={"message": "Plan my week"})
        assert first.status_code == 200
        cid = first.json()["conversation_id"]
        second = client.post("/api/coach/query", json={"message": "Make it shorter", "conversation_id": cid})
        assert second.status_code == 200
        assert len(calls[-1]) == 3
        assert len(client.get(f"/api/coach/conversations/{cid}").json()["messages"]) == 4
        app.dependency_overrides[get_current_user] = lambda: User(id=2)
        assert client.get(f"/api/coach/conversations/{cid}").status_code == 404
        assert client.post("/api/coach/query", json={"message": "Continue", "conversation_id": cid}).status_code == 404
    engine.dispose()
