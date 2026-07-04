import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass
class Settings:
    ai_provider: str = os.getenv("AI_PROVIDER", "ollama").strip().lower()
    ollama_url: str = os.getenv("OLLAMA_URL", "http://localhost:11434")
    ollama_model: str = os.getenv("OLLAMA_MODEL", "qwen2.5:7b")
    request_timeout: int = int(os.getenv("REQUEST_TIMEOUT", "60"))


def get_settings() -> Settings:
    return Settings()
