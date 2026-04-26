import uuid
from datetime import datetime
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.base import get_db
from app.core.deps import get_current_user
from app.models.models import User, Conversation, VoiceProfile, Questionnaire
from app.services.openai_service import (
    get_ai_response, detect_mood, generate_conversation_title,
    generate_insights, build_coach_system_prompt,
)
from app.services.elevenlabs import elevenlabs_service
from app.services.s3_service import s3_service

router = APIRouter(prefix="/conversations", tags=["Conversations"])

CONVERSATION_LIMITS = {"free": 5, "pro": 50, "premium": None}
SESSION_LIMITS_MINUTES = {"free": 3, "pro": 30, "premium": None}


class MessageRequest(BaseModel):
    content: str
    include_voice: bool = True


class ConversationResponse(BaseModel):
    id: str
    title: Optional[str]
    mood_detected: Optional[str]
    message_count: int
    created_at: str
    updated_at: str


@router.post("/start")
async def start_conversation(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Start a new coaching session."""
    # Check monthly conversation limit
    limit = CONVERSATION_LIMITS.get(current_user.subscription_tier)
    if limit is not None:
        from sqlalchemy import func, extract
        month_count = db.query(func.count(Conversation.id)).filter(
            Conversation.user_id == current_user.id,
            extract("month", Conversation.created_at) == datetime.utcnow().month,
            extract("year", Conversation.created_at) == datetime.utcnow().year,
        ).scalar()
        if month_count >= limit:
            raise HTTPException(
                status_code=403,
                detail=f"Monthly conversation limit ({limit}) reached. Please upgrade your plan.",
            )

    conversation = Conversation(
        id=uuid.uuid4(),
        user_id=current_user.id,
        messages=[],
        message_count=0,
    )
    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return {
        "conversation_id": str(conversation.id),
        "status": "started",
        "created_at": conversation.created_at.isoformat(),
    }


@router.post("/{conversation_id}/message")
async def send_message(
    conversation_id: str,
    request: MessageRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Send a message to AI coach and get a voiced response."""
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id, Conversation.user_id == current_user.id
    ).first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    messages = conversation.messages or []

    # Append user message
    user_message = {
        "role": "user",
        "content": request.content,
        "timestamp": datetime.utcnow().isoformat(),
    }
    messages.append(user_message)

    # Set title on first message
    if conversation.message_count == 0:
        try:
            title = await generate_conversation_title(request.content)
            conversation.conversation_title = title
        except Exception:
            conversation.conversation_title = "Coaching Session"

    # Detect mood (non-blocking, background)
    try:
        mood = await detect_mood(request.content)
        conversation.mood_detected = mood
    except Exception:
        pass

    # Build context for AI (last 10 messages)
    context_messages = [
        {"role": m["role"], "content": m["content"]}
        for m in messages[-10:]
    ]

    # Fetch user questionnaire for context
    questionnaire = db.query(Questionnaire).filter(Questionnaire.user_id == current_user.id).first()
    q_data = {}
    style_notes = ""
    life_summary = ""
    if questionnaire:
        q_data = questionnaire.question_responses or {}
        style_notes = questionnaire.speaking_style_notes or ""
        life_summary = questionnaire.life_context_summary or ""

    # Build system prompt
    system_prompt = build_coach_system_prompt(
        user_name=current_user.first_name,
        questionnaire_data=q_data,
        style_notes=style_notes,
        life_summary=life_summary,
    )

    # Get AI text response
    try:
        ai_text = await get_ai_response(context_messages, system_prompt)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

    # Synthesize voice response
    audio_url = None
    voice_profile = db.query(VoiceProfile).filter(
        VoiceProfile.user_id == current_user.id, VoiceProfile.verified == True
    ).first()

    if voice_profile and voice_profile.elevenlabs_voice_id and request.include_voice:
        try:
            audio_bytes = await elevenlabs_service.synthesize_speech(
                text=ai_text,
                voice_id=voice_profile.elevenlabs_voice_id,
            )
            audio_url = await s3_service.upload_audio_response(audio_bytes, conversation_id)
        except Exception as e:
            print(f"Voice synthesis error: {e}")

    # Append assistant message
    assistant_message = {
        "role": "assistant",
        "content": ai_text,
        "audio_url": audio_url,
        "timestamp": datetime.utcnow().isoformat(),
    }
    messages.append(assistant_message)

    # Update conversation
    conversation.messages = messages
    conversation.message_count = len([m for m in messages if m["role"] == "user"])
    conversation.updated_at = datetime.utcnow()
    db.commit()

    # Generate insights every 5th exchange (background)
    if conversation.message_count % 5 == 0 and conversation.message_count > 0:
        background_tasks.add_task(_generate_conversation_summary, str(conversation.id))

    return {
        "message": assistant_message,
        "conversation_id": conversation_id,
        "mood_detected": conversation.mood_detected,
    }


@router.get("")
async def list_conversations(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all past conversations for the user."""
    conversations = (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id)
        .order_by(Conversation.updated_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    total = db.query(Conversation).filter(Conversation.user_id == current_user.id).count()

    return {
        "conversations": [
            {
                "id": str(c.id),
                "title": c.conversation_title or "Untitled Session",
                "mood_detected": c.mood_detected,
                "message_count": c.message_count,
                "summary": c.summary,
                "created_at": c.created_at.isoformat() if c.created_at else None,
                "updated_at": c.updated_at.isoformat() if c.updated_at else None,
            }
            for c in conversations
        ],
        "total": total,
        "page": skip // limit + 1,
    }


@router.get("/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific conversation with full message history."""
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id, Conversation.user_id == current_user.id
    ).first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    return {
        "id": str(conversation.id),
        "title": conversation.conversation_title or "Untitled Session",
        "messages": conversation.messages or [],
        "summary": conversation.summary,
        "mood_detected": conversation.mood_detected,
        "message_count": conversation.message_count,
        "created_at": conversation.created_at.isoformat() if conversation.created_at else None,
        "updated_at": conversation.updated_at.isoformat() if conversation.updated_at else None,
    }


@router.delete("/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id, Conversation.user_id == current_user.id
    ).first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conversation)
    db.commit()
    return {"message": "Conversation deleted successfully"}


async def _generate_conversation_summary(conversation_id: str):
    """Background task to generate conversation summary."""
    from app.db.base import SessionLocal
    from app.services.openai_service import client, settings
    db = SessionLocal()
    try:
        conversation = db.query(Conversation).filter(Conversation.id == conversation_id).first()
        if conversation and conversation.messages:
            text_content = "\n".join([
                f"{m['role'].upper()}: {m['content']}"
                for m in (conversation.messages or [])[-20:]
            ])
            response = await client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "Summarize this coaching conversation in 2-3 sentences, highlighting key insights and progress."},
                    {"role": "user", "content": text_content},
                ],
                max_tokens=150,
            )
            conversation.summary = response.choices[0].message.content
            db.commit()
    except Exception:
        pass
    finally:
        db.close()
