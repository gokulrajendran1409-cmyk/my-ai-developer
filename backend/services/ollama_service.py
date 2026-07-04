from __future__ import annotations

import json
from typing import Any, AsyncIterator

import httpx

from config.settings import get_settings


class OllamaService:
    def __init__(self) -> None:
        self.settings = get_settings()

    async def generate_reply(self, message: str) -> str:
        chunks: list[str] = []
        async for chunk in self.generate_reply_stream(message):
            chunks.append(chunk)

        reply = "".join(chunks).strip()
        return reply or "Ollama is not configured correctly. Check that the Ollama service and model are available."

    async def generate_reply_stream(self, message: str) -> AsyncIterator[str]:
        if not self.settings.ollama_url or not self.settings.ollama_model:
            yield "Ollama is not configured yet. Set OLLAMA_URL and OLLAMA_MODEL in your backend .env file."
            return

        payload = {
            "model": self.settings.ollama_model,
            "prompt": message,
            "stream": True,
        }

        try:
            async with httpx.AsyncClient(timeout=self.settings.request_timeout) as client:
                async with client.stream("POST", f"{self.settings.ollama_url}/api/generate", json=payload) as response:
                    response.raise_for_status()
                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        payload_line = line.strip()
                        if payload_line == "[DONE]" or payload_line == "":
                            break
                        if payload_line.startswith("data: "):
                            payload_line = payload_line.removeprefix("data: ").strip()
                        if payload_line == "[DONE]":
                            break
                        try:
                            data: dict[str, Any] = json.loads(payload_line)
                        except (json.JSONDecodeError, ValueError):
                            continue
                        text = data.get("response", "")
                        if isinstance(text, str) and text:
                            yield text
        except httpx.ConnectError:
            yield "Ollama is not reachable. Please make sure the Ollama server is running on your machine."
        except httpx.TimeoutException:
            yield "The request to Ollama timed out. Please try again."
        except httpx.HTTPStatusError as exc:
            yield f"Ollama returned an error: {exc.response.status_code}"
        except Exception as exc:  # pragma: no cover - defensive fallback
            yield f"Unexpected error while contacting Ollama: {exc}"
