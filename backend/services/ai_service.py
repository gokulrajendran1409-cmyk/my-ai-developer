from __future__ import annotations

from typing import AsyncIterator

from config.settings import get_settings
from services.ollama_service import OllamaService


class AIService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.ollama_service = OllamaService()

    async def generate_reply(self, message: str) -> str:
        if self.settings.ai_provider != "ollama":
            return "Only the Ollama provider is configured for this stage."

        try:
            return await self.ollama_service.generate_reply(message)
        except Exception as exc:  # pragma: no cover - defensive fallback
            return f"I hit an issue while contacting Ollama: {exc}"

    async def generate_reply_stream(self, message: str) -> AsyncIterator[str]:
        if self.settings.ai_provider != "ollama":
            yield "Only the Ollama provider is configured for this stage."
            return

        try:
            async for chunk in self.ollama_service.generate_reply_stream(message):
                yield chunk
        except Exception as exc:  # pragma: no cover - defensive fallback
            yield f"I hit an issue while contacting Ollama: {exc}"
