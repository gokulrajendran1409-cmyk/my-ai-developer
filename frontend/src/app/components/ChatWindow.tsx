'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '@/app/types/chat';
import { streamChatMessage } from '@/app/services/chatApi';
import { ChatActions } from '@/app/components/ChatActions';
import { MarkdownMessage } from '@/app/components/MarkdownMessage';

export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'assistant',
      content: 'Hello! I am your AI developer assistant. Send a message to begin.',
      timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeRequestId, setActiveRequestId] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const stopGeneration = () => {
    activeControllerRef.current?.abort();
    activeControllerRef.current = null;
    setLoading(false);
    setError('Generation stopped.');
  };

  const regenerateLastResponse = () => {
    const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user');
    if (!lastUserMessage) return;

    const assistantMessages = messages.filter((message) => message.role === 'assistant');
    setMessages((prev) => prev.filter((message) => message.id !== assistantMessages[assistantMessages.length - 1]?.id));
    void sendMessageToBackend(lastUserMessage.content);
  };

  const clearChat = () => {
    activeControllerRef.current?.abort();
    activeControllerRef.current = null;
    setMessages([
      {
        id: 1,
        role: 'assistant',
        content: 'Hello! I am your AI developer assistant. Send a message to begin.',
        timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      },
    ]);
    setError('');
  };

  const sendMessageToBackend = async (messageText: string) => {
    const requestId = Date.now();
    const controller = new AbortController();
    activeControllerRef.current = controller;
    setActiveRequestId(requestId);
    setLoading(true);
    setError('');

    const userMessage: ChatMessage = {
      id: requestId,
      role: 'user',
      content: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    };

    const assistantMessageId = requestId + 1;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage, assistantPlaceholder]);

    try {
      await streamChatMessage(
        messageText,
        (chunk) => {
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantMessageId ? { ...message, content: message.content + chunk } : message,
            ),
          );
        },
        controller.signal,
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('Generation stopped.');
      } else {
        const message = err instanceof Error ? err.message : 'Something went wrong';
        setError(message);
      }
    } finally {
      if (activeRequestId === requestId) {
        setLoading(false);
        setActiveRequestId(null);
      }
      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
      }
    }
  };

  const sendMessage = async (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setInput('');
    await sendMessageToBackend(trimmed);
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),_transparent_45%)] p-4 text-slate-100 md:p-6">
      <div className="mx-auto flex h-[calc(100vh-2rem)] max-w-5xl flex-col rounded-3xl border border-white/10 bg-slate-950/80 shadow-2xl shadow-blue-950/30 backdrop-blur-xl">
        <header className="border-b border-white/10 px-5 py-4 md:px-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Stage 1</p>
              <h1 className="text-xl font-semibold">AI Developer Assistant</h1>
            </div>
            <div className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
              Online
            </div>
          </div>
        </header>

        <section className="flex-1 overflow-y-auto px-4 py-4 md:px-8 md:py-6">
          <ChatActions loading={loading} onStop={stopGeneration} onRegenerate={regenerateLastResponse} onClear={clearChat} />
          <div className="space-y-3">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-lg ${message.role === 'user' ? 'bg-blue-600 text-white' : 'border border-white/10 bg-slate-900/80 text-slate-200'}`}>
                  {message.role === 'assistant' ? (
                    <MarkdownMessage content={message.content} role={message.role} />
                  ) : (
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  )}
                  <div className={`mt-2 text-[11px] ${message.role === 'user' ? 'text-blue-100' : 'text-slate-400'}`}>
                    {message.timestamp}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
                    <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400 [animation-delay:0.2s]" />
                    <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400 [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </section>

        <footer className="border-t border-white/10 px-4 py-4 md:px-8 md:py-5">
          {error && <p className="mb-2 text-sm text-rose-400">{error}</p>}
          <form onSubmit={sendMessage} className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-slate-900/70 p-2 md:flex-row md:items-center">
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask your AI developer..."
              className="flex-1 rounded-xl border border-transparent bg-transparent px-3 py-3 text-sm outline-none ring-0 placeholder:text-slate-500 focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Thinking...' : 'Send'}
            </button>
          </form>
        </footer>
      </div>
    </main>
  );
}
