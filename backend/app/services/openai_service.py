from typing import List, Dict, Any, Optional
from app.core.config import settings
import asyncio
import random

def build_coach_system_prompt(user_name: str, questionnaire_data: Dict, style_notes: str = "", life_summary: str = "") -> str:
    return f"Mock prompt for {user_name}"

async def get_ai_response(
    messages: List[Dict[str, str]],
    system_prompt: str,
    max_tokens: int = 500,
) -> str:
    """Mock coaching response."""
    await asyncio.sleep(1) # Simulate network delay
    last_msg = messages[-1]["content"] if messages else ""
    return f"This is a mocked AI response. I heard you say: '{last_msg}'. How does that make you feel? Let's break this down together."

async def detect_mood(text: str) -> str:
    """Mock emotional mood detection."""
    moods = ["happy", "sad", "anxious", "motivated", "frustrated", "calm", "confused", "grateful", "overwhelmed", "hopeful"]
    return random.choice(moods)

async def generate_conversation_title(first_message: str) -> str:
    """Mock conversation title."""
    return f"Discussion about {first_message[:10]}..."

async def generate_insights(conversations_summary: str, user_name: str) -> Dict[str, Any]:
    """Mock actionable insights."""
    return {
        "themes": ["Finding Balance", "Overcoming Procrastination", "Building Confidence"],
        "trends": ["You've been steadily increasing in motivation.", "Anxiety levels have dropped."],
        "breakthroughs": ["Realized the core cause of burnout last week."],
        "recommended_focus": "Time blocking and prioritization.",
        "growth_score": random.randint(60, 95)
    }
