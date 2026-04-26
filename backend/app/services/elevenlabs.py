import asyncio

class ElevenLabsService:
    def __init__(self):
        pass

    async def clone_voice(self, name: str, description: str, file_paths: list[str]) -> dict:
        """Mock voice cloning."""
        await asyncio.sleep(1) # Simulate upload delay
        return {
            "voice_id": "mock_voice_" + name.replace(" ", "_").lower(),
            "status": "success",
            "quality_score": 0.85,
            "characteristics": {
                "tone": "warm and friendly",
                "clarity": "clear",
                "accent": "neutral"
            }
        }

    async def synthesize_speech(self, text: str, voice_id: str) -> bytes:
        """Mock text to speech."""
        await asyncio.sleep(1)
        # Return a tiny valid fake wav or mp3 byte string, or just empty bytes
        # Since it's mocking, empty bytes might fail if frontend tries to play it,
        # but modern browsers handle empty audio tags gracefully.
        return b""

    async def get_voice(self, voice_id: str) -> dict:
        """Mock get voice."""
        return {"voice_id": voice_id, "name": "Mocked Voice"}

    async def delete_voice(self, voice_id: str) -> bool:
        """Mock delete voice."""
        return True

elevenlabs_service = ElevenLabsService()
