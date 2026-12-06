'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Lab, LabFrame, Segmented, Slider, px, useScreenWidth } from '@/components/learn/lab';

/*
 * Interactive lessons for the "clamp()" guide. The screen lab runs real CSS in an iframe "screen"
 * (see ./lab.tsx). The graph is drawn from the formula, and its sample text is sized by the
 * browser's own clamp() so the printed number is what CSS actually computed.
 */

const ROOT = 16;
const round = (value: number, digits = 3) => Math.round(value * 10 ** digits) / 10 ** digits;

// ---------------------------------------------------------------------------------------------------
// 1. px vs vw vs clamp on a shrinking screen
// ---------------------------------------------------------------------------------------------------

const SCREEN_CSS = `
  .row + .row { margin-top: 14px; padding-top: 12px; border-top: 1px dashed var(--border); }
  .row .meta { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
  .row h2 { margin: 0; line-height: 1.1; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; }
  .bad { color: var(--destructive); }
`;

const SAMPLES = [
  { css: '48px', note: 'fixed' },
  { css: '7vw', note: 'only the screen' },
  { css: 'clamp(1.75rem, 1rem + 4vw, 3rem)', note: 'best of both' },
];

const SCREEN_BODY = `
  <div class="meta" style="margin-bottom:12px">screen = <span data-screen></span></div>
  ${SAMPLES.map(
    (s) => `<div class="row"><div class="meta"><code>font-size: ${s.css}</code><span data-out></span></div>
            <h2 data-text style="font-size:${s.css}">Hello, Kathmandu</h2></div>`,
  ).join('')}
`;

function measureHeadlines(doc: Document) {
  const screen = doc.documentElement.clientWidth;
  const label = doc.querySelector('[data-screen]');
  if (label) label.textContent = px(screen);
  doc.querySelectorAll<HTMLElement>('.row').forEach((row) => {
    const text = row.querySelector<HTMLElement>('[data-text]');
    const out = row.querySelector<HTMLElement>('[data-out]');
    if (!text || !out) return;
    const size = parseFloat(getComputedStyle(text).fontSize);
    const overflow = text.scrollWidth > text.clientWidth + 1;
    const tooSmall = size < 20;
    out.textContent = `= ${px(size)}${overflow ? ' · cut off' : tooSmall ? ' · too small to read' : ''}`;
    out.className = overflow || tooSmall ? 'bad' : '';
    text.style.overflow = 'hidden';
  });
}

export function ClampScreenLab() {
  const { containerRef, width, slider } = useScreenWidth(300);
  return (
    <Lab title="One headline, three font sizes" controls={slider}>
      <div ref={containerRef}>
        <LabFrame title="px, vw and clamp headlines" body={SCREEN_BODY} css={SCREEN_CSS} width={width} onLayout={measureHeadlines} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Drag the screen narrow, then wide. <strong className="text-foreground">48px</strong> is fine on a laptop and
        runs off a phone. <strong className="text-foreground">7vw</strong> scales, but has no brakes: tiny on a phone,
        enormous on a big monitor. <strong className="text-foreground">clamp()</strong> scales with the screen and
        stops at a floor and a ceiling.
      </p>
    </Lab>
  );
}

// ---------------------------------------------------------------------------------------------------
// 2. The clamp graph
// ---------------------------------------------------------------------------------------------------

const X_MIN = 320;
const X_MAX = 1600;
const Y_MAX = 96;
const CHART = { w: 640, h: 280, left: 44, right: 16, top: 16, bottom: 34 };

const sx = (w: number) => CHART.left + ((w - X_MIN) / (X_MAX - X_MIN)) * (CHART.w - CHART.left - CHART.right);
const sy = (v: number) => CHART.top + (1 - Math.min(Math.max(v, 0), Y_MAX) / Y_MAX) * (CHART.h - CHART.top - CHART.bottom);
const wFromX = (x: number) => X_MIN + ((x - CHART.left) / (CHART.w - CHART.left - CHART.right)) * (X_MAX - X_MIN);

type ClampValues = { min: number; base: number; vw: number; max: number };

const preferredAt = (v: ClampValues, w: number) => v.base * ROOT + (v.vw * w) / 100;
const clampAt = (v: ClampValues, w: number) => Math.max(v.min * ROOT, Math.min(preferredAt(v, w), v.max * ROOT));

/** Where the preferred line crosses a flat value, or null if it never does in range. */
function crossing(v: ClampValues, target: number) {
  if (v.vw === 0) return null;
  return ((target - v.base * ROOT) * 100) / v.vw;
}

export function ClampGraphLab() {
  const [values, setValues] = React.useState<ClampValues>({ min: 2, base: 0.75, vw: 3.5, max: 3.5 });
  const [screen, setScreen] = React.useState(768);
  const sampleRef = React.useRef<HTMLParagraphElement>(null);
  const [computed, setComputed] = React.useState<number | null>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const dragging = React.useRef(false);

  const set = (key: keyof ClampValues) => (value: number) => setValues((v) => ({ ...v, [key]: value }));

  const cssValue = `clamp(${values.min}rem, ${values.base}rem + ${values.vw}vw, ${values.max}rem)`;
  const current = clampAt(values, screen);
  const winner =
    values.min > values.max
      ? 'min'
      : preferredAt(values, screen) <= values.min * ROOT
        ? 'min'
        : preferredAt(values, screen) >= values.max * ROOT
          ? 'max'
          : 'preferred';

  const low = crossing(values, values.min * ROOT);
  const high = crossing(values, values.max * ROOT);

  // Let the browser evaluate the real clamp(), with 1vw standing in as screen / 100 px.
  React.useEffect(() => {
    if (sampleRef.current) setComputed(parseFloat(getComputedStyle(sampleRef.current).fontSize));
  }, [values, screen]);

  const pointerToScreen = (event: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * CHART.w;
    setScreen(Math.round(Math.min(X_MAX, Math.max(X_MIN, wFromX(x)))));
  };

  const pathFor = (fn: (w: number) => number) => {
    const points: string[] = [];
    for (let w = X_MIN; w <= X_MAX; w += 8) points.push(`${sx(w).toFixed(1)},${sy(fn(w)).toFixed(1)}`);
    return `M${points.join('L')}`;
  };

  const region = (from: number | null, to: number | null) => {
    const a = Math.max(X_MIN, from ?? X_MIN);
    const b = Math.min(X_MAX, to ?? X_MAX);
    return b > a ? { x: sx(a), width: sx(b) - sx(a) } : null;
  };
  const ordered = values.min <= values.max && values.vw > 0;
  const minRegion = ordered ? region(null, low) : null;
  const prefRegion = ordered ? region(low, high) : null;
  const maxRegion = ordered ? region(high, null) : null;

  return (
    <Lab title="What clamp() does, drawn" controls={<code className="rounded-md bg-muted px-2 py-1 text-xs">font-size: {cssValue}</code>}>
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <Slider label="MIN" value={values.min} min={0.75} max={4} step={0.125} unit="rem" onChange={set('min')} className="justify-between" />
        <Slider label="MAX" value={values.max} min={1} max={6} step={0.125} unit="rem" onChange={set('max')} className="justify-between" />
        <Slider label="Preferred: rem part" value={values.base} min={0} max={3} step={0.125} unit="rem" onChange={set('base')} className="justify-between" />
        <Slider label="Preferred: vw part" value={values.vw} min={0} max={10} step={0.25} unit="vw" onChange={set('vw')} className="justify-between" />
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${CHART.w} ${CHART.h}`}
        className="mt-4 w-full touch-none select-none"
        role="img"
        aria-label={`Graph of ${cssValue} from ${X_MIN} to ${X_MAX}px screens`}
        onPointerDown={(event) => {
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          pointerToScreen(event);
        }}
        onPointerMove={(event) => dragging.current && pointerToScreen(event)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        style={{ cursor: 'ew-resize' }}
      >
        {/* Who wins, shaded */}
        {[
          { r: minRegion, label: 'MIN wins', tone: 'transparent' },
          { r: prefRegion, label: 'preferred wins', tone: 'color-mix(in oklch, var(--primary) 10%, transparent)' },
          { r: maxRegion, label: 'MAX wins', tone: 'transparent' },
        ].map(({ r, label, tone }) =>
          r ? (
            <g key={label}>
              <rect x={r.x} y={CHART.top} width={r.width} height={CHART.h - CHART.top - CHART.bottom} fill={tone} />
              {r.width > 70 ? (
                <text x={r.x + r.width / 2} y={CHART.top + 14} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                  {label}
                </text>
              ) : null}
            </g>
          ) : null,
        )}

        {/* Axes */}
        {[0, 16, 32, 48, 64, 80, 96].map((v) => (
          <g key={v}>
            <line x1={CHART.left} x2={CHART.w - CHART.right} y1={sy(v)} y2={sy(v)} className="stroke-border" strokeWidth={1} />
            <text x={CHART.left - 6} y={sy(v) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">
              {v}px
            </text>
          </g>
        ))}
        {[320, 640, 960, 1280, 1600].map((w) => (
          <text key={w} x={sx(w)} y={CHART.h - CHART.bottom + 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">
            {w}
          </text>
        ))}
        <text x={(CHART.left + CHART.w) / 2} y={CHART.h - 4} textAnchor="middle" className="fill-muted-foreground text-[10px]">
          screen width (px)
        </text>

        {/* The three inputs */}
        <line x1={CHART.left} x2={CHART.w - CHART.right} y1={sy(values.min * ROOT)} y2={sy(values.min * ROOT)} className="stroke-muted-foreground" strokeDasharray="4 4" />
        <line x1={CHART.left} x2={CHART.w - CHART.right} y1={sy(values.max * ROOT)} y2={sy(values.max * ROOT)} className="stroke-muted-foreground" strokeDasharray="4 4" />
        <path d={pathFor((w) => preferredAt(values, w))} fill="none" className="stroke-primary" strokeOpacity={0.45} strokeDasharray="6 4" strokeWidth={1.5} />
        <text x={CHART.w - CHART.right - 4} y={sy(values.min * ROOT) - 5} textAnchor="end" className="fill-muted-foreground text-[10px]">
          MIN {values.min}rem = {values.min * ROOT}px
        </text>
        <text x={CHART.w - CHART.right - 4} y={sy(values.max * ROOT) - 5} textAnchor="end" className="fill-muted-foreground text-[10px]">
          MAX {values.max}rem = {values.max * ROOT}px
        </text>

        {/* The result */}
        <path d={pathFor((w) => clampAt(values, w))} fill="none" className="stroke-primary" strokeWidth={3.5} strokeLinejoin="round" />

        {/* The screen marker */}
        <line x1={sx(screen)} x2={sx(screen)} y1={CHART.top} y2={CHART.h - CHART.bottom} className="stroke-foreground" strokeWidth={1} />
        <circle cx={sx(screen)} cy={sy(current)} r={6} className="fill-primary stroke-background" strokeWidth={2} />
        <text
          x={sx(screen) + (screen > 1300 ? -10 : 10)}
          y={sy(current) - 10}
          textAnchor={screen > 1300 ? 'end' : 'start'}
          className="fill-foreground text-[12px] font-semibold"
        >
          {round(current, 1)}px
        </text>
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <Slider label="Screen" value={screen} min={X_MIN} max={X_MAX} step={1} unit="px" onChange={setScreen} />
        <span className="text-xs text-muted-foreground">or drag on the graph</span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0 overflow-hidden rounded-lg border bg-background p-4">
          <p
            ref={sampleRef}
            className="truncate leading-tight font-bold tracking-tight"
            style={
              {
                '--vw': `${screen / 100}px`,
                fontSize: `clamp(${values.min}rem, calc(${values.base}rem + ${values.vw} * var(--vw)), ${values.max}rem)`,
              } as React.CSSProperties
            }
          >
            Headline
          </p>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            browser computed: {computed === null ? '…' : px(computed)} on a {screen}px screen
          </p>
        </div>
        <ol className="space-y-1.5 text-sm">
          <Step active={winner === 'min'} label="MIN" value={`${values.min * ROOT}px`} />
          <Step
            active={winner === 'preferred'}
            label="Preferred"
            value={`${values.base * ROOT} + ${values.vw} × ${screen / 100} = ${round(preferredAt(values, screen), 1)}px`}
          />
          <Step active={winner === 'max'} label="MAX" value={`${values.max * ROOT}px`} />
        </ol>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        {values.min > values.max ? (
          <>MIN is larger than MAX, so MIN always wins and nothing scales. Keep MIN ≤ MAX.</>
        ) : values.vw === 0 ? (
          <>With no vw in the preferred value, nothing depends on the screen: the line is flat.</>
        ) : (
          <>
            The text stays at the MIN below{' '}
            <strong className="text-foreground">{low !== null && low > 0 ? `${Math.round(low)}px` : 'every width'}</strong>{' '}
            screens, grows with the screen in between, and stops at the MAX above{' '}
            <strong className="text-foreground">{high !== null ? `${Math.round(high)}px` : '—'}</strong>. The thick
            line is always the middle of the three values.
          </>
        )}
      </p>
    </Lab>
  );
}

function Step({ active, label, value }: { active: boolean; label: string; value: string }) {
  return (
    <li
      className={cn(
        'flex items-baseline justify-between gap-3 rounded-md border px-3 py-1.5',
        active ? 'border-primary/50 bg-primary/10 font-medium' : 'text-muted-foreground',
      )}
    >
      <span>{label}</span>
      <span className="font-mono text-xs">{value}</span>
    </li>
  );
}

// ---------------------------------------------------------------------------------------------------
// 3. From "this size here, that size there" to a clamp()
// ---------------------------------------------------------------------------------------------------

function NumberField({
  label,
  value,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted-foreground">
      {label}
      <span className="flex items-center rounded-md border bg-background pe-2 focus-within:ring-2 focus-within:ring-ring/50">
        <input
          type="number"
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="w-full min-w-0 bg-transparent px-2 py-1.5 text-sm text-foreground tabular-nums outline-none"
        />
        <span>{suffix}</span>
      </span>
    </label>
  );
}

export function ClampCalculator() {
  const [minW, setMinW] = React.useState(360);
  const [maxW, setMaxW] = React.useState(1280);
  const [minF, setMinF] = React.useState(28);
  const [maxF, setMaxF] = React.useState(56);
  const [format, setFormat] = React.useState<'css' | 'tailwind'>('css');
  const [copied, setCopied] = React.useState(false);

  const valid = maxW > minW && minF > 0 && maxF > 0;
  const slope = valid ? (maxF - minF) / (maxW - minW) : 0;
  const intercept = minF - slope * minW;
  const vw = round(slope * 100, 4);
  const base = round(intercept / ROOT, 4);
  const lo = round(Math.min(minF, maxF) / ROOT, 4);
  const hi = round(Math.max(minF, maxF) / ROOT, 4);
  const preferred = base === 0 ? `${vw}vw` : `${base}rem ${vw < 0 ? '-' : '+'} ${Math.abs(vw)}vw`;
  const css = `clamp(${lo}rem, ${preferred}, ${hi}rem)`;
  const output = format === 'css' ? `font-size: ${css};` : `text-[${css.replace(/, /g, ',').replace(/ /g, '_')}]`;

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <Lab title="Make a clamp() from two sizes">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border p-3">
          <div className="mb-2 text-sm font-medium">On a small screen</div>
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="Screen" value={minW} onChange={setMinW} suffix="px" />
            <NumberField label="Font size" value={minF} onChange={setMinF} suffix="px" />
          </div>
        </div>
        <div className="rounded-lg border p-3">
          <div className="mb-2 text-sm font-medium">On a large screen</div>
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="Screen" value={maxW} onChange={setMaxW} suffix="px" />
            <NumberField label="Font size" value={maxF} onChange={setMaxF} suffix="px" />
          </div>
        </div>
      </div>

      {valid ? (
        <>
          <ol className="mt-4 space-y-2 text-sm">
            <li className="rounded-md bg-muted/50 px-3 py-2">
              <span className="font-medium">1. How fast it grows (the slope).</span>{' '}
              <span className="font-mono text-xs">
                ({maxF} − {minF}) ÷ ({maxW} − {minW}) = {round(slope, 4)}px per px of screen ={' '}
                <strong>{vw}vw</strong>
              </span>
            </li>
            <li className="rounded-md bg-muted/50 px-3 py-2">
              <span className="font-medium">2. Where the line starts (at a 0px screen).</span>{' '}
              <span className="font-mono text-xs">
                {minF} − {round(slope, 4)} × {minW} = {round(intercept, 2)}px = <strong>{base}rem</strong>
              </span>
            </li>
            <li className="rounded-md bg-muted/50 px-3 py-2">
              <span className="font-medium">3. Cap it at both sizes.</span>{' '}
              <span className="font-mono text-xs">
                MIN {Math.min(minF, maxF)}px = <strong>{lo}rem</strong>, MAX {Math.max(minF, maxF)}px ={' '}
                <strong>{hi}rem</strong>
              </span>
            </li>
          </ol>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Segmented
              label="Output"
              value={format}
              onChange={setFormat}
              options={[
                { value: 'css', label: 'CSS' },
                { value: 'tailwind', label: 'Tailwind' },
              ]}
            />
            <code className="min-w-0 flex-1 overflow-x-auto rounded-md border bg-background px-3 py-2 text-xs whitespace-nowrap">
              {output}
            </code>
            <button
              type="button"
              onClick={copy}
              className="rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Check: at {minW}px, {round(intercept, 2)} + {round(slope, 4)} × {minW} = {round(intercept + slope * minW, 1)}px;
            at {maxW}px it&apos;s {round(intercept + slope * maxW, 1)}px. Outside that range the MIN and MAX hold it still.
          </p>
        </>
      ) : (
        <p className="mt-4 text-sm text-destructive">The large screen has to be wider than the small one.</p>
      )}
    </Lab>
  );
}
