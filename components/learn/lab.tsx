'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * Shared building blocks for the interactive Learn lessons.
 *
 * A lab renders its example inside a small same-origin iframe. The iframe is a real "screen": its
 * width is the `vw` the example sees (and what its media queries test), and its <html> font size is
 * the `rem`. So the numbers printed on the page are measured from real CSS, not simulated.
 */

// ---------------------------------------------------------------------------------------------------
// Iframe "screen"
// ---------------------------------------------------------------------------------------------------

const THEME_VARS = [
  'background',
  'foreground',
  'muted',
  'muted-foreground',
  'primary',
  'primary-foreground',
  'border',
  'destructive',
  'card',
] as const;

/** The site's theme colours and font, re-read whenever the theme class on <html> changes. */
export function useSiteTheme() {
  const [theme, setTheme] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    const read = () => {
      const root = getComputedStyle(document.documentElement);
      const next: Record<string, string> = { font: getComputedStyle(document.body).fontFamily };
      for (const name of THEME_VARS) next[name] = root.getPropertyValue(`--${name}`).trim();
      setTheme(next);
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

const FRAME_BASE_CSS = `
  html { overflow: hidden; }
  body { margin: 0; padding: 12px; font-family: var(--font), ui-sans-serif, system-ui, sans-serif; color: var(--foreground); background: var(--background); }
  code, .meta { font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; }
  .meta { color: var(--muted-foreground); }
`;

/**
 * True once the frame holds our example. Before that it can briefly be the initial about:blank
 * document, which also reports `readyState === 'complete'` but has none of the example's elements.
 */
function isExampleReady(doc: Document | null | undefined): doc is Document {
  return !!doc && doc.readyState === 'complete' && doc.documentElement.hasAttribute('data-lab-frame');
}

/** Sets the frame's root font size (its rem) and copies the site theme into it. */
function applyRoot(doc: Document, rootFontSize: number, theme: Record<string, string>) {
  doc.documentElement.style.fontSize = `${rootFontSize}px`;
  for (const [name, value] of Object.entries(theme)) doc.documentElement.style.setProperty(`--${name}`, value);
}

export type LabFrameProps = {
  title: string;
  /** Example HTML for the body. */
  body: string;
  /** Example CSS. Changing it reloads the frame. */
  css: string;
  /**
   * CSS swapped in place without reloading the frame, for values that change on every keystroke or
   * slider tick.
   */
  liveCss?: string;
  /** Screen width in px. Omit to fill the container. */
  width?: number;
  /** The <html> font size in px, which is what 1rem resolves to. */
  rootFontSize?: number;
  /** Runs after every layout change with the iframe's document, to measure and label things. */
  onLayout?: (doc: Document) => void;
  className?: string;
};

export function LabFrame({ title, body, css, liveCss, width, rootFontSize = 16, onLayout, className }: LabFrameProps) {
  const ref = React.useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = React.useState(0);
  const [height, setHeight] = React.useState(120);
  const theme = useSiteTheme();
  const onLayoutRef = React.useRef(onLayout);
  React.useEffect(() => {
    onLayoutRef.current = onLayout;
  });

  const srcDoc = React.useMemo(
    () =>
      `<!doctype html><html data-lab-frame><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${FRAME_BASE_CSS}${css}</style><style data-live></style></head><body>${body}</body></html>`,
    [body, css],
  );

  // A srcdoc frame can finish loading before React hydrates and attaches onLoad, so check on mount too.
  React.useEffect(() => {
    if (isExampleReady(ref.current?.contentDocument)) setLoaded((n) => n + 1);
  }, []);

  React.useEffect(() => {
    const doc = ref.current?.contentDocument;
    if (!loaded || !doc || !isExampleReady(doc)) return;
    applyRoot(doc, rootFontSize, theme);
    const live = doc.querySelector('style[data-live]');
    if (live) live.textContent = liveCss ?? '';

    const frame = requestAnimationFrame(() => {
      onLayoutRef.current?.(doc);
      // The body's own box, not the document's scrollHeight, which never drops below the frame's
      // current height and so would only ever let the frame grow.
      setHeight(Math.ceil(doc.body.getBoundingClientRect().height));
    });
    return () => cancelAnimationFrame(frame);
  }, [loaded, rootFontSize, width, theme, liveCss, onLayout]);

  return (
    <iframe
      ref={ref}
      title={title}
      srcDoc={srcDoc}
      onLoad={() => setLoaded((n) => n + 1)}
      // +2 for the frame's border, so the screen inside is exactly `width`.
      style={{ width: width === undefined ? '100%' : width + 2, height }}
      className={cn('block max-w-full rounded-lg border bg-background', className)}
    />
  );
}

// ---------------------------------------------------------------------------------------------------
// Chrome around a lab
// ---------------------------------------------------------------------------------------------------

export function Lab({
  title,
  children,
  controls,
}: {
  title: string;
  children: React.ReactNode;
  controls?: React.ReactNode;
}) {
  return (
    <figure className="not-prose my-6 overflow-hidden rounded-xl border bg-card text-card-foreground">
      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <span className="text-sm font-medium">{title}</span>
        {controls}
      </figcaption>
      <div className="p-4">{children}</div>
    </figure>
  );
}

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-md bg-muted p-0.5 text-xs">
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'rounded-[5px] px-2.5 py-1 font-medium text-muted-foreground transition-colors',
            option.value === value && 'bg-background text-foreground shadow-sm',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  className,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  className?: string;
}) {
  return (
    <label className={cn('flex items-center gap-2 text-xs text-muted-foreground', className)}>
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-28 accent-primary sm:w-40"
      />
      <span className="min-w-12 text-foreground tabular-nums">
        {value}
        {unit}
      </span>
    </label>
  );
}

/** Tracks an element's width so a slider can range up to it. */
export function useWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * A "screen width" slider bound to the container's width. Returns the slider element, the ref for
 * the container the frame lives in, and the chosen width.
 */
export function useScreenWidth(min = 280) {
  const [containerRef, containerWidth] = useWidth<HTMLDivElement>();
  const [screen, setScreen] = React.useState<number | null>(null);
  const max = Math.max(min + 40, containerWidth - 2); // minus the frame border
  const value = Math.min(screen ?? max, max);
  const slider = <Slider label="Screen width" value={value} min={min} max={max} unit="px" onChange={setScreen} />;
  return { containerRef, width: value, slider };
}

export const px = (value: number) => `${Math.round(value * 10) / 10}px`;
