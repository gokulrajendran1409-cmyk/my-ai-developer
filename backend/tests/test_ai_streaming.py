import asyncio

import httpx

from services.ai_service import AIService
from services.ollama_service import OllamaService


class FakeOllamaService:
    def __init__(self) -> None:
        self.calls: list[str] = []

    async def generate_reply_stream(self, message: str):
        self.calls.append(message)
        yield "Hello"
        yield " world"


def test_ai_service_streams_chunks(monkeypatch) -> None:
    ai_service = AIService()
    fake_ollama = FakeOllamaService()
    monkeypatch.setattr(ai_service, "ollama_service", fake_ollama)
    monkeypatch.setattr(ai_service.settings, "ai_provider", "ollama")

    async def collect_chunks() -> list[str]:
        return [chunk async for chunk in ai_service.generate_reply_stream("hi")]

    chunks = asyncio.run(collect_chunks())

    assert chunks == ["Hello", " world"]
    assert fake_ollama.calls == ["hi"]


class FakeResponse:
    def __init__(self, lines: list[str]) -> None:
        self._lines = lines

    async def __aenter__(self) -> "FakeResponse":
        return self

    async def __aexit__(self, exc_type, exc, tb) -> bool:
        return False

    def raise_for_status(self) -> None:
        return None

    async def aiter_lines(self):
        for line in self._lines:
            yield line


class FakeAsyncClient:
    def __init__(self, timeout: int | None = None) -> None:
        self.timeout = timeout

    async def __aenter__(self) -> "FakeAsyncClient":
        return self

    async def __aexit__(self, exc_type, exc, tb) -> bool:
        return False

    def stream(self, method: str, url: str, json: dict | None = None):
        return FakeResponse(['{"response":"Hello"}\n', '{"response":" world"}\n'])


def test_ollama_service_parses_ndjson_stream(monkeypatch) -> None:
    service = OllamaService()
    service.settings.ollama_url = "http://localhost:11434"
    service.settings.ollama_model = "test-model"
    monkeypatch.setattr(httpx, "AsyncClient", FakeAsyncClient)

    async def collect_chunks() -> list[str]:
        return [chunk async for chunk in service.generate_reply_stream("hi")]

    chunks = asyncio.run(collect_chunks())

    assert chunks == ["Hello", " world"]
