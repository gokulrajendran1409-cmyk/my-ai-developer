from __future__ import annotations

from config.settings import get_settings
from providers.base import BaseAIProvider


class OpenAIProvider(BaseAIProvider):
    def __init__(self) -> None:
        self.settings = get_settings()

    async def generate(self, message: str) -> str:
        if not self.settings.openai_api_key:
            return (
                "AI is not configured yet. Add your OPENAI_API_KEY to the backend .env file "
                "to enable real model responses."
            )

        try:
            from openai import AsyncOpenAI
        except ImportError as exc:  # pragma: no cover
            return "The OpenAI package is not installed yet. Install it from requirements.txt to enable AI responses."

        client = AsyncOpenAI(api_key=self.settings.openai_api_key)
        response = await client.chat.completions.create(
            model=self.settings.openai_model,
            messages=[{"role": "user", "content": message}],
            timeout=self.settings.request_timeout,
        )

        content = response.choices[0].message.content if response.choices else None
        return content.strip() if content else "I could not generate a response from the model."
