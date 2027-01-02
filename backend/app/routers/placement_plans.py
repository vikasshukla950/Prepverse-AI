"""Deterministic placement practice schedules. Saved plans retain their parameters."""
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import PlacementPlan, User
from .auth import get_current_user
import json

router = APIRouter(prefix="/api/placement-plans", tags=["Placement plans"])
Track = Literal["software", "web", "data", "general"]

# Each phase progresses from foundations through practice to interview readiness.
CURRICULUM = {
    "software": [
        ["Arrays and strings", "Hash maps", "Two pointers", "Stacks and queues", "SQL joins", "Complexity analysis", "OOP fundamentals"],
        ["Linked lists", "Binary search", "Trees", "Graphs", "Sliding windows", "Recursion", "Database normalization"],
        ["Dynamic programming", "Graph traversal", "Greedy algorithms", "Operating systems", "Networking basics", "API design", "System design basics"],
        ["Timed coding practice", "Technical explanations", "Mock interview", "Weak-topic review", "SQL practice", "Resume review", "Final mock interview"]
    ],
    "web": [
        ["Semantic HTML", "CSS layouts", "JavaScript variables", "Functions and arrays", "DOM events", "HTTP basics", "Git workflow"],
        ["JavaScript promises", "React components", "React state", "Forms and validation", "REST APIs", "SQL queries", "Responsive design"],
        ["Build a React feature", "Backend routing", "Database design", "Testing components", "Accessibility", "Performance basics", "Deploy a web app"],
        ["Timed JavaScript practice", "Frontend mock interview", "Backend explanations", "Portfolio review", "API debugging practice", "Project walkthrough", "Final mock interview"]
    ],
    "data": [
        ["Python basics", "Pandas data frames", "SQL filtering", "SQL joins", "Descriptive statistics", "Data cleaning", "Data visualization"],
        ["SQL aggregation", "Window functions", "Missing values", "Probability basics", "Feature preparation", "Exploratory analysis", "Python functions"],
        ["Experiment design", "Model evaluation", "Regression basics", "Classification basics", "Data pipelines", "Visualization storytelling", "Portfolio notebook"],
        ["Timed SQL practice", "Data case study", "Statistics review", "Project walkthrough", "Python practice", "Mock interview", "Final mock interview"]
    ],
    "general": [
        ["Role requirements", "Quantitative aptitude", "Logical reasoning", "Communication basics", "Resume review", "Core role concepts", "Professional introduction"],
        ["Role-specific fundamentals", "Analytical reasoning", "Case study practice", "Teamwork examples", "Written communication", "Problem solving", "Industry research"],
        ["Applied case study", "Timed aptitude practice", "Project presentation", "Conflict resolution", "Role-specific questions", "Decision making", "Resume tailoring"],
        ["Mock interview", "Weak-topic review", "Timed practice", "Behavioral interview", "Case study review", "Application preparation", "Final mock interview"]
    ]
}
PHASES = ["Foundations", "Skill building", "Applied practice", "Interview readiness"]
PRACTICE = {
    "software": "Solve a problem using this topic. Test an edge case and explain the time complexity.",
    "web": "Build a small example using this topic. Test it in the browser and explain your choices.",
    "data": "Apply this topic to a small dataset. Check the result and explain what it means.",
    "general": "Work through a realistic example for your target role and explain your approach."
}
REVIEW = ["Write a short explanation and check it against your notes.",
          "Try a harder variation and review any mistakes.",
          "Apply the topic to a project or case study for your target role.",
          "Explain your approach aloud under a time limit and note gaps."]
BEHAVIOR = ["Introduce yourself", "Describe a difficult project", "Explain a team disagreement",
            "Describe a mistake and what you learned", "Explain how you prioritize work",
            "Describe a time you took initiative", "Practice a concise project walkthrough"]


class PlanInput(BaseModel):
    role: str = Field(min_length=2, max_length=100)
    track: Track
    total_days: int = Field(ge=7, le=180)
    minutes_per_day: int = Field(ge=15, le=240)
    start_date: date


class TaskUpdate(BaseModel):
    day: int = Field(ge=1, le=180)
    task: int = Field(ge=1, le=3)
    completed: bool


def schedule(plan):
    days = []
    for index in range(plan.total_days):
        phase = min(3, index * 4 // plan.total_days)
        phase_start = (phase * plan.total_days + 3) // 4
        topic = CURRICULUM[plan.track][phase][(index - phase_start) % 7]
        minutes = plan.minutes_per_day
        practice = max(5, minutes * 5 // 10)
        review = max(5, minutes * 3 // 10)
        tasks = [
            {"title": f"Practice {topic}", "description": PRACTICE[plan.track], "minutes": practice},
            {"title": f"Review {topic}", "description": REVIEW[phase], "minutes": review},
            {"title": BEHAVIOR[index % len(BEHAVIOR)], "description": f"Rehearse a 60–90 second answer for a {plan.role} interview. Use Situation, Task, Action and Result where relevant.", "minutes": minutes - practice - review}
        ]
        if (index + 1) % 7 == 0 or index == plan.total_days - 1:
            tasks[1] = {"title": "Weekly checkpoint" if index != plan.total_days - 1 else "Final checkpoint",
                        "description": "Retest a weak topic under time pressure and note what to improve.", "minutes": review}
        days.append({"day": index + 1, "phase": PHASES[phase], "tasks": tasks})
    return days


def serialize(plan):
    completed = set(json.loads(plan.completed_json))
    days = schedule(plan)
    for day in days:
        for i, task in enumerate(day["tasks"], 1):
            task["completed"] = f'{day["day"]}:{i}' in completed
    return {"id": plan.id, "role": plan.role, "track": plan.track, "total_days": plan.total_days,
            "minutes_per_day": plan.minutes_per_day, "start_date": plan.start_date,
            "completed_count": len(completed), "days": days}


def owned_plan(plan_id, user, db):
    plan = db.query(PlacementPlan).filter_by(id=plan_id, user_id=user.id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Placement plan not found")
    return plan


@router.get("/")
def current_plan(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    plan = db.query(PlacementPlan).filter_by(user_id=user.id).order_by(PlacementPlan.id.desc()).first()
    return serialize(plan) if plan else None


@router.post("/")
def create_plan(data: PlanInput, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if len(data.role.strip()) < 2:
        raise HTTPException(status_code=422, detail="Enter a target role")
    plan = PlacementPlan(user_id=user.id, role=data.role.strip(), track=data.track,
                         total_days=data.total_days, minutes_per_day=data.minutes_per_day,
                         start_date=data.start_date.isoformat())
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return serialize(plan)


@router.patch("/{plan_id}/task")
def update_task(plan_id: int, data: TaskUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    plan = owned_plan(plan_id, user, db)
    if data.day > plan.total_days:
        raise HTTPException(status_code=422, detail="Day is outside this plan")
    completed = set(json.loads(plan.completed_json))
    key = f"{data.day}:{data.task}"
    if data.completed:
        completed.add(key)
    else:
        completed.discard(key)
    plan.completed_json = json.dumps(sorted(completed))
    db.commit()
    return serialize(plan)
