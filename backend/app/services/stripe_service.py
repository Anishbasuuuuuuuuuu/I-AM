import stripe
import asyncio
from typing import Dict, Any

SUBSCRIPTION_PLANS = {
    "free": {
        "stripe_price_id": None,
        "price": 0,
        "conversation_limit": 5,
        "session_limit_minutes": 3,
        "features": ["Basic AI Coaching", "Standard Voice Quality", "5 sessions/month"],
    },
    "pro": {
        "stripe_price_id": "price_pro_mock_123",
        "price": 19.99,
        "conversation_limit": 50,
        "session_limit_minutes": 30,
        "features": ["Advanced AI Context", "HD Voice Cloning", "50 sessions/month", "Mood Analysis"],
    },
    "premium": {
        "stripe_price_id": "price_premium_mock_123",
        "price": 49.99,
        "conversation_limit": None,
        "session_limit_minutes": None,
        "features": ["Unlimited Access", "Priority API Processing", "Detailed Progress Reports", "Custom Growth Plans"],
    },
}

class StripeService:
    def __init__(self):
        pass

    async def create_customer(self, email: str, name: str) -> str:
        """Mock create customer."""
        return f"mock_cus_{email.replace('@', '_').replace('.', '_')}"

    async def create_checkout_session(self, customer_id: str, price_id: str, user_id: str, success_url: str, cancel_url: str) -> str:
        """Mock create checkout session."""
        return success_url

    async def get_subscription(self, subscription_id: str) -> dict:
        """Mock get subscription."""
        return {
            "id": subscription_id,
            "status": "active",
            "items": {"data": [{"price": {"id": "price_pro_mock_123"}}]},
            "current_period_end": 1780000000,
            "cancel_at_period_end": False
        }

    async def cancel_subscription(self, subscription_id: str) -> bool:
        """Mock cancel subscription."""
        return True

    async def construct_webhook_event(self, payload: bytes, sig_header: str) -> dict:
        """Mock construct webhook event."""
        raise Exception("Webhook mocks should not be called directly. Use frontend redirect instead.")

stripe_service = StripeService()
