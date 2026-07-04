import asyncio

from services.ai_service import AIService


def test_ai_service_returns_guidance_when_not_configured():
    service = AIService()
    response = asyncio.run(service.generate_reply("Build a premium restaurant hero section"))

    assert response is not None
    assert len(response) > 0
    assert "configured" in response.lower() or "api key" in response.lower()
