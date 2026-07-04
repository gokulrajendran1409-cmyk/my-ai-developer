from typing import AsyncIterator

from services.ai_service import AIService


class ChatService:
    def __init__(self) -> None:
        self.ai_service = AIService()

    async def generate_reply(self, message: str) -> str:
        return await self.ai_service.generate_reply(message)

    async def generate_reply_stream(self, message: str) -> AsyncIterator[str]:
        async for chunk in self.ai_service.generate_reply_stream(message):
            yield chunk
