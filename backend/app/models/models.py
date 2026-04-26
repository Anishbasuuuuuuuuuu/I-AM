import uuid
from datetime import datetime
from enum import Enum
from sqlalchemy import (Boolean, Column, DateTime, Float, ForeignKey,
                        Integer, Numeric, String, Text, JSON, Uuid as UUID)
JSONB = JSON
from sqlalchemy.orm import relationship
from app.db.base import Base


class SubscriptionTier(str, Enum):
    free = "free"
    pro = "pro"
    premium = "premium"


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=True)  # nullable for OAuth
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    avatar_url = Column(String(500), nullable=True)
    subscription_tier = Column(String(20), default="free", nullable=False)
    subscription_expiry = Column(DateTime, nullable=True)
    stripe_customer_id = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    oauth_provider = Column(String(50), nullable=True)
    oauth_provider_id = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    voice_profile = relationship("VoiceProfile", back_populates="user", uselist=False)
    questionnaire = relationship("Questionnaire", back_populates="user", uselist=False)
    conversations = relationship("Conversation", back_populates="user")
    subscription = relationship("Subscription", back_populates="user", uselist=False)


class VoiceProfile(Base):
    __tablename__ = "voice_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    original_voice_file_url = Column(String(1000), nullable=True)
    elevenlabs_voice_id = Column(String(255), nullable=True)
    voice_quality_score = Column(Float, nullable=True)
    voice_characteristics = Column(JSON, nullable=True)
    verified = Column(Boolean, default=False)
    processing = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="voice_profile")


class Questionnaire(Base):
    __tablename__ = "questionnaires"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    question_responses = Column(JSONB, nullable=True)
    personality_traits = Column(JSON, nullable=True)
    speaking_style_notes = Column(Text, nullable=True)
    life_context_summary = Column(Text, nullable=True)
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="questionnaire")


class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    conversation_title = Column(String(255), nullable=True)
    messages = Column(JSONB, default=list)
    summary = Column(Text, nullable=True)
    mood_detected = Column(String(50), nullable=True)
    message_count = Column(Integer, default=0)
    duration_minutes = Column(Float, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="conversations")


class SubscriptionPlan(Base):
    __tablename__ = "subscription_plans"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tier = Column(String(20), nullable=False, unique=True)
    monthly_price = Column(Numeric(10, 2), nullable=False)
    conversation_limit_per_month = Column(Integer, nullable=True)  # None = unlimited
    storage_gb = Column(Integer, nullable=True)
    features = Column(JSON, nullable=True)
    stripe_price_id = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    stripe_subscription_id = Column(String(255), nullable=True)
    plan = Column(String(20), default="free")
    status = Column(String(50), default="active")
    current_period_end = Column(DateTime, nullable=True)
    cancel_at_period_end = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="subscription")


class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    admin_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    action = Column(String(255), nullable=False)
    target_user_id = Column(UUID(as_uuid=True), nullable=True)
    log_metadata = Column(JSONB, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
