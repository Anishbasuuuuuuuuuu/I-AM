import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.db.base import get_db
from app.core.deps import get_current_user
from app.models.models import User, VoiceProfile, Questionnaire
from app.services.elevenlabs import elevenlabs_service
from app.services.s3_service import s3_service

router = APIRouter(prefix="/voice", tags=["Voice & Onboarding"])

QUALITY_THRESHOLD = 60.0


@router.post("/upload")
async def upload_voice(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upload a 60-90 second voice sample for cloning."""
    if file.size and file.size > 50 * 1024 * 1024:  # 50MB limit
        raise HTTPException(status_code=400, detail="File too large. Maximum 50MB.")

    allowed_types = ["audio/mpeg", "audio/wav", "audio/mp4", "audio/webm", "audio/ogg"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail=f"Unsupported audio format: {file.content_type}")

    file_bytes = await file.read()

    # Check if voice profile exists
    profile = db.query(VoiceProfile).filter(VoiceProfile.user_id == current_user.id).first()

    if not profile:
        profile = VoiceProfile(id=uuid.uuid4(), user_id=current_user.id, processing=True)
        db.add(profile)
    else:
        profile.processing = True
        profile.verified = False

    db.commit()

    # Upload to S3
    try:
        audio_url = await s3_service.upload_voice_file(
            file_bytes, str(current_user.id), file.content_type
        )
        profile.original_voice_file_url = audio_url
        db.commit()
    except Exception as e:
        # Fallback: store locally for dev
        profile.original_voice_file_url = f"/local/{str(current_user.id)}/voice_sample.mp3"
        db.commit()

    # Trigger ElevenLabs voice cloning in background
    background_tasks.add_task(
        _process_voice_clone,
        str(current_user.id),
        f"{current_user.first_name} {current_user.last_name}",
        file_bytes,
        db,
    )

    return {
        "message": "Voice uploaded successfully. Cloning in progress...",
        "voice_profile_id": str(profile.id),
        "status": "processing",
    }


async def _process_voice_clone(user_id: str, user_name: str, audio_bytes: bytes, db: Session):
    """Background task: clone voice via ElevenLabs and update profile."""
    from app.db.base import SessionLocal
    db = SessionLocal()
    try:
        profile = db.query(VoiceProfile).filter(VoiceProfile.user_id == user_id).first()

        # Clone via ElevenLabs
        result = await elevenlabs_service.clone_voice(
            name=f"VoiceGuide-{user_name}-{user_id[:8]}",
            audio_bytes=audio_bytes,
            description=f"Personal life coach voice for {user_name}",
        )

        voice_id = result.get("voice_id")

        if voice_id:
            # Fetch voice info for quality score
            voice_info = await elevenlabs_service.get_voice_info(voice_id)
            quality_score = voice_info.get("quality_score", 70.0) if voice_info else 70.0

            profile.elevenlabs_voice_id = voice_id
            profile.voice_quality_score = quality_score
            profile.verified = quality_score >= QUALITY_THRESHOLD
            profile.processing = False
            profile.voice_characteristics = voice_info or {}
        else:
            profile.processing = False

        db.commit()
    except Exception as e:
        db = SessionLocal()
        profile = db.query(VoiceProfile).filter(VoiceProfile.user_id == user_id).first()
        if profile:
            profile.processing = False
            db.commit()
    finally:
        db.close()


@router.get("/verify-status")
async def get_voice_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Poll for voice cloning status."""
    profile = db.query(VoiceProfile).filter(VoiceProfile.user_id == current_user.id).first()
    if not profile:
        return {"status": "not_started", "verified": False}

    if profile.processing:
        return {"status": "processing", "verified": False}

    if profile.verified:
        return {
            "status": "verified",
            "verified": True,
            "voice_id": profile.elevenlabs_voice_id,
            "quality_score": profile.voice_quality_score,
        }

    if profile.elevenlabs_voice_id:
        return {
            "status": "low_quality",
            "verified": False,
            "quality_score": profile.voice_quality_score,
            "message": f"Voice quality score ({profile.voice_quality_score:.1f}) is below threshold. Please re-record.",
        }

    return {"status": "failed", "verified": False, "message": "Voice cloning failed. Please try again."}


@router.get("/profile")
async def get_voice_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get current user's voice profile."""
    profile = db.query(VoiceProfile).filter(VoiceProfile.user_id == current_user.id).first()
    if not profile:
        return {"has_voice": False}

    return {
        "has_voice": True,
        "voice_profile_id": str(profile.id),
        "verified": profile.verified,
        "quality_score": profile.voice_quality_score,
        "processing": profile.processing,
        "created_at": profile.created_at.isoformat() if profile.created_at else None,
    }
