import json
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database import get_db
from ..models import User, Profile, MockInterview, InterviewTranscript
from ..schemas import InterviewSetupRequest, InterviewAnswerRequest
from ..services.ai_service import ai_service
from ..services.speech_service import speech_service
from ..services.vision_service import vision_service
from ..services.interview_questions import question_for, evaluate_answer
from .auth import get_current_user

router = APIRouter(prefix="/api/interview", tags=["Interview Arena"])

class DurationUpdate(BaseModel):
    minutes: int

@router.post("/{interview_id}/duration")
def update_duration(interview_id: int, data: DurationUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if data.minutes not in (15, 30, 60):
        raise HTTPException(status_code=400, detail="Choose 15, 30 or 60 minutes.")
    interview = db.query(MockInterview).filter(MockInterview.id == interview_id, MockInterview.user_id == current_user.id).first()
    if not interview or interview.status != "In Progress":
        raise HTTPException(status_code=404, detail="Active interview not found")
    interview.duration_minutes = data.minutes
    db.commit()
    return {"duration_minutes": data.minutes}

ROUND_DEFINITIONS = [
    {
        "round": 1,
        "title": "Candidate Introduction & Background",
        "focus": "Communication clarity, personal introduction, and tech stack overview"
    },
    {
        "round": 2,
        "title": "System Architecture & Technical Depth",
        "focus": "Component boundaries, data flow, API design, and trade-offs"
    },
    {
        "round": 3,
        "title": "Scalability, Concurrency & Edge Cases",
        "focus": "10x traffic spikes, database replication, caching, and fault tolerance"
    },
    {
        "round": 4,
        "title": "Behavioral Leadership & Conflict Resolution (STAR)",
        "focus": "Technical disagreements, deadline pressure, and engineering ownership"
    },
    {
        "round": 5,
        "title": "Technical Retrospective & Candidate Questions",
        "focus": "System redesign reflections, self-critique, and candidate inquiry"
    }
]

@router.post("/setup")
def setup_interview(data: InterviewSetupRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    company = data.company or "Google"
    role = data.role or "Software Development Engineer (SDE)"
    topic_focus = getattr(data, "topic_focus", None) or "System Design & Distributed Systems"
    
    interview = MockInterview(
        user_id=current_user.id,
        company=company,
        role=role,
        difficulty=data.difficulty or "Medium",
        interview_type=data.interview_type or "Technical",
        topic_focus=topic_focus,
        duration_minutes=getattr(data, "duration_minutes", 30) or 30,
        language=getattr(data, "language", "English (US)") or "English (US)",
        status="In Progress"
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)
    
    # First AI Interviewer Question - Classic warm-up starting with "Tell me about yourself"
    first_q = (
        f"Hello and welcome! I am your AI Interviewer today for the {role} role at {company}. "
        f"To get started, please tell me something about yourself, your technical background, and a key software project you are proud of."
    )
    
    first_q = question_for(company, 0)[0]
    transcript = InterviewTranscript(
        interview_id=interview.id,
        speaker="AI Interviewer",
        text=first_q
    )
    db.add(transcript)
    db.commit()
    
    return {
        "interview_id": interview.id,
        "company": company,
        "role": role,
        "difficulty": interview.difficulty,
        "topic_focus": topic_focus,
        "current_round": 1,
        "total_rounds": 5,
        "round_title": ROUND_DEFINITIONS[0]["title"],
        "first_question": first_q
    }

@router.post("/answer")
def submit_interview_answer(data: InterviewAnswerRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    interview = db.query(MockInterview).filter(
        MockInterview.id == data.interview_id, MockInterview.user_id == current_user.id
    ).first()
    if not interview or interview.status != "In Progress":
        raise HTTPException(status_code=404, detail="Active interview not found")
    turns = db.query(InterviewTranscript).filter(
        InterviewTranscript.interview_id == interview.id, InterviewTranscript.speaker == "Student"
    ).count()
    if turns >= 5:
        raise HTTPException(status_code=400, detail="All questions have been answered")
    speech = speech_service.analyze_speech(data.answer_text, duration_seconds=data.audio_duration_seconds or 30)
    if data.audio_metrics:
        speech.update(data.audio_metrics)
    rubric = evaluate_answer(interview.company, turns, data.answer_text)
    if data.answer_text == "[No answer provided]":
        rubric["score"] = 0
    db.add(InterviewTranscript(interview_id=interview.id, speaker="Student", text=data.answer_text,
                               metrics_json=json.dumps({"speech": speech, "rubric": rubric})))
    count = turns + 1
    if count < 5:
        next_question = question_for(interview.company, count)[0]
        lead = "Thanks for explaining. " if rubric["score"] else "Let's try another question. "
        next_question = lead + next_question
    else:
        next_question = "Thank you for practicing with me. You can now generate your feedback report."
    db.add(InterviewTranscript(interview_id=interview.id, speaker="AI Interviewer", text=next_question))
    db.commit()
    return {"evaluation": rubric, "speech_metrics": speech, "next_question": next_question,
            "current_round": min(count + 1, 5), "total_rounds": 5,
            "round_title": ROUND_DEFINITIONS[min(count, 4)]["title"], "is_final_round": count >= 5}

@router.post("/{interview_id}/end")
def end_interview(interview_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    interview = db.query(MockInterview).filter(MockInterview.id == interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found")
        
    raw_transcripts = db.query(InterviewTranscript).filter(
        InterviewTranscript.interview_id == interview.id
    ).order_by(InterviewTranscript.id.asc()).all()
    
    parsed_transcripts = []
    for t in raw_transcripts:
        parsed_transcripts.append({
            "speaker": t.speaker,
            "text": t.text,
            "metrics": json.loads(t.metrics_json) if t.metrics_json else None
        })

    # Generate comprehensive, evidence-based performance report
    report = ai_service.generate_comprehensive_interview_report(
        interview=interview,
        transcripts=parsed_transcripts,
        code_snippet=getattr(interview, "code_editor_content", None)
    )
    rubrics = [(t.get("metrics") or {}).get("rubric") for t in parsed_transcripts if t["speaker"] == "Student"]
    rubrics = [r for r in rubrics if r]
    if rubrics:
        scores = [r["score"] for r in rubrics]
        score = round(sum(scores) / len(scores))
        report.update({
            "overall_score": score, "tech_score": score,
            "first_score": scores[0], "latest_score": scores[-1],
            "improvement_points": scores[-1] - scores[0],
            "scoring_method": "Concept coverage heuristic",
            "turn_scores": scores,
            "strengths": [f"Covered {r['covered']} of {r['total']} concepts in a response." for r in rubrics if r["score"] == 100] or ["Completed practice responses."],
            "weaknesses": list(dict.fromkeys("Review " + term for r in rubrics for term in r["missing"])),
            "recommendations": list(dict.fromkeys("Practice explaining " + term + " with an example." for r in rubrics for term in r["missing"]))
        })

    interview.status = "Completed"
    interview.overall_score = report.get("overall_score", 78)
    interview.tech_score = report.get("tech_score", 76)
    interview.comm_score = report.get("comm_score", 80)
    interview.visual_score = report.get("visual_score", 85)
    
    feedback = {
        "overall_summary": f"Structured interview completion across {report.get('turn_count', 0)} rounds with average {report.get('average_wpm', 134)} WPM cadence.",
        "strengths": report.get("strengths", []),
        "weaknesses": report.get("weaknesses", []),
        "recommendations": report.get("recommendations", [])
    }
    
    interview.feedback_json = json.dumps(feedback)
    interview.strengths_json = json.dumps(report.get("strengths", []))
    interview.weaknesses_json = json.dumps(report.get("weaknesses", []))
    interview.recommendations_json = json.dumps(report.get("recommendations", []))
    interview.detailed_report_json = json.dumps(report)
    
    # Update profile readiness scores
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if profile:
        profile.interview_score = interview.overall_score
        profile.comm_score = interview.comm_score
        profile.technical_score = max(profile.technical_score or 70, interview.tech_score)
        profile.overall_readiness = (
            (profile.resume_score or 75) + 
            (profile.ats_score or 75) + 
            (profile.technical_score or 75) + 
            (profile.coding_score or 75) + 
            (profile.comm_score or 75) + 
            (profile.interview_score or 75)
        ) // 6
        
    db.commit()
    return {
        "message": "Interview ended", 
        "overall_score": interview.overall_score, 
        "report_id": interview.id,
        "report": report
    }

@router.get("/report/{interview_id}")
def get_interview_report(interview_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    interview = db.query(MockInterview).filter(MockInterview.id == interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview report not found")
        
    transcripts = db.query(InterviewTranscript).filter(InterviewTranscript.interview_id == interview.id).order_by(InterviewTranscript.id.asc()).all()
    
    parsed_transcripts = []
    for t in transcripts:
        parsed_transcripts.append({
            "speaker": t.speaker,
            "text": t.text,
            "metrics": json.loads(t.metrics_json) if t.metrics_json else None
        })
        
    return {
        "id": interview.id,
        "company": interview.company,
        "role": interview.role,
        "interview_type": interview.interview_type,
        "difficulty": interview.difficulty,
        "topic_focus": getattr(interview, "topic_focus", "General Technical"),
        "overall_score": interview.overall_score,
        "tech_score": interview.tech_score,
        "comm_score": interview.comm_score,
        "visual_score": interview.visual_score,
        "strengths": json.loads(interview.strengths_json) if interview.strengths_json else [],
        "weaknesses": json.loads(interview.weaknesses_json) if interview.weaknesses_json else [],
        "recommendations": json.loads(interview.recommendations_json) if interview.recommendations_json else [],
        "detailed_report": json.loads(interview.detailed_report_json) if getattr(interview, "detailed_report_json", None) else None,
        "transcripts": parsed_transcripts
    }

@router.get("/history")
def get_interview_history(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    interviews = db.query(MockInterview).filter(MockInterview.user_id == current_user.id).order_by(MockInterview.created_at.desc()).all()
    out = []
    for i in interviews:
        out.append({
            "id": i.id,
            "company": i.company,
            "role": i.role,
            "interview_type": i.interview_type,
            "overall_score": i.overall_score,
            "status": i.status,
            "date": i.created_at.strftime("%b %d, %Y")
        })
    return out
