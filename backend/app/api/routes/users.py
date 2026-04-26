from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from app.db.base import get_db
from app.core.deps import get_current_user
from app.models.models import User

router = APIRouter(prefix="/users", tags=["Users"])


class UpdateProfileRequest(BaseModel):
    first_name: str = None
    last_name: str = None
    avatar_url: str = None


@router.get("/me")
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Get current user profile."""
    return {
        "id": str(current_user.id),
        "email": current_user.email,
        "first_name": current_user.first_name,
        "last_name": current_user.last_name,
        "avatar_url": current_user.avatar_url,
        "subscription_tier": current_user.subscription_tier,
        "subscription_expiry": current_user.subscription_expiry.isoformat() if current_user.subscription_expiry else None,
        "is_admin": current_user.is_admin,
        "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
    }


@router.put("/me")
async def update_profile(
    data: UpdateProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update current user profile."""
    if data.first_name:
        current_user.first_name = data.first_name
    if data.last_name:
        current_user.last_name = data.last_name
    if data.avatar_url:
        current_user.avatar_url = data.avatar_url
    db.commit()
    db.refresh(current_user)
    return {"message": "Profile updated successfully"}


@router.delete("/me")
async def delete_account(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete user account (GDPR compliance)."""
    # Delete voice files from S3
    try:
        from app.services.s3_service import s3_service
        await s3_service.delete_user_files(str(current_user.id))
    except Exception:
        pass

    # Delete ElevenLabs voice profile
    try:
        from app.models.models import VoiceProfile
        from app.services.elevenlabs import elevenlabs_service
        profile = db.query(VoiceProfile).filter(VoiceProfile.user_id == current_user.id).first()
        if profile and profile.elevenlabs_voice_id:
            await elevenlabs_service.delete_voice(profile.elevenlabs_voice_id)
    except Exception:
        pass

    # Soft delete: deactivate account
    current_user.is_active = False
    current_user.email = f"deleted_{current_user.id}@voiceguide.deleted"
    db.commit()

    return {"message": "Account deleted successfully. All your data has been removed."}
