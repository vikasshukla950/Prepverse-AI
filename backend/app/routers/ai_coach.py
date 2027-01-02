import json
from datetime import datetime
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User, Profile, CoachConversation, CoachTurn, MockInterview
from ..schemas import CoachQueryRequest
from ..services.coach_models import configured_models, ask_model, CoachModelError
from .auth import get_current_user

router = APIRouter(prefix="/api/coach", tags=["AI Coach"])


def owned_conversation(db, user_id, conversation_id):
    conversation = db.query(CoachConversation).filter_by(id=conversation_id, user_id=user_id).first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation


@router.get("/providers")
def providers(current_user: User = Depends(get_current_user)):
    models = configured_models()
    return {"providers": [{"id": name, "model": data["model"]} for name, data in models.items()],
            "default": next(iter(models), None)}


@router.get("/conversations")
def conversations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(CoachConversation).filter_by(user_id=current_user.id).order_by(
        CoachConversation.updated_at.desc()).limit(20).all()
    return [{"id": row.id, "title": row.title, "updated_at": row.updated_at.isoformat()} for row in rows]


@router.get("/conversations/{conversation_id}")
def conversation_detail(conversation_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    owned_conversation(db, current_user.id, conversation_id)
    rows = db.query(CoachTurn).filter_by(conversation_id=conversation_id).order_by(CoachTurn.id.desc()).limit(50).all()
    return {"id": conversation_id, "messages": [
        {"sender": "user" if row.role == "user" else "coach", "text": row.content,
         "provider": row.provider, "model": row.model} for row in reversed(rows)]}


@router.post("/query")
def ask_coach(data: CoachQueryRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    message = data.message.strip()
    if not message:
        raise HTTPException(status_code=422, detail="Enter a question")
    conversation = owned_conversation(db, current_user.id, data.conversation_id) if data.conversation_id else None
    history = []
    if conversation:
        rows = db.query(CoachTurn).filter_by(conversation_id=conversation.id).order_by(CoachTurn.id.desc()).limit(12).all()
        history = [{"role": row.role, "content": row.content} for row in reversed(rows)]
    profile = db.query(Profile).filter_by(user_id=current_user.id).first()
    context = {key: getattr(profile, key, None) for key in (
        "target_role", "target_company", "overall_readiness", "technical_score", "coding_score",
        "comm_score", "ats_score", "resume_score", "interview_score")}
    recent = db.query(MockInterview).filter_by(user_id=current_user.id).order_by(MockInterview.created_at.desc()).limit(3).all()
    context["recent_interviews"] = [{"company": r.company, "role": r.role, "status": r.status} for r in recent]
    if not configured_models():
        raise HTTPException(status_code=503, detail="No AI provider is configured. Add a provider API key to the backend environment.")
    if data.provider != "auto" and data.provider not in configured_models():
        raise HTTPException(status_code=503, detail="The selected AI provider is not configured.")
    try:
        reply, provider, model = ask_model(data.provider, [*history, {"role": "user", "content": message}], json.dumps(context))
    except CoachModelError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from None
    if not conversation:
        conversation = CoachConversation(id=uuid4().hex, user_id=current_user.id, title=message[:120])
        db.add(conversation)
    conversation.updated_at = datetime.utcnow()
    db.flush()
    db.add_all([
        CoachTurn(conversation_id=conversation.id, role="user", content=message),
        CoachTurn(conversation_id=conversation.id, role="assistant", content=reply, provider=provider, model=model),
    ])
    db.commit()
    return {"reply": reply, "provider": provider, "model": model, "conversation_id": conversation.id}
