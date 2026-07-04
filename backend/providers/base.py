from abc import ABC, abstractmethod


class BaseAIProvider(ABC):
    @abstractmethod
    async def generate(self, message: str) -> str:
        raise NotImplementedError
