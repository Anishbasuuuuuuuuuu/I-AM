class S3Service:
    def __init__(self):
        pass

    async def upload_voice_sample(self, file_bytes: bytes, user_id: str, filename: str) -> str:
        """Mock upload voice sample."""
        return f"https://mock-s3.example.com/voices/{user_id}/{filename}"

    async def upload_audio_response(self, audio_bytes: bytes, conversation_id: str) -> str:
        """Mock upload AI voice response."""
        import uuid
        return f"https://mock-s3.example.com/responses/{conversation_id}/{uuid.uuid4()}.mp3"

    async def delete_user_files(self, user_id: str) -> bool:
        """Mock delete user files."""
        return True

s3_service = S3Service()
