from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.base import get_db
from app.core.deps import get_current_admin
from app.models.models import User, Conversation, VoiceProfile, Subscription

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users")
async def list_users(
    skip: int = 0,
    limit: int = 50,
    search: str = Query(None),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """List all users (paginated)."""
    query = db.query(User)
    if search:
        query = query.filter(
            (User.email.ilike(f"%{search}%")) |
            (User.first_name.ilike(f"%{search}%")) |
            (User.last_name.ilike(f"%{search}%"))
        )
    total = query.count()
    users = query.order_by(User.created_at.desc()).offset(skip).limit(limit).all()

    return {
        "users": [
            {
                "id": str(u.id),
                "email": u.email,
                "name": f"{u.first_name} {u.last_name}",
                "subscription_tier": u.subscription_tier,
                "is_active": u.is_active,
                "is_admin": u.is_admin,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in users
        ],
        "total": total,
        "page": skip // limit + 1,
    }


@router.get("/users/{user_id}")
async def get_user_details(
    user_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Get detailed info for a specific user."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    convos = db.query(func.count(Conversation.id)).filter(Conversation.user_id == user_id).scalar()
    voice = db.query(VoiceProfile).filter(VoiceProfile.user_id == user_id).first()
    sub = db.query(Subscription).filter(Subscription.user_id == user_id).first()

    return {
        "user": {
            "id": str(user.id),
            "email": user.email,
            "name": f"{user.first_name} {user.last_name}",
            "subscription_tier": user.subscription_tier,
            "is_active": user.is_active,
            "created_at": user.created_at.isoformat() if user.created_at else None,
        },
        "stats": {
            "total_conversations": convos,
            "voice_verified": bool(voice and voice.verified),
            "voice_quality_score": voice.voice_quality_score if voice else None,
            "subscription_status": sub.status if sub else "none",
        },
    }


@router.get("/analytics")
async def get_platform_analytics(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Platform-wide analytics."""
    total_users = db.query(func.count(User.id)).scalar() or 0
    active_users = db.query(func.count(User.id)).filter(User.is_active == True).scalar() or 0
    total_conversations = db.query(func.count(Conversation.id)).scalar() or 0
    verified_voices = db.query(func.count(VoiceProfile.id)).filter(VoiceProfile.verified == True).scalar() or 0

    # Subscription breakdown
    sub_breakdown = {}
    for tier in ["free", "pro", "premium"]:
        count = db.query(func.count(User.id)).filter(User.subscription_tier == tier).scalar() or 0
        sub_breakdown[tier] = count

    # New users per day (last 7 days)
    from sqlalchemy import cast, Date
    daily_signups = []
    for i in range(7):
        from datetime import timedelta
        day = datetime.utcnow().date() - timedelta(days=i)
        count = db.query(func.count(User.id)).filter(
            func.date(User.created_at) == day
        ).scalar() or 0
        daily_signups.append({"date": str(day), "count": count})

    # Mood distribution across all conversations
    mood_convos = db.query(Conversation.mood_detected, func.count(Conversation.id)).filter(
        Conversation.mood_detected != None
    ).group_by(Conversation.mood_detected).all()
    mood_distribution = {mood: count for mood, count in mood_convos}

    return {
        "overview": {
            "total_users": total_users,
            "active_users": active_users,
            "total_conversations": total_conversations,
            "verified_voice_profiles": verified_voices,
            "avg_conversations_per_user": round(total_conversations / max(total_users, 1), 1),
        },
        "subscription_breakdown": sub_breakdown,
        "daily_signups": list(reversed(daily_signups)),
        "mood_distribution": mood_distribution,
    }


@router.get("/system-health")
async def system_health(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Check system health."""
    health = {"status": "healthy", "services": {}}

    # DB check
    try:
        db.execute(func.now())
        health["services"]["database"] = "ok"
    except Exception as e:
        health["services"]["database"] = f"error: {str(e)}"
        health["status"] = "degraded"

    # Redis check
    try:
        from app.db.redis import get_redis
        redis = await get_redis()
        await redis.ping()
        health["services"]["redis"] = "ok"
    except Exception as e:
        health["services"]["redis"] = f"error: {str(e)}"
        health["status"] = "degraded"

    health["timestamp"] = datetime.utcnow().isoformat()
    return health


@router.put("/users/{user_id}/deactivate")
async def deactivate_user(
    user_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Deactivate a user account."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = False
    db.commit()
    return {"message": f"User {user.email} deactivated."}
