import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.base import get_db
from app.core.deps import get_current_user
from app.models.models import User, Questionnaire

router = APIRouter(prefix="/questionnaire", tags=["Questionnaire"])

LIFE_COACH_QUESTIONS = [
    {"id": "q1", "category": "Life Overview", "question": "How would you describe your current life situation in a few sentences?"},
    {"id": "q2", "category": "Life Overview", "question": "What are the 3 most important areas of your life right now? (career, relationships, health, finances, etc.)"},
    {"id": "q3", "category": "Challenges", "question": "What's your biggest challenge or obstacle right now?"},
    {"id": "q4", "category": "Challenges", "question": "How long have you been dealing with this challenge, and what have you tried so far?"},
    {"id": "q5", "category": "Goals", "question": "What does success look like for you in the next 6 months?"},
    {"id": "q6", "category": "Goals", "question": "What's one big goal you've been putting off, and why?"},
    {"id": "q7", "category": "Values", "question": "What are your top 3 core values that guide your decisions?"},
    {"id": "q8", "category": "Values", "question": "When do you feel most like yourself — most alive and authentic?"},
    {"id": "q9", "category": "Strengths", "question": "What are your greatest strengths? What do people consistently compliment you on?"},
    {"id": "q10", "category": "Strengths", "question": "What's a problem you solved recently that you're proud of?"},
    {"id": "q11", "category": "Mindset", "question": "How do you typically handle setbacks or failures?"},
    {"id": "q12", "category": "Mindset", "question": "On a scale of 1-10, how optimistic are you about your future? Why?"},
    {"id": "q13", "category": "Communication Style", "question": "How would your closest friends describe the way you communicate?"},
    {"id": "q14", "category": "Communication Style", "question": "Do you prefer direct, blunt advice or gentle, exploratory guidance?"},
    {"id": "q15", "category": "Communication Style", "question": "What words, phrases, or expressions do you use often that feel uniquely 'you'?"},
    {"id": "q16", "category": "Motivation", "question": "What gets you out of bed excited in the morning? What drains your energy?"},
    {"id": "q17", "category": "Motivation", "question": "Are you more motivated by avoiding pain or pursuing pleasure/gain?"},
    {"id": "q18", "category": "Relationships", "question": "How would you describe your relationship with yourself — your self-talk and inner critic?"},
    {"id": "q19", "category": "Relationships", "question": "What relationship in your life needs the most attention right now?"},
    {"id": "q20", "category": "Health & Wellbeing", "question": "How is your mental and physical health right now? Be honest."},
    {"id": "q21", "category": "Health & Wellbeing", "question": "What habits or routines support you most? What habits hold you back?"},
    {"id": "q22", "category": "Career", "question": "How aligned is your work with your passion and values (1-10)? What would make it a 10?"},
    {"id": "q23", "category": "Growth", "question": "What's one belief about yourself that you want to change?"},
    {"id": "q24", "category": "Growth", "question": "What does the best version of you look like one year from now?"},
    {"id": "q25", "category": "Coaching Preferences", "question": "What do you hope to gain from this coaching experience?"},
]


class QuestionnaireSubmit(BaseModel):
    responses: dict  # {question_id: answer}


@router.get("/questions")
async def get_questions():
    """Return all questionnaire questions."""
    return {"questions": LIFE_COACH_QUESTIONS, "total": len(LIFE_COACH_QUESTIONS)}


@router.post("/submit")
async def submit_questionnaire(
    data: QuestionnaireSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Submit questionnaire responses and generate profile."""
    questionnaire = db.query(Questionnaire).filter(Questionnaire.user_id == current_user.id).first()

    # Build enhanced question-response pairs
    responses_with_context = {}
    for q in LIFE_COACH_QUESTIONS:
        qid = q["id"]
        if qid in data.responses:
            responses_with_context[qid] = {
                "question": q["question"],
                "category": q["category"],
                "answer": data.responses[qid],
            }

    # Extract speaking style from Q13/Q14/Q15
    style_answers = [
        data.responses.get("q13", ""),
        data.responses.get("q14", ""),
        data.responses.get("q15", ""),
    ]
    speaking_style = " | ".join([a for a in style_answers if a])

    # Build life context summary
    life_context_parts = [
        f"Current situation: {data.responses.get('q1', '')}",
        f"Biggest challenge: {data.responses.get('q3', '')}",
        f"Goals: {data.responses.get('q5', '')}, {data.responses.get('q6', '')}",
        f"Core values: {data.responses.get('q7', '')}",
        f"Strengths: {data.responses.get('q9', '')}",
        f"Coaching goal: {data.responses.get('q25', '')}",
    ]
    life_context_summary = " | ".join([p for p in life_context_parts if len(p) > 20])

    if questionnaire:
        questionnaire.question_responses = responses_with_context
        questionnaire.speaking_style_notes = speaking_style
        questionnaire.life_context_summary = life_context_summary
        questionnaire.completed = True
        questionnaire.updated_at = datetime.utcnow()
    else:
        questionnaire = Questionnaire(
            id=uuid.uuid4(),
            user_id=current_user.id,
            question_responses=responses_with_context,
            speaking_style_notes=speaking_style,
            life_context_summary=life_context_summary,
            completed=True,
        )
        db.add(questionnaire)

    db.commit()
    db.refresh(questionnaire)

    return {
        "message": "Questionnaire completed successfully!",
        "questionnaire_id": str(questionnaire.id),
        "completed": True,
    }


@router.get("/status")
async def get_questionnaire_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Check if questionnaire is completed."""
    questionnaire = db.query(Questionnaire).filter(Questionnaire.user_id == current_user.id).first()
    if not questionnaire or not questionnaire.completed:
        return {"completed": False}
    return {
        "completed": True,
        "questionnaire_id": str(questionnaire.id),
        "completed_at": questionnaire.updated_at.isoformat() if questionnaire.updated_at else None,
    }
