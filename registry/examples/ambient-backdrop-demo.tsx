'use client';

import * as React from 'react';
import { ArrowUp, Sparkles } from 'lucide-react';
import { AmbientBackdrop, type AmbientBlob } from '@/registry/ui/ambient-backdrop';
import { cn } from '@/lib/utils';

const palettes: { name: string; colors: AmbientBlob[] }[] = [
  { name: 'Aurora', colors: ['#60a5fa99', '#c084fc99', '#f472b680'] },
  { name: 'Sunset', colors: ['#fb923c99', '#f43f5e80', '#facc1580'] },
  { name: 'Lagoon', colors: ['#2dd4bf99', '#38bdf899', { color: '#a3e63566', x: 50, y: 85, size: 30 }] },
];

const replies = [
  'Sure. The blur is painted once; only transforms animate, so the GPU just slides one texture around.',
  'Try holding a key down: every keystroke keeps the blobs in their fast lane.',
  'When you stop, they hold the pace for two seconds, then ease back to a slow drift.',
];

type Message = { id: number; role: 'user' | 'assistant'; text: string };

export default function AmbientBackdropDemo() {
  const [palette, setPalette] = React.useState(palettes[0]);
  const [draft, setDraft] = React.useState('');
  const [typing, setTyping] = React.useState(false);
  const [responding, setResponding] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>([
    { id: 0, role: 'assistant', text: 'Type something. The colours behind me speed up as you type and when you send.' },
  ]);
  const id = React.useRef(1);
  const list = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || responding) return;
    setDraft('');
    setMessages((m) => [...m, { id: id.current++, role: 'user', text }]);
    setResponding(true);
    window.setTimeout(() => {
      setMessages((m) => [...m, { id: id.current++, role: 'assistant', text: replies[id.current % replies.length] }]);
      setResponding(false);
    }, 1600);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <AmbientBackdrop
        colors={palette.colors}
        boost={typing || responding}
        className="flex h-[26rem] flex-col overflow-hidden rounded-3xl border bg-background"
      >
        <div ref={list} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'max-w-[85%] rounded-2xl px-3.5 py-2 text-sm',
                message.role === 'user'
                  ? 'self-end bg-foreground text-background'
                  : 'self-start bg-background/60 backdrop-blur-sm',
              )}
            >
              {message.text}
            </div>
          ))}
          {responding && (
            <div className="flex items-center gap-2 self-start text-sm text-muted-foreground">
              <Sparkles className="size-4 animate-pulse" /> Thinking…
            </div>
          )}
        </div>

        <form onSubmit={send} className="m-3 flex items-center gap-2 rounded-full border bg-background/70 p-1.5 pl-4 backdrop-blur">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={() => setTyping(true)}
            onKeyUp={() => setTyping(false)}
            onBlur={() => setTyping(false)}
            placeholder="Ask anything"
            aria-label="Message"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {/* data-ambient-boost: pressing it speeds the blobs up with CSS alone (:has + :active). */}
          <button
            type="submit"
            data-ambient-boost
            aria-label="Send"
            disabled={!draft.trim() || responding}
            className="grid size-8 place-items-center rounded-full bg-foreground text-background transition-opacity disabled:opacity-40"
          >
            <ArrowUp className="size-4" />
          </button>
        </form>
      </AmbientBackdrop>

      <div className="flex justify-center gap-2" role="radiogroup" aria-label="Palette">
        {palettes.map((p) => (
          <button
            key={p.name}
            type="button"
            role="radio"
            aria-checked={p === palette}
            onClick={() => setPalette(p)}
            className="rounded-full border px-3 py-1 text-xs font-medium hover:bg-accent aria-checked:bg-foreground aria-checked:text-background"
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}
