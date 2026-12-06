import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A number that rolls like an odometer, in CSS only. No JavaScript runs in the browser, and it works as a
 * server component.
 *
 * Every digit is a window one line tall with a column of 0–9 behind it:
 *
 *        ┌───┐
 *        │ 0 │  ↑ translate: 0 calc(var(--d) * -1lh)
 *        │ … │
 *   ┌────┼───┼────┐
 *   │    │ 4 │    │  ← the window: height: 1lh; overflow: hidden
 *   └────┼───┼────┘
 *        │ … │
 *        │ 9 │
 *        └───┘
 *
 * Showing 4 means sliding the column up four lines. Changing the number changes `--d`, never any text,
 * and `transition: translate` with a spring `linear()` curve makes it overshoot and settle.
 *
 * Pass several values (`value={[19, 190]}`) and they are all rendered into the custom properties at
 * once. Any ancestor picks one by setting `--odometer-index`, from plain CSS:
 *
 *   .pricing:has(#yearly:checked) { --odometer-index: 1; }
 *
 * Each digit computes its position as a weighted sum, with a weight of 1 for the active value and 0 for
 * the rest: w_k = clamp(0, 1 - (i - k), 1) * clamp(0, 1 + (i - k), 1).
 *
 * Screen readers get the formatted number as text and never see the columns.
 */

export const ODOMETER_SPRING =
  'linear(0, 0.051, 0.18, 0.351, 0.536, 0.713, 0.866, 0.989, 1.077, 1.132, 1.159, 1.162, 1.149, 1.125, 1.096, 1.066, 1.038, 1.015, 0.996, 0.984, 0.977, 0.974, 0.974, 0.977, 0.981, 0.986, 0.991, 0.995, 0.999, 1.001, 1.003, 1.004, 1.004, 1.004, 1.004, 1.003, 1)';

const MAX_STATES = 10;

// Shared by every instance. React 19 hoists it to <head> once (deduped by href), also from server components.
// Layered so Tailwind utilities on the component still win.
const CSS = `@layer components {
.odometer {
  display: inline-flex;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.odometer-visual { display: inline-flex; }
.odometer-window {
  display: inline-block;
  height: 1lh;
  width: 1ch;
  overflow: hidden;
  text-align: center;
  transition: width calc(var(--odometer-duration, 800ms) * 0.6) ease;
}
.odometer-column {
  display: flex;
  flex-direction: column;
  translate: 0 calc(var(--d, 0) * -1lh);
  transition: translate var(--odometer-duration, 800ms) var(--odometer-ease, ${ODOMETER_SPRING}) var(--odometer-delay, 0ms);
}
.odometer-column > span { height: 1lh; }
@starting-style { .odometer-roll-in .odometer-column { translate: 0 0; } }
.odometer-text { display: inline-block; overflow: hidden; transition: max-width calc(var(--odometer-duration, 800ms) * 0.6) ease, opacity calc(var(--odometer-duration, 800ms) * 0.6) ease; }
.odometer-stack { display: inline-grid; }
.odometer-stack > span { grid-area: 1 / 1; text-align: end; transition: opacity calc(var(--odometer-duration, 800ms) * 0.5) ease; }
.odometer-sr {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
}
.odometer-sr:not([data-state="0"]) { display: none; }
${Array.from(
  { length: MAX_STATES - 1 },
  (_, i) =>
    `@container style(--odometer-index: ${i + 1}) { .odometer > .odometer-sr[data-state] { display: none; } .odometer > .odometer-sr[data-state="${i + 1}"] { display: inline; } }`,
).join('\n')}
@media (prefers-reduced-motion: reduce) {
  .odometer-column, .odometer-window, .odometer-text, .odometer-stack > span { transition: none; }
}
}`;

type Parsed = {
  prefix: string;
  int: string;
  /** Group separators, keyed by how many integer digits sit to their right. */
  groups: Map<number, string>;
  decimal: string;
  fraction: string;
  suffix: string;
  text: string;
};

function parse(value: number, formatter: Intl.NumberFormat): Parsed {
  const parsed: Parsed = { prefix: '', int: '', groups: new Map(), decimal: '', fraction: '', suffix: '', text: '' };
  const parts = formatter.formatToParts(value);
  const firstNumeric = parts.findIndex((p) => p.type === 'integer' || p.type === 'fraction' || p.type === 'decimal');
  let lastNumeric = -1;
  parts.forEach((p, i) => {
    if (p.type === 'integer' || p.type === 'fraction' || p.type === 'decimal' || p.type === 'group') lastNumeric = i;
  });
  const pendingGroups: { at: number; text: string }[] = [];
  parts.forEach((part, i) => {
    parsed.text += part.value;
    if (firstNumeric === -1 || i < firstNumeric) parsed.prefix += part.value;
    else if (i > lastNumeric) parsed.suffix += part.value;
    else if (part.type === 'integer') parsed.int += part.value;
    else if (part.type === 'group') pendingGroups.push({ at: parsed.int.length, text: part.value });
    else if (part.type === 'decimal') parsed.decimal = part.value;
    else if (part.type === 'fraction') parsed.fraction += part.value;
  });
  // Store each separator by digits-to-its-right so different lengths line up from the right.
  for (const group of pendingGroups) parsed.groups.set(parsed.int.length - group.at, group.text);
  return parsed;
}

/** `calc(q0 * w0 + q1 * w1 …)` for per-value quantities, or a plain number when they're all the same. */
function weighted(quantities: number[]): string {
  if (quantities.every((q) => q === quantities[0])) return String(quantities[0]);
  const terms = quantities.map((q, k) => (q ? `${q} * var(--_w${k})` : '')).filter(Boolean);
  return terms.length ? `calc(${terms.join(' + ')})` : '0';
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function Digit({ digits, delay }: { digits: (number | null)[]; delay?: string }) {
  const present = digits.map((d) => (d === null ? 0 : 1));
  const allPresent = present.every(Boolean);
  return (
    <span
      className="odometer-window"
      style={{
        ...(allPresent ? null : { width: `calc(${weighted(present)} * 1ch)` }),
        ...(delay ? { ['--odometer-delay' as string]: delay } : null),
      }}
    >
      <span className="odometer-column" style={{ ['--d' as string]: weighted(digits.map((d) => d ?? 0)) }}>
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </span>
    </span>
  );
}

/** A piece of text that may differ between values, or be missing from some of them. */
function Text({ texts }: { texts: string[] }) {
  const distinct = [...new Set(texts.filter(Boolean))];
  if (!distinct.length) return null;
  if (distinct.length === 1) {
    const text = distinct[0];
    if (texts.every((t) => t === text)) return <span className="odometer-text">{text}</span>;
    // Present in some values only: collapse its width to 0 in the others.
    const presence = weighted(texts.map((t) => (t ? 1 : 0)));
    return (
      <span className="odometer-text" style={{ maxWidth: `calc(${presence} * ${text.length + 0.5}em)`, opacity: presence }}>
        {text}
      </span>
    );
  }
  // Different text per value (`$` vs `-$`, `K` vs `M`): stack them and cross-fade.
  return (
    <span className="odometer-stack">
      {distinct.map((text) => (
        <span key={text} style={{ opacity: weighted(texts.map((t) => (t === text ? 1 : 0))) }}>
          {text}
        </span>
      ))}
    </span>
  );
}

export type OdometerProps = Omit<React.ComponentProps<'span'>, 'children'> & {
  /**
   * The number to show. Pass an array to render several values at once and switch between them from CSS
   * with `--odometer-index` (0 = first), e.g. monthly and yearly prices.
   */
  value: number | number[];
  /** Which value to show, when switching from React rather than CSS. Sets `--odometer-index`. */
  index?: number;
  /** `Intl.NumberFormat` options: currency, percent, compact notation, fraction digits… */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Length of one roll in ms. */
  duration?: number;
  /** Extra delay per digit, from the right, in ms. Makes digits land one after another. */
  stagger?: number;
  /** Roll up from 0 when the number first renders. */
  rollIn?: boolean;
};

function Odometer({
  value,
  index,
  format,
  locale,
  duration,
  stagger = 0,
  rollIn = false,
  className,
  style,
  ...props
}: OdometerProps) {
  const values = (Array.isArray(value) ? value : [value]).slice(0, MAX_STATES);
  // Latin digits so every digit maps onto the 0–9 column.
  const formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 0, ...format, numberingSystem: 'latn' });
  const states = values.map((v) => parse(v, formatter));

  const intLength = Math.max(...states.map((s) => s.int.length));
  const fractionLength = Math.max(...states.map((s) => s.fraction.length));
  const delay = (fromRight: number) => (stagger ? `${fromRight * stagger}ms` : undefined);

  const pieces: React.ReactNode[] = [<Text key="prefix" texts={states.map((s) => s.prefix)} />];

  // Integer digits, aligned from the right. Keyed by position from the right so that, when `value`
  // changes from React, the existing columns stay mounted and roll instead of being replaced.
  for (let r = intLength - 1; r >= 0; r--) {
    pieces.push(
      <Digit
        key={`i${r}`}
        digits={states.map((s) => (r < s.int.length ? Number(s.int[s.int.length - 1 - r]) : null))}
        delay={delay(r + fractionLength)}
      />,
    );
    if (r > 0) pieces.push(<Text key={`g${r}`} texts={states.map((s) => s.groups.get(r) ?? '')} />);
  }

  pieces.push(<Text key="decimal" texts={states.map((s) => s.decimal)} />);
  for (let f = 0; f < fractionLength; f++) {
    pieces.push(
      <Digit
        key={`f${f}`}
        digits={states.map((s) => (f < s.fraction.length ? Number(s.fraction[f]) : null))}
        delay={delay(fractionLength - 1 - f)}
      />,
    );
  }
  pieces.push(<Text key="suffix" texts={states.map((s) => s.suffix)} />);

  const weights: Record<string, string> = {};
  if (states.length > 1) {
    states.forEach((_, k) => {
      weights[`--_w${k}`] =
        `calc(clamp(0, 1 - (var(--odometer-index, 0) - ${k}), 1) * clamp(0, 1 + (var(--odometer-index, 0) - ${k}), 1))`;
    });
  }

  return (
    <span
      data-slot="odometer"
      className={cn('odometer', rollIn && 'odometer-roll-in', className)}
      style={{
        position: 'relative',
        ...(index !== undefined ? { ['--odometer-index' as string]: index } : null),
        ...(duration !== undefined ? { ['--odometer-duration' as string]: `${duration}ms` } : null),
        ...weights,
        ...style,
      }}
      {...props}
    >
      <style href="yetikit-odometer" precedence="default">
        {CSS}
      </style>
      {states.map((s, k) => (
        <span key={k} className="odometer-sr" data-state={k}>
          {s.text}
        </span>
      ))}
      <span className="odometer-visual" aria-hidden>
        {pieces}
      </span>
    </span>
  );
}

export { Odometer };
