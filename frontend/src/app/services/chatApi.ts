import type { ChatRequest, ChatResponse } from '@/app/types/chat';

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? '/api';

export async function sendChatMessage(message: string): Promise<ChatResponse> {
  const request: ChatRequest = { message };

  const response = await fetch(`${apiBaseUrl}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error('Unable to reach the backend');
  }

  return response.json();
}

export async function streamChatMessage(
  message: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const request: ChatRequest = { message };

  const response = await fetch(`${apiBaseUrl}/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    throw new Error('Unable to reach the backend');
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('No response stream available');
  }

  const decoder = new TextDecoder();
  let fullReply = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      break;
    }

    const chunk = decoder.decode(value, { stream: true });
    if (chunk) {
      fullReply += chunk;
      onChunk(chunk);
    }
  }

  const finalChunk = decoder.decode();
  if (finalChunk) {
    fullReply += finalChunk;
    onChunk(finalChunk);
  }

  return fullReply;
}
