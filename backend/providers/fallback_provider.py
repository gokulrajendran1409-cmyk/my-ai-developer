from providers.base import BaseAIProvider


class FallbackProvider(BaseAIProvider):
    async def generate(self, message: str) -> str:
        return (
            "AI is not configured yet. Set OPENAI_API_KEY in your .env file to enable "
            "real model responses. Your message was received and will be handled once the "
            "provider is configured."
        )
