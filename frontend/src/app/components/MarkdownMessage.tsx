'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { prism } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface MarkdownMessageProps {
  content: string;
  role: 'user' | 'assistant';
}

export function MarkdownMessage({ content, role }: MarkdownMessageProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1200);
    } catch {
      setCopiedCode(null);
    }
  };

  return (
    <div className={`text-sm leading-7 ${role === 'user' ? 'text-white' : 'text-slate-200'}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const code = String(children).replace(/\n$/, '');
            const inline = !className;

            if (!inline && match) {
              return (
                <div className="my-3 overflow-hidden rounded-xl border border-white/10 bg-slate-950/90">
                  <div className="flex items-center justify-between border-b border-white/10 bg-slate-800/80 px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-slate-400">
                    <span>{match[1]}</span>
                    <button
                      type="button"
                      onClick={() => copyCode(code)}
                      className="rounded-md border border-white/10 px-2 py-1 text-[11px] text-slate-200 transition hover:bg-white/10"
                    >
                      {copiedCode === code ? 'Copied' : 'Copy code'}
                    </button>
                  </div>
                  <SyntaxHighlighter
                    language={match[1]}
                    style={prism as never}
                    customStyle={{ margin: 0, background: 'transparent', padding: '0.9rem' }}
                    wrapLongLines
                  >
                    {code}
                  </SyntaxHighlighter>
                </div>
              );
            }

            return (
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[0.9em]" {...props}>
                {children}
              </code>
            );
          },
          p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="mb-3 ml-5 list-disc space-y-1">{children}</ul>,
          ol: ({ children }) => <ol className="mb-3 ml-5 list-decimal space-y-1">{children}</ol>,
          a: ({ href, children }) => (
            <a href={href} className="text-blue-300 underline" target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
