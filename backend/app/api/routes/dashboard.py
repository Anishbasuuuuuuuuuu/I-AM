from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from pydantic import BaseModel
from typing import Optional
from app.db.base import get_db
from app.core.deps import get_current_user
from app.models.models import User, Conversation, VoiceProfile, Questionnaire
from app.services.openai_service import generate_insights

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get user's dashboard statistics."""
    total_conversations = db.query(func.count(Conversation.id)).filter(
        Conversation.user_id == current_user.id
    ).scalar() or 0

    this_month = db.query(func.count(Conversation.id)).filter(
        Conversation.user_id == current_user.id,
        extract("month", Conversation.created_at) == datetime.utcnow().month,
        extract("year", Conversation.created_at) == datetime.utcnow().year,
    ).scalar() or 0

    # Mood distribution from last 20 conversations
    recent_convos = (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id, Conversation.mood_detected != None)
        .order_by(Conversation.created_at.desc())
        .limit(20)
        .all()
    )
    mood_counts = {}
    for c in recent_convos:
        if c.mood_detected:
            mood_counts[c.mood_detected] = mood_counts.get(c.mood_detected, 0) + 1

    voice_profile = db.query(VoiceProfile).filter(VoiceProfile.user_id == current_user.id).first()
    questionnaire = db.query(Questionnaire).filter(Questionnaire.user_id == current_user.id).first()

    # Onboarding completion
    onboarding_complete = bool(
        questionnaire and questionnaire.completed and
        voice_profile and voice_profile.verified
    )

    # Get subscription limits
    from app.services.stripe_service import SUBSCRIPTION_PLANS
    plan_info = SUBSCRIPTION_PLANS.get(current_user.subscription_tier, SUBSCRIPTION_PLANS["free"])
    conv_limit = plan_info.get("conversation_limit")
    conversations_remaining = (conv_limit - this_month) if conv_limit else None

    # Recent conversations
    recent = (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id)
        .order_by(Conversation.updated_at.desc())
        .limit(5)
        .all()
    )

    return {
        "user": {
            "id": str(current_user.id),
            "name": f"{current_user.first_name} {current_user.last_name}",
            "email": current_user.email,
            "subscription_tier": current_user.subscription_tier,
            "avatar_url": current_user.avatar_url,
        },
        "stats": {
            "total_conversations": total_conversations,
            "conversations_this_month": this_month,
            "conversations_remaining": conversations_remaining,
            "conversation_limit": conv_limit,
            "mood_distribution": mood_counts,
            "onboarding_complete": onboarding_complete,
            "voice_verified": bool(voice_profile and voice_profile.verified),
            "questionnaire_complete": bool(questionnaire and questionnaire.completed),
        },
        "recent_conversations": [
            {
                "id": str(c.id),
                "title": c.conversation_title or "Untitled Session",
                "mood_detected": c.mood_detected,
                "message_count": c.message_count,
                "updated_at": c.updated_at.isoformat() if c.updated_at else None,
            }
            for c in recent
        ],
    }


@router.get("/insights")
async def get_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """AI-generated insights from conversation history."""
    conversations = (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id, Conversation.summary != None)
        .order_by(Conversation.created_at.desc())
        .limit(15)
        .all()
    )

    if not conversations:
        return {
            "insights": None,
            "message": "Complete at least one coaching session to generate insights.",
        }

    summaries = "\n\n".join([
        f"Session {i+1} ({c.conversation_title or 'Untitled'}): {c.summary}"
        for i, c in enumerate(conversations)
    ])

    try:
        insights = await generate_insights(summaries, current_user.first_name)
        return {"insights": insights, "sessions_analyzed": len(conversations)}
    except Exception as e:
        return {"insights": None, "error": str(e)}


@router.get("/progress")
async def get_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Track personal growth metrics over time."""
    # Get all conversations grouped by week for the last 12 weeks
    conversations = (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id)
        .order_by(Conversation.created_at.asc())
        .all()
    )

    # Build weekly activity data
    weekly_data = {}
    for c in conversations:
        if c.created_at:
            week_key = c.created_at.strftime("%Y-W%W")
            if week_key not in weekly_data:
                weekly_data[week_key] = {"week": week_key, "sessions": 0, "moods": []}
            weekly_data[week_key]["sessions"] += 1
            if c.mood_detected:
                weekly_data[week_key]["moods"].append(c.mood_detected)

    # Mood trend chart data
    mood_timeline = [
        {"date": c.created_at.strftime("%Y-%m-%d"), "mood": c.mood_detected, "session": c.conversation_title}
        for c in conversations if c.mood_detected and c.created_at
    ]

    return {
        "weekly_activity": list(weekly_data.values())[-12:],
        "mood_timeline": mood_timeline[-30:],
        "total_sessions": len(conversations),
        "journey_started": conversations[0].created_at.isoformat() if conversations else None,
    }
