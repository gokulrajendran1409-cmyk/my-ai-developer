'use client';

interface ChatActionsProps {
  loading: boolean;
  onStop: () => void;
  onRegenerate: () => void;
  onClear: () => void;
}

export function ChatActions({ loading, onStop, onRegenerate, onClear }: ChatActionsProps) {
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      {loading ? (
        <button
          type="button"
          onClick={onStop}
          className="rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-sm text-rose-200 transition hover:bg-rose-500/20"
        >
          Stop generation
        </button>
      ) : (
        <button
          type="button"
          onClick={onRegenerate}
          className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/20"
        >
          Regenerate response
        </button>
      )}
      <button
        type="button"
        onClick={onClear}
        className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/20"
      >
        Clear chat
      </button>
    </div>
  );
}
