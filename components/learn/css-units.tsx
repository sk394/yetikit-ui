'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * Interactive lessons for the "CSS units" guide.
 *
 * Every lab renders its example inside a small same-origin iframe. The iframe is a real "screen":
 * its width is the `vw` the example sees, and its <html> font size is the `rem`. So every number on
 * the page is measured from real CSS, not simulated.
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
function useSiteTheme() {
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
  return !!doc && doc.readyState === 'complete' && doc.documentElement.hasAttribute('data-unit-frame');
}

/** Sets the frame's root font size (its rem) and copies the site theme into it. */
function applyRoot(doc: Document, rootFontSize: number, theme: Record<string, string>) {
  doc.documentElement.style.fontSize = `${rootFontSize}px`;
  for (const [name, value] of Object.entries(theme)) doc.documentElement.style.setProperty(`--${name}`, value);
}

type UnitFrameProps = {
  title: string;
  /** Example HTML for the body. */
  body: string;
  /** Example CSS. */
  css: string;
  /** Screen width in px. Omit to fill the container. */
  width?: number;
  /** The <html> font size in px, which is what 1rem resolves to. */
  rootFontSize?: number;
  /** Runs after every layout change with the iframe's document, to measure and label things. */
  onLayout?: (doc: Document) => void;
  className?: string;
};

function UnitFrame({ title, body, css, width, rootFontSize = 16, onLayout, className }: UnitFrameProps) {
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
      `<!doctype html><html data-unit-frame><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${FRAME_BASE_CSS}${css}</style></head><body>${body}</body></html>`,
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

    const frame = requestAnimationFrame(() => {
      onLayoutRef.current?.(doc);
      setHeight(Math.ceil(doc.documentElement.scrollHeight));
    });
    return () => cancelAnimationFrame(frame);
  }, [loaded, rootFontSize, width, theme, onLayout]);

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
// Shared bits
// ---------------------------------------------------------------------------------------------------

function Lab({ title, children, controls }: { title: string; children: React.ReactNode; controls?: React.ReactNode }) {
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

function Segmented<T extends string | number>({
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
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md bg-muted p-0.5 text-xs">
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

/** Tracks an element's width so a slider can range up to it. */
function useWidth<T extends HTMLElement>() {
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

const px = (value: number) => `${Math.round(value * 10) / 10}px`;

// ---------------------------------------------------------------------------------------------------
// 1. px vs % vs vw
// ---------------------------------------------------------------------------------------------------

const WIDTH_CSS = `
  /* A plain block parent: a grid or flex parent would stretch to fit the 480px child and skew the %. */
  .parent { outline: 1.5px dashed var(--border); outline-offset: 4px; }
  .bar + .bar { margin-top: 10px; }
  .bar { box-sizing: border-box; height: 40px; border-radius: 6px; padding: 0 10px; display: flex; align-items: center;
         gap: 12px; white-space: nowrap; color: var(--primary-foreground); background: var(--primary); }
  .bar[data-overflow] { background: repeating-linear-gradient(135deg, var(--destructive) 0 8px, color-mix(in oklch, var(--destructive) 80%, black) 8px 16px); color: white; }
  .screen { margin-bottom: 14px; }
`;

const WIDTH_BODY = `
  <div class="meta screen">screen (the iframe) = <span data-screen></span> · dashed box = the parent</div>
  <div class="parent">
    <div class="bar" data-bar style="width: 480px"><code>width: 480px</code><code data-out style="opacity:.8"></code></div>
    <div class="bar" data-bar style="width: 100%"><code>width: 100%</code><code data-out style="opacity:.8"></code></div>
    <div class="bar" data-bar style="width: 90vw"><code>width: 90vw</code><code data-out style="opacity:.8"></code></div>
  </div>
`;

function measureWidths(doc: Document) {
  const screen = doc.documentElement.clientWidth;
  const screenLabel = doc.querySelector('[data-screen]');
  if (screenLabel) screenLabel.textContent = px(screen);
  doc.querySelectorAll<HTMLElement>('[data-bar]').forEach((bar) => {
    const rect = bar.getBoundingClientRect();
    const spill = rect.right - screen;
    bar.toggleAttribute('data-overflow', spill > 0.5);
    const out = bar.querySelector('[data-out]');
    if (out) out.textContent = `= ${px(rect.width)}${spill > 0.5 ? `, ${px(spill)} off-screen` : ''}`;
  });
}

export function UnitsWidthLab() {
  const [containerRef, containerWidth] = useWidth<HTMLDivElement>();
  const [screen, setScreen] = React.useState<number | null>(null);
  const max = Math.max(320, containerWidth - 2); // minus the frame border
  const value = Math.min(screen ?? max, max);

  return (
    <Lab
      title="Shrink the screen"
      controls={
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Screen width
          <input
            type="range"
            min={280}
            max={max}
            value={value}
            onChange={(event) => setScreen(Number(event.target.value))}
            className="w-32 accent-primary sm:w-48"
          />
          <span className="w-12 text-foreground tabular-nums">{value}px</span>
        </label>
      }
    >
      <div ref={containerRef}>
        <UnitFrame title="px, % and vw bars" body={WIDTH_BODY} css={WIDTH_CSS} width={value} onLayout={measureWidths} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        <strong className="text-foreground">px</strong> never changes, so it spills off a small screen.{' '}
        <strong className="text-foreground">%</strong> is a share of the parent.{' '}
        <strong className="text-foreground">vw</strong> is a share of the screen (1vw = 1% of its width), wherever
        the element sits.
      </p>
    </Lab>
  );
}

// ---------------------------------------------------------------------------------------------------
// 2. em vs rem when nested
// ---------------------------------------------------------------------------------------------------

const NEST_CSS = `
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .col > .meta { margin-bottom: 8px; }
  .level { border-inline-start: 2px solid var(--border); padding-inline-start: 8px; margin-top: 4px; }
  .em > .level, .em .level { border-color: color-mix(in oklch, var(--primary) 50%, transparent); }
  .row { display: flex; align-items: baseline; gap: 8px; line-height: 1.1; font-weight: 600; }
  /* The labels are fixed-size on purpose, so they don't grow with what they measure. */
  .row code { font-weight: 400; color: var(--muted-foreground); }
`;

function nested(unit: 'em' | 'rem', depth: number): string {
  let html = '';
  for (let i = depth; i >= 1; i--) {
    html = `<div class="level" style="font-size: 1.5${unit}"><div class="row">Aa <code data-fs></code></div>${html}</div>`;
  }
  return html;
}

function measureFontSizes(doc: Document) {
  doc.querySelectorAll<HTMLElement>('[data-fs]').forEach((label) => {
    const level = label.closest<HTMLElement>('.level');
    if (!level) return;
    const unit = level.closest('.em') ? 'em' : 'rem';
    label.textContent = `1.5${unit} = ${px(parseFloat(getComputedStyle(level).fontSize))}`;
  });
}

export function UnitsNestingLab() {
  const [depth, setDepth] = React.useState(3);
  const body = `
    <div class="meta" style="margin-bottom:12px">root font size = 16px</div>
    <div class="cols">
      <div class="col em"><div class="meta">em: relative to the parent</div>${nested('em', depth)}</div>
      <div class="col rem"><div class="meta">rem: relative to the root</div>${nested('rem', depth)}</div>
    </div>`;

  return (
    <Lab
      title="Nest it"
      controls={
        <Segmented
          label="Nesting depth"
          value={depth}
          onChange={setDepth}
          options={[1, 2, 3, 4].map((n) => ({ value: n, label: `${n} deep` }))}
        />
      }
    >
      <UnitFrame title="em and rem nested" body={body} css={NEST_CSS} onLayout={measureFontSizes} />
      <p className="mt-3 text-sm text-muted-foreground">
        Each level is <code>font-size: 1.5em</code> or <code>1.5rem</code>. The em column multiplies at every level
        (16 → 24 → 36 → 54), because each em is measured against its parent&apos;s already-enlarged size. The rem
        column stays at 24px however deep you go.
      </p>
    </Lab>
  );
}

// ---------------------------------------------------------------------------------------------------
// 3. The user's browser font size
// ---------------------------------------------------------------------------------------------------

const FONT_CSS = `
  .cards { display: grid; gap: 10px; }
  .card { border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px; }
  .card p { margin: 4px 0 0; line-height: 1.4; }
`;

const FONT_BODY = `
  <div class="cards">
    <div class="card"><code>font-size: 16px</code> <code class="meta" data-out></code>
      <p style="font-size: 16px" data-text>The quick brown fox jumps over the lazy dog.</p></div>
    <div class="card"><code>font-size: 1rem</code> <code class="meta" data-out></code>
      <p style="font-size: 1rem" data-text>The quick brown fox jumps over the lazy dog.</p></div>
  </div>
`;

function measureText(doc: Document) {
  doc.querySelectorAll<HTMLElement>('.card').forEach((card) => {
    const text = card.querySelector<HTMLElement>('[data-text]');
    const out = card.querySelector('[data-out]');
    if (text && out) out.textContent = `→ ${px(parseFloat(getComputedStyle(text).fontSize))}`;
  });
}

const BROWSER_SIZES = [
  { value: 12, label: 'Small' },
  { value: 16, label: 'Medium' },
  { value: 20, label: 'Large' },
  { value: 24, label: 'Very large' },
];

export function UnitsFontSizeLab() {
  const [browserSize, setBrowserSize] = React.useState(20);
  const [pinnedRoot, setPinnedRoot] = React.useState(false);

  return (
    <Lab
      title="Turn up the browser font size"
      controls={
        <Segmented label="Browser font size" value={browserSize} onChange={setBrowserSize} options={BROWSER_SIZES} />
      }
    >
      <UnitFrame
        title="px and rem text"
        body={FONT_BODY}
        css={FONT_CSS}
        rootFontSize={pinnedRoot ? 16 : browserSize}
        onLayout={measureText}
      />
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={pinnedRoot}
          onChange={(event) => setPinnedRoot(event.target.checked)}
          className="accent-primary"
        />
        The site sets <code>html {'{ font-size: 16px }'}</code>
      </label>
      <p className="mt-2 text-sm text-muted-foreground">
        These are the sizes in Chrome&apos;s <em>Settings → Appearance → Font size</em>; Medium is the 16px default.
        Rem text grows with the setting; pixel text ignores it. And pinning the root to pixels breaks rem too. If
        you want a different base size, use a percentage like <code>html {'{ font-size: 112.5% }'}</code>, which
        still scales with the user.
      </p>
    </Lab>
  );
}

// ---------------------------------------------------------------------------------------------------
// 4. The rule, and a picker for "what unit should I use here?"
// ---------------------------------------------------------------------------------------------------

const RULE = [
  { unit: 'rem', use: 'Text', why: 'Grows when the user turns up their font size.' },
  { unit: '%', use: 'Layouts', why: 'Takes a share of whatever box it lands in.' },
  { unit: 'vw', use: 'Full-screen sections', why: 'Sized by the screen, wherever it sits.' },
  { unit: 'px', use: 'Borders', why: 'A hairline should stay a hairline.' },
];

export function UnitsRule() {
  return (
    <div className="not-prose my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {RULE.map((item) => (
        <div key={item.unit} className="rounded-xl border bg-card p-4">
          <div className="font-mono text-2xl font-semibold text-primary">{item.unit}</div>
          <div className="mt-1 text-sm font-medium">for {item.use.toLowerCase()}</div>
          <p className="mt-1 text-sm text-muted-foreground">{item.why}</p>
        </div>
      ))}
    </div>
  );
}

type Choice = {
  id: string;
  sizing: string;
  unit: string;
  why: string;
  tailwind: string[];
  avoid: string;
};

const CHOICES: Choice[] = [
  {
    id: 'text',
    sizing: 'Font sizes',
    unit: 'rem',
    why: 'Text has to follow the reader’s browser font size. rem is the root size, which is exactly that setting.',
    tailwind: ['text-sm', 'text-base', 'text-2xl', 'text-[1.125rem]'],
    avoid: 'px text ignores the setting, which fails people who need bigger text.',
  },
  {
    id: 'spacing',
    sizing: 'Padding, margins and gaps',
    unit: 'rem',
    why: 'Spacing that grows with the text keeps the proportions when someone enlarges it, so nothing gets cramped.',
    tailwind: ['p-4', 'gap-6', 'mt-2', 'space-y-3'],
    avoid: 'px spacing stays tight while the text around it grows.',
  },
  {
    id: 'own-text',
    sizing: 'Spacing tied to the element’s own text (button padding, an icon beside a label)',
    unit: 'em',
    why: 'em follows the element’s own font size, so a size="lg" button or a larger heading gets proportionally bigger padding and icons without extra classes.',
    tailwind: ['px-[0.75em]', 'size-[1em]', 'gap-[0.5em]'],
    avoid: 'em for font sizes in nested components: it compounds at every level.',
  },
  {
    id: 'layout',
    sizing: 'Widths of columns, cards and images inside a layout',
    unit: '%',
    why: 'A share of the parent fits any container, from a sidebar to a full page, without knowing its size. Flexbox and grid (fr) do the same job.',
    tailwind: ['w-full', 'w-1/2', 'basis-1/3', 'grid-cols-[2fr_1fr]'],
    avoid: 'A fixed px width spills off a smaller screen.',
  },
  {
    id: 'max-width',
    sizing: 'Max width of a page or a block of text',
    unit: 'rem',
    why: 'A cap in rem still scales with the user’s font size, so the line length stays comfortable at any zoom.',
    tailwind: ['max-w-2xl', 'max-w-prose', 'max-w-[40rem]'],
    avoid: 'A px cap squeezes enlarged text into fewer, longer-feeling lines.',
  },
  {
    id: 'screen',
    sizing: 'Full-screen sections (a hero, a splash, a full-bleed band)',
    unit: 'vw / dvh',
    why: 'The section is sized by the screen, not by its parent. For heights use dvh, which follows mobile browser toolbars.',
    tailwind: ['w-screen', 'min-h-dvh', 'h-[60dvh]', 'text-[clamp(2rem,6vw,4rem)]'],
    avoid: '100vw on an ordinary block: it includes the scrollbar and causes sideways scrolling. Use w-full unless you’re breaking out.',
  },
  {
    id: 'borders',
    sizing: 'Borders, outlines, rings and shadows',
    unit: 'px',
    why: 'A 1px line should stay crisp at every size; scaling it with text makes chunky, blurry edges.',
    tailwind: ['border', 'border-2', 'ring-[3px]', 'outline-1'],
    avoid: 'rem borders that turn into 1.25px smudges at a larger font size.',
  },
  {
    id: 'breakpoints',
    sizing: 'Media query breakpoints',
    unit: 'rem',
    why: 'A rem breakpoint switches layouts when the text gets bigger, not just when the window gets smaller. Tailwind’s md is 48rem.',
    tailwind: ['sm:', 'md:', 'lg:', 'min-[50rem]:'],
    avoid: 'px breakpoints keep a 3-column layout while enlarged text overflows it.',
  },
];

export function UnitPicker() {
  const [selected, setSelected] = React.useState(CHOICES[0].id);
  const choice = CHOICES.find((item) => item.id === selected)!;

  return (
    <div className="not-prose my-6 grid overflow-hidden rounded-xl border bg-card md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div role="radiogroup" aria-label="What are you sizing?" className="flex flex-col border-b p-2 md:border-e md:border-b-0">
        <span className="px-2 pt-1 pb-2 text-xs font-medium text-muted-foreground">What are you sizing?</span>
        {CHOICES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={item.id === selected}
            onClick={() => setSelected(item.id)}
            className={cn(
              'flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-start text-sm transition-colors hover:bg-muted',
              item.id === selected && 'bg-muted font-medium',
            )}
          >
            <span>{item.sizing.split(' (')[0]}</span>
            <code className="shrink-0 text-xs text-muted-foreground">{item.unit}</code>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="flex flex-col gap-4 p-5">
        <div>
          <div className="text-xs text-muted-foreground">{choice.sizing}</div>
          <div className="mt-1 font-mono text-3xl font-semibold text-primary">{choice.unit}</div>
        </div>
        <p className="text-sm">{choice.why}</p>
        <div>
          <div className="mb-1.5 text-xs font-medium text-muted-foreground">In Tailwind</div>
          <div className="flex flex-wrap gap-1.5">
            {choice.tailwind.map((cls) => (
              <code key={cls} className="rounded-md border bg-background px-1.5 py-0.5 text-xs">
                {cls}
              </code>
            ))}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-destructive">Avoid: </span>
          {choice.avoid}
        </p>
      </div>
    </div>
  );
}
