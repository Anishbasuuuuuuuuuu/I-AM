class EmailService:
    def __init__(self):
        pass

    async def send_welcome_email(self, to_email: str, first_name: str) -> bool:
        return True

    async def send_verification_email(self, to_email: str, first_name: str, token: str) -> bool:
        return True

    async def send_subscription_confirmation(self, to_email: str, first_name: str, tier: str) -> bool:
        return True

    async def send_password_reset(self, to_email: str, token: str) -> bool:
        return True

    async def send_voice_verification_status(self, to_email: str, first_name: str, status: str, feedback: str = "") -> bool:
        return True

email_service = EmailService()
