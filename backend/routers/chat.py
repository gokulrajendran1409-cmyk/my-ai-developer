from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from models.chat import ChatRequest, ChatResponse
from services.chat_service import ChatService

router = APIRouter()
chat_service = ChatService()


@router.get("/")
async def root() -> dict[str, str]:
    return {"message": "AI Developer Backend Running"}


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "healthy"}


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    try:
        reply = await chat_service.generate_reply(request.message)
    except Exception as exc:  # pragma: no cover - defensive fallback
        raise HTTPException(status_code=502, detail="AI service unavailable") from exc

    return ChatResponse(reply=reply)


@router.post("/chat/stream")
async def chat_stream(request: ChatRequest) -> StreamingResponse:
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    async def generate() -> str:
        try:
            async for chunk in chat_service.generate_reply_stream(request.message):
                yield chunk
        except Exception:  # pragma: no cover - defensive fallback
            yield "AI service unavailable"

    return StreamingResponse(
        generate(),
        media_type="text/plain;charset=utf-8",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
