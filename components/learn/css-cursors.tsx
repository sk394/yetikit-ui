'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Lab, Segmented } from '@/components/learn/lab';

/*
 * Interactive lessons for the "CSS cursors" guide. Cursors only exist in the real page, so these
 * demos run in the docs page itself: hover, click and drag them.
 */

// ---------------------------------------------------------------------------------------------------
// Custom cursor images
// ---------------------------------------------------------------------------------------------------

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** A ringed dot. Its hotspot is the centre: 16 16. */
const RING_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="none" stroke="white" stroke-width="5"/><circle cx="16" cy="16" r="11" fill="none" stroke="#e0457b" stroke-width="2.5"/><circle cx="16" cy="16" r="3" fill="#e0457b" stroke="white" stroke-width="1.5"/></svg>`;
const RING_CURSOR = `${svgUrl(RING_SVG)} 16 16, crosshair`;

/** A pencil whose tip is the bottom-left corner: hotspot 3 29. */
const PENCIL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M3 29l2.5-8L22 4.5a2.1 2.1 0 0 1 3 0l2.5 2.5a2.1 2.1 0 0 1 0 3L11 26.5z" fill="#f5c542" stroke="#1f2937" stroke-width="2" stroke-linejoin="round"/><path d="M3 29l2.5-8 5.5 5.5z" fill="#1f2937"/></svg>`;

// ---------------------------------------------------------------------------------------------------
// 1. The gallery
// ---------------------------------------------------------------------------------------------------

type CursorInfo = {
  name: string;
  value: string;
  css: string;
  tailwind: string;
  use: string;
};

const CURSORS: CursorInfo[] = [
  { name: 'Link', value: 'pointer', css: 'pointer', tailwind: 'cursor-pointer', use: 'Something that navigates or acts when clicked: links, clickable cards.' },
  { name: 'Text', value: 'text', css: 'text', tailwind: 'cursor-text', use: 'Text you can select or type into. Inputs get it for free.' },
  { name: 'Help', value: 'help', css: 'help', tailwind: 'cursor-help', use: 'Hovering reveals an explanation: abbreviations, ⓘ icons with tooltips.' },
  { name: 'Loading', value: 'wait', css: 'wait', tailwind: 'cursor-wait', use: 'Busy, can’t interact yet. Use progress if the page is still usable.' },
  { name: 'Disabled', value: 'not-allowed', css: 'not-allowed', tailwind: 'cursor-not-allowed', use: 'The control exists but can’t be used right now.' },
  { name: 'Drag', value: 'grab', css: 'grab', tailwind: 'cursor-grab', use: 'Something you can pick up: cards, sliders, a map you can pan.' },
  { name: 'Dragging', value: 'grabbing', css: 'grabbing', tailwind: 'cursor-grabbing', use: 'While it’s held. Switch to it on pointer down.' },
  { name: 'Move', value: 'move', css: 'move', tailwind: 'cursor-move', use: 'Repositions freely in any direction: a layer in an editor, a window title bar.' },
  { name: 'Zoom', value: 'zoom-in', css: 'zoom-in', tailwind: 'cursor-zoom-in', use: 'Click to enlarge an image. zoom-out once it’s enlarged.' },
  { name: 'Resize', value: 'col-resize', css: 'col-resize', tailwind: 'cursor-col-resize', use: 'A divider that changes column widths. row-resize for heights.' },
  { name: 'Precise', value: 'crosshair', css: 'crosshair', tailwind: 'cursor-crosshair', use: 'Pixel-accurate picking: colour pickers, drawing, cropping.' },
  { name: 'Custom', value: 'url(…)', css: RING_CURSOR, tailwind: 'cursor-[url(/ring.svg)_16_16,auto]', use: 'Your own image. Always end with a keyword fallback.' },
];

export function CursorGallery() {
  return (
    <div className="not-prose my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CURSORS.map((cursor) => (
        <div
          key={cursor.name}
          style={{ cursor: cursor.css }}
          className="group flex flex-col gap-2 rounded-xl border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-primary/5"
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-medium">{cursor.name}</span>
            <code className="text-xs text-primary">{cursor.value}</code>
          </div>
          <p className="text-sm text-muted-foreground">{cursor.use}</p>
          <code className="mt-auto w-fit rounded-md border bg-background px-1.5 py-0.5 text-xs break-all">{cursor.tailwind}</code>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------
// 2. Cursors in context
// ---------------------------------------------------------------------------------------------------

function DemoCell({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2 rounded-lg border bg-background p-3', className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex flex-1 flex-col justify-center">{children}</div>
    </div>
  );
}

export function CursorBasicsDemo() {
  return (
    <Lab title="Link, text and help">
      <div className="grid gap-3 md:grid-cols-3">
        <DemoCell label="pointer">
          <p className="text-sm">
            Read the{' '}
            <a href="#" onClick={(event) => event.preventDefault()} className="font-medium text-primary underline underline-offset-4">
              installation guide
            </a>{' '}
            first.
          </p>
        </DemoCell>
        <DemoCell label="text">
          <p className="text-sm">Hover this sentence: the I-beam says you can select it.</p>
        </DemoCell>
        <DemoCell label="help">
          <p className="text-sm">
            Built with{' '}
            <abbr title="Cascading Style Sheets" className="cursor-help underline decoration-dotted underline-offset-4">
              CSS
            </abbr>{' '}
            and a{' '}
            <span title="Shows a hint on hover" className="inline-grid size-5 cursor-help place-items-center rounded-full border text-xs">
              ?
            </span>
          </p>
        </DemoCell>
      </div>
    </Lab>
  );
}

export function CursorLoadingDemo() {
  const [state, setState] = React.useState<'idle' | 'wait' | 'progress'>('idle');
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const run = (kind: 'wait' | 'progress') => {
    setState(kind);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 3000);
  };

  return (
    <Lab title="Loading: wait vs progress">
      <div
        style={{ cursor: state === 'idle' ? undefined : state }}
        className={cn('rounded-lg border bg-background p-4 transition-colors', state !== 'idle' && 'bg-muted/40')}
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => run('wait')}
            style={{ cursor: 'inherit' }}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
          >
            Save (blocks everything)
          </button>
          <button
            type="button"
            onClick={() => run('progress')}
            style={{ cursor: 'inherit' }}
            className="rounded-md border px-3 py-1.5 text-sm font-medium"
          >
            Sync in background
          </button>
        </div>
        <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
          {state === 'idle'
            ? 'Click a button, then keep your mouse over this box for 3 seconds.'
            : state === 'wait'
              ? 'cursor: wait — “hold on, nothing will respond”.'
              : 'cursor: progress — “working on it, but carry on”.'}
        </p>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        The cursor is set on the box and the buttons use <code>cursor: inherit</code>, so the whole area changes at
        once. A cursor alone isn&apos;t enough feedback: also disable the button or show a spinner, because touch
        screens don&apos;t have a cursor at all.
      </p>
    </Lab>
  );
}

export function CursorDisabledDemo() {
  return (
    <Lab title="Disabled: the pointer-events trap">
      <div className="grid gap-3 sm:grid-cols-2">
        <DemoCell label="disabled + pointer-events: none">
          <button
            type="button"
            disabled
            className="w-fit rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed"
          >
            Submit
          </button>
          <p className="mt-2 text-xs text-muted-foreground">
            Hover it: no ✕ cursor. The element ignores the mouse, so its cursor never shows.
          </p>
        </DemoCell>
        <DemoCell label="disabled + cursor: not-allowed">
          <button
            type="button"
            disabled
            className="w-fit rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground opacity-50 disabled:cursor-not-allowed"
          >
            Submit
          </button>
          <p className="mt-2 text-xs text-muted-foreground">Hover it: the ✕ explains why nothing happens.</p>
        </DemoCell>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Many component libraries (including shadcn&apos;s button) ship <code>disabled:pointer-events-none</code>. If you
        want the not-allowed cursor, drop it: a disabled <code>&lt;button&gt;</code> already ignores clicks.
      </p>
    </Lab>
  );
}

// ---------------------------------------------------------------------------------------------------
// Drag helpers
// ---------------------------------------------------------------------------------------------------

function useDragPosition(initial: { x: number; y: number }, boundsRef: React.RefObject<HTMLElement | null>) {
  const [pos, setPos] = React.useState(initial);
  const [dragging, setDragging] = React.useState(false);
  const start = React.useRef({ px: 0, py: 0, x: 0, y: 0 });

  const handlers = {
    onPointerDown(event: React.PointerEvent<HTMLElement>) {
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { px: event.clientX, py: event.clientY, x: pos.x, y: pos.y };
      setDragging(true);
    },
    onPointerMove(event: React.PointerEvent<HTMLElement>) {
      if (!dragging) return;
      const bounds = boundsRef.current?.getBoundingClientRect();
      const self = event.currentTarget.getBoundingClientRect();
      const maxX = bounds ? bounds.width - self.width : Infinity;
      const maxY = bounds ? bounds.height - self.height : Infinity;
      setPos({
        x: Math.min(maxX, Math.max(0, start.current.x + event.clientX - start.current.px)),
        y: Math.min(maxY, Math.max(0, start.current.y + event.clientY - start.current.py)),
      });
    },
    onPointerUp() {
      setDragging(false);
    },
    onPointerCancel() {
      setDragging(false);
    },
  };

  return { pos, dragging, handlers };
}

export function CursorDragDemo() {
  const boardRef = React.useRef<HTMLDivElement>(null);
  const card = useDragPosition({ x: 16, y: 24 }, boardRef);
  const layer = useDragPosition({ x: 220, y: 60 }, boardRef);

  return (
    <Lab title="Drag, dragging and move">
      <div
        ref={boardRef}
        className="relative h-56 touch-none overflow-hidden rounded-lg border bg-[radial-gradient(circle,var(--border)_1px,transparent_1px)] [background-size:16px_16px]"
      >
        <div
          {...card.handlers}
          style={{ transform: `translate(${card.pos.x}px, ${card.pos.y}px)` }}
          className={cn(
            'absolute top-0 left-0 w-44 rounded-lg border bg-card p-3 shadow-sm transition-shadow select-none',
            card.dragging ? 'cursor-grabbing shadow-lg' : 'cursor-grab',
          )}
        >
          <div className="text-sm font-medium">Task card</div>
          <code className="text-xs text-muted-foreground">{card.dragging ? 'cursor: grabbing' : 'cursor: grab'}</code>
        </div>
        <div
          {...layer.handlers}
          style={{ transform: `translate(${layer.pos.x}px, ${layer.pos.y}px)` }}
          className="absolute top-0 left-0 grid size-28 cursor-move place-items-center rounded-md border-2 border-dashed border-primary bg-primary/10 text-center select-none"
        >
          <div>
            <div className="text-sm font-medium">Shape</div>
            <code className="text-xs text-muted-foreground">cursor: move</code>
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        <code>grab</code> says &ldquo;you can pick this up&rdquo; and switches to <code>grabbing</code> on pointer down,
        like a closing hand. <code>move</code> (four arrows) is the editor convention: this object can be positioned
        anywhere.
      </p>
    </Lab>
  );
}

export function CursorResizeDemo() {
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [split, setSplit] = React.useState(35);
  const [dragging, setDragging] = React.useState(false);

  const onMove = (event: React.PointerEvent) => {
    if (!dragging || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    setSplit(Math.min(80, Math.max(20, ((event.clientX - rect.left) / rect.width) * 100)));
  };

  return (
    <Lab title="Resize a column">
      <div
        ref={boxRef}
        onPointerMove={onMove}
        onPointerUp={() => setDragging(false)}
        className={cn('flex h-40 touch-none overflow-hidden rounded-lg border select-none', dragging && 'cursor-col-resize')}
      >
        <div style={{ width: `${split}%` }} className="bg-muted/50 p-3 text-sm">
          <div className="font-medium">Sidebar</div>
          <div className="text-xs text-muted-foreground">{Math.round(split)}%</div>
        </div>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-valuenow={Math.round(split)}
          aria-valuemin={20}
          aria-valuemax={80}
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') setSplit((s) => Math.max(20, s - 5));
            if (event.key === 'ArrowRight') setSplit((s) => Math.min(80, s + 5));
          }}
          onPointerDown={(event) => {
            event.currentTarget.parentElement?.setPointerCapture(event.pointerId);
            setDragging(true);
          }}
          className={cn(
            'group relative w-3 shrink-0 cursor-col-resize outline-none',
            'before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-border',
            'hover:before:w-0.5 hover:before:bg-primary focus-visible:before:w-0.5 focus-visible:before:bg-primary',
            dragging && 'before:w-0.5 before:bg-primary',
          )}
        />
        <div className="flex-1 p-3 text-sm">
          <div className="font-medium">Content</div>
          <div className="text-xs text-muted-foreground">
            Hover the divider: <code>cursor: col-resize</code>
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        The divider is only 12px wide, so the cursor is what tells people it&apos;s there. While dragging, the cursor is
        also set on the whole box, so it doesn&apos;t flicker back when the mouse outruns the divider.
      </p>
    </Lab>
  );
}

export function CursorZoomDemo() {
  const [zoomed, setZoomed] = React.useState(false);
  const [origin, setOrigin] = React.useState('50% 50%');

  return (
    <Lab title="Zoom in, zoom out">
      <button
        type="button"
        aria-pressed={zoomed}
        aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setOrigin(`${((event.clientX - rect.left) / rect.width) * 100}% ${((event.clientY - rect.top) / rect.height) * 100}%`);
          setZoomed((z) => !z);
        }}
        className={cn('block h-56 w-full overflow-hidden rounded-lg border', zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in')}
      >
        <svg
          viewBox="0 0 640 224"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden
          style={{ transformOrigin: origin }}
          className={cn('size-full transition-transform duration-300', zoomed && 'scale-[3]')}
        >
          <defs>
            <linearGradient id="zoom-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7cc4f2" />
              <stop offset="1" stopColor="#e3f3fc" />
            </linearGradient>
          </defs>
          <rect width="640" height="224" fill="url(#zoom-sky)" />
          <circle cx="540" cy="52" r="22" fill="#fff6c9" />
          <path d="M0 224 L120 90 L190 150 L300 40 L420 160 L500 100 L640 210 L640 224 Z" fill="#5b6b82" />
          <path d="M300 40 L336 77 L318 72 L300 86 L284 70 L266 75 Z" fill="#fff" />
          <path d="M120 90 L146 119 L130 114 L118 124 L106 113 Z" fill="#fff" />
          <path d="M500 100 L526 121 L511 118 L499 126 L486 118 Z" fill="#fff" />
          <path d="M0 224 L80 170 L160 196 L260 150 L360 200 L460 168 L560 196 L640 180 L640 224 Z" fill="#e9eef5" />
          {/* A tiny yeti and a sign, only readable once zoomed */}
          <g transform="translate(402 176)">
            <ellipse cx="0" cy="0" rx="4.5" ry="6" fill="#fff" stroke="#94a3b8" strokeWidth="0.6" />
            <circle cx="0" cy="-7.5" r="3.2" fill="#fff" stroke="#94a3b8" strokeWidth="0.6" />
            <circle cx="-1.1" cy="-8" r="0.45" fill="#1f2937" />
            <circle cx="1.1" cy="-8" r="0.45" fill="#1f2937" />
            <line x1="10" y1="6" x2="10" y2="-6" stroke="#7c5a3c" strokeWidth="0.8" />
            <rect x="6" y="-11" width="22" height="6" rx="0.8" fill="#7c5a3c" />
            <text x="17" y="-6.8" textAnchor="middle" fontSize="3.6" fill="#fff" fontFamily="sans-serif">
              you found me
            </text>
          </g>
        </svg>
      </button>
      <p className="mt-3 text-sm text-muted-foreground">
        Something is hiding on the slope. Click near it to zoom in, click again to zoom out. The magnifier&apos;s + and − tell people what a click will do before they click.
      </p>
    </Lab>
  );
}

export function CursorCrosshairDemo() {
  const [point, setPoint] = React.useState<{ x: number; y: number } | null>(null);
  const [pins, setPins] = React.useState<{ x: number; y: number }[]>([]);

  const toPoint = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: Math.round(event.clientX - rect.left), y: Math.round(event.clientY - rect.top) };
  };

  return (
    <Lab
      title="Precise: crosshair"
      controls={
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {point ? `x ${point.x}, y ${point.y}` : 'move over the canvas'}
        </span>
      }
    >
      <div
        onPointerMove={(event) => setPoint(toPoint(event))}
        onPointerLeave={() => setPoint(null)}
        onPointerDown={(event) => setPins((p) => [...p.slice(-11), toPoint(event)])}
        className="relative h-48 cursor-crosshair touch-none overflow-hidden rounded-lg border bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:20px_20px]"
      >
        {point ? (
          <>
            <div className="pointer-events-none absolute inset-y-0 w-px bg-primary/40" style={{ left: point.x }} />
            <div className="pointer-events-none absolute inset-x-0 h-px bg-primary/40" style={{ top: point.y }} />
          </>
        ) : null}
        {pins.map((pin, i) => (
          <span
            key={i}
            className="pointer-events-none absolute size-2 -translate-1/2 rounded-full bg-primary ring-2 ring-background"
            style={{ left: pin.x, top: pin.y }}
          />
        ))}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Click to drop pins. The crosshair has no tip to guess at: its centre is the exact pixel, which is why colour
        pickers and crop tools use it.
      </p>
    </Lab>
  );
}

// ---------------------------------------------------------------------------------------------------
// 3. Custom cursors and the hotspot
// ---------------------------------------------------------------------------------------------------

type Hotspot = 'tip' | 'centre' | 'none';

const HOTSPOTS: Record<Hotspot, { label: string; coords: string; x: number; y: number }> = {
  tip: { label: '3 29 (the tip)', coords: ' 3 29', x: 3, y: 29 },
  centre: { label: '16 16 (the centre)', coords: ' 16 16', x: 16, y: 16 },
  none: { label: 'not given (0 0)', coords: '', x: 0, y: 0 },
};

export function CursorHotspotLab() {
  const [hotspot, setHotspot] = React.useState<Hotspot>('centre');
  const [hits, setHits] = React.useState<{ x: number; y: number; miss: number }[]>([]);
  const targetRef = React.useRef<HTMLDivElement>(null);
  const spot = HOTSPOTS[hotspot];
  const cursor = `${svgUrl(PENCIL_SVG)}${spot.coords}, auto`;

  const last = hits.at(-1);

  return (
    <Lab
      title="Aim the pencil tip at the dot and click"
      controls={
        <Segmented
          label="Hotspot"
          value={hotspot}
          onChange={(value) => {
            setHotspot(value);
            setHits([]);
          }}
          options={(Object.keys(HOTSPOTS) as Hotspot[]).map((key) => ({ value: key, label: HOTSPOTS[key].label }))}
        />
      }
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_14rem]">
        <div
          ref={targetRef}
          style={{ cursor }}
          onPointerDown={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const miss = Math.round(Math.hypot(x - rect.width / 2, y - rect.height / 2));
            setHits((h) => [...h.slice(-7), { x, y, miss }]);
          }}
          className="relative h-56 touch-none overflow-hidden rounded-lg border bg-background select-none"
        >
          <div className="pointer-events-none absolute top-1/2 left-1/2 size-16 -translate-1/2 rounded-full border-2 border-dashed border-primary/40" />
          <div className="pointer-events-none absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-full bg-primary" />
          {hits.map((hit, i) => (
            <span
              key={i}
              className={cn(
                'pointer-events-none absolute grid size-4 -translate-1/2 place-items-center text-xs leading-none font-bold',
                hit.miss <= 6 ? 'text-primary' : 'text-destructive',
              )}
              style={{ left: hit.x, top: hit.y }}
            >
              ×
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex items-center gap-3">
            <div className="relative size-16 shrink-0 rounded-md border bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:6px_6px]">
              {/* The 32×32 cursor image at 2×, with its hotspot marked. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`data:image/svg+xml,${encodeURIComponent(PENCIL_SVG)}`} alt="" className="size-16" />
              <span
                className="absolute size-2.5 -translate-1/2 rounded-full bg-destructive ring-2 ring-background"
                style={{ left: spot.x * 2, top: spot.y * 2 }}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              The red dot is where the browser thinks you&apos;re pointing.
            </span>
          </div>
          <div aria-live="polite" className="rounded-md bg-muted/50 px-3 py-2">
            {last ? (
              last.miss <= 6 ? (
                <span className="font-medium text-primary">Hit ({last.miss}px off)</span>
              ) : (
                <span className="font-medium text-destructive">Missed by {last.miss}px</span>
              )
            ) : (
              <span className="text-muted-foreground">No clicks yet</span>
            )}
          </div>
          <code className="text-xs break-all text-muted-foreground">cursor: url(pencil.svg){spot.coords}, auto;</code>
        </div>
      </div>
    </Lab>
  );
}
