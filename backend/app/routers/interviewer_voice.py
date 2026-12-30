from fastapi import APIRouter, Depends, HTTPException, Response, UploadFile, File
from pydantic import BaseModel, Field

from ..models import User
from ..services.interviewer_voice import synthesize_question
from ..services.interview_transcription import transcribe_answer
from .auth import get_current_user

router = APIRouter(prefix="/api/interview", tags=["Interview Arena"])


class VoiceRequest(BaseModel):
    text: str = Field(min_length=1, max_length=1800)


@router.post("/voice")
def interview_voice(data: VoiceRequest, current_user: User = Depends(get_current_user)):
    try:
        audio = synthesize_question(data.text)
    except (ImportError, FileNotFoundError):
        raise HTTPException(status_code=503, detail="Local voice model is unavailable.")
    return Response(content=audio, media_type="audio/wav", headers={"Cache-Control": "no-store"})


@router.post("/transcribe")
def transcribe(audio: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    data = audio.file.read(12 * 1024 * 1024 + 1)
    if not data or len(data) > 12 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Recording is empty or too large.")
    try:
        return {"text": transcribe_answer(data)}
    except Exception:
        raise HTTPException(status_code=503, detail="Local transcription is unavailable. Please try again.")
