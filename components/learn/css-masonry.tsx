'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Lab, LabFrame, Segmented, Slider, px, useScreenWidth } from '@/components/learn/lab';

/*
 * Interactive lessons for the "Masonry layouts" guide. Every wall below is real CSS running in an
 * iframe "screen" (see ./lab.tsx); heights, lane counts and overflow are measured from it.
 */

// ---------------------------------------------------------------------------------------------------
// Shared cards
// ---------------------------------------------------------------------------------------------------

/** Card heights, chosen to be uneven enough that row-based layouts leave holes. */
const HEIGHTS = [120, 70, 160, 95, 140, 60, 110, 170, 85, 130, 65, 150];

const CARD_CSS = `
  .card { box-sizing: border-box; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column;
          justify-content: space-between; gap: 4px; font-weight: 600;
          color: oklch(0.28 0.06 var(--h)); background: oklch(0.87 0.08 var(--h));
          border: 1.5px solid oklch(0.68 0.13 var(--h)); }
  .card .meta { color: inherit; opacity: .8; font-weight: 400; }
  /* Empty space shows as red stripes, so holes in a layout are easy to spot. */
  .wall { background: repeating-linear-gradient(135deg, transparent 0 6px, color-mix(in oklch, var(--destructive) 14%, transparent) 6px 12px);
          border-radius: 8px; }
  .stat { margin-bottom: 10px; }
  .stat b { color: var(--foreground); font-weight: 600; }
`;

/** Spreads hues around the wheel so neighbouring cards never match. */
const hue = (i: number) => (i * 137.5 + 20) % 360;

function card(i: number, height: number, note = '', extraStyle = '') {
  return `<div class="card" style="--h:${hue(i)};height:${height}px;${extraStyle}"><span>${i + 1}</span>${
    note ? `<span class="meta">${note}</span>` : ''
  }</div>`;
}

function measureWall(doc: Document) {
  const wall = doc.querySelector<HTMLElement>('.wall');
  const out = doc.querySelector('[data-height]');
  if (wall && out) out.textContent = px(wall.getBoundingClientRect().height);
}

// ---------------------------------------------------------------------------------------------------
// 1. Why grid and flex aren't masonry
// ---------------------------------------------------------------------------------------------------

type ProblemMode = 'grid' | 'flex' | 'columns';

const PROBLEM_CSS: Record<ProblemMode, string> = {
  grid: `.wall { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; align-items: start; }`,
  flex: `.wall { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start; }
         .card { flex: 1 1 calc((100% - 20px) / 3); }`,
  columns: `.wall { columns: 3; column-gap: 10px; }
            .card { break-inside: avoid; margin-bottom: 10px; }`,
};

const PROBLEM_CODE: Record<ProblemMode, string> = {
  grid: 'display: grid;\ngrid-template-columns: repeat(3, 1fr);',
  flex: 'display: flex;\nflex-wrap: wrap;',
  columns: 'columns: 3;\n/* on each card */\nbreak-inside: avoid;',
};

export function MasonryProblemLab() {
  const [mode, setMode] = React.useState<ProblemMode>('grid');
  const body = `<div class="meta stat">layout height = <b data-height></b></div>
    <div class="wall">${HEIGHTS.map((h, i) => card(i, h)).join('')}</div>`;

  return (
    <Lab
      title="Same 12 cards, three layouts"
      controls={
        <Segmented
          label="Layout"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'grid', label: 'grid' },
            { value: 'flex', label: 'flex-wrap' },
            { value: 'columns', label: 'masonry (columns)' },
          ]}
        />
      }
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_15rem]">
        <LabFrame title="Masonry problem" body={body} css={CARD_CSS + PROBLEM_CSS[mode]} onLayout={measureWall} />
        <pre className="h-fit rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed whitespace-pre-wrap">
          <code>{PROBLEM_CODE[mode]}</code>
        </pre>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        The red stripes are empty space. Grid and flex both work in <strong className="text-foreground">rows</strong>:
        every row is as tall as its tallest card, so shorter cards leave holes underneath. Masonry drops the rows and
        lets each column stack on its own, so the wall ends up shorter and the holes disappear.
      </p>
    </Lab>
  );
}

// ---------------------------------------------------------------------------------------------------
// 2. grid-template-areas: draw the layout as text
// ---------------------------------------------------------------------------------------------------

type AreaPreset = { id: string; label: string; rows: string[] };

const AREA_PRESETS: AreaPreset[] = [
  {
    id: 'bento',
    label: 'Bento',
    rows: ['photo photo quote stat', 'photo photo quote map', 'video note  note  map', 'video tag   chart chart'],
  },
  {
    id: 'page',
    label: 'Page',
    rows: ['header header header', 'nav    main   aside', 'nav    main   aside', 'footer footer footer'],
  },
  {
    id: 'empty',
    label: 'Empty cells',
    rows: ['logo .    .    menu', 'hero hero hero hero', '.    cta  cta  .'],
  },
  {
    id: 'card',
    label: 'Card',
    rows: ['media title', 'media meta', 'media actions'],
  },
];

type ParsedAreas = {
  grid: string[][];
  names: string[];
  columns: number;
  error: string | null;
};

const AREA_NAME = /^[a-zA-Z_][\w-]*$/;

/** Parses and checks a template the same way the browser does, so we can say why it's rejected. */
function parseAreas(text: string): ParsedAreas {
  const grid = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(/\s+/));
  const names: string[] = [];
  const columns = grid[0]?.length ?? 0;

  if (grid.length === 0) return { grid, names, columns, error: 'Write at least one row.' };

  for (const [r, row] of grid.entries()) {
    if (row.length !== columns) {
      return {
        grid,
        names,
        columns,
        error: `Row ${r + 1} has ${row.length} cells but row 1 has ${columns}. Every row needs the same number of cells.`,
      };
    }
    for (const cell of row) {
      if (/^\.+$/.test(cell)) continue;
      if (!AREA_NAME.test(cell)) return { grid, names, columns, error: `“${cell}” isn't a valid name. Use letters, digits, - and _.` };
      if (!names.includes(cell)) names.push(cell);
    }
  }

  for (const name of names) {
    let top = Infinity;
    let left = Infinity;
    let bottom = -1;
    let right = -1;
    grid.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (cell !== name) return;
        top = Math.min(top, r);
        bottom = Math.max(bottom, r);
        left = Math.min(left, c);
        right = Math.max(right, c);
      }),
    );
    for (let r = top; r <= bottom; r++) {
      for (let c = left; c <= right; c++) {
        if (grid[r][c] !== name) {
          return {
            grid,
            names,
            columns,
            error: `“${name}” isn't a rectangle (row ${r + 1}, column ${c + 1} is “${grid[r][c]}”). An area must fill a solid rectangle, so the browser throws the whole template away.`,
          };
        }
      }
    }
  }

  return { grid, names, columns, error: null };
}

/** Lines up the cells in columns, the way you'd write it by hand. */
function alignRows(grid: string[][]) {
  const widths = grid[0]?.map((_, c) => Math.max(...grid.map((row) => row[c]?.length ?? 0))) ?? [];
  return grid.map((row) => row.map((cell, c) => cell.padEnd(widths[c] ?? 0)).join(' ').trimEnd());
}

const areaHue = hue;

const AREAS_BREAKPOINT = 480;

const AREAS_CSS = `
  .layout { display: grid; gap: 8px; grid-auto-rows: minmax(56px, auto); }
  .area { border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; justify-content: space-between;
          color: oklch(0.25 0.05 var(--h)); background: oklch(0.86 0.09 var(--h));
          border: 1.5px solid oklch(0.65 0.14 var(--h)); font-weight: 600; min-width: 0; }
  .area .meta { color: inherit; opacity: .75; font-weight: 400; }
`;

export function GridAreasLab() {
  const [presetId, setPresetId] = React.useState(AREA_PRESETS[0].id);
  const [text, setText] = React.useState(AREA_PRESETS[0].rows.join('\n'));
  const { containerRef, width, slider } = useScreenWidth(300);
  const parsed = React.useMemo(() => parseAreas(text), [text]);

  const choosePreset = (id: string) => {
    const preset = AREA_PRESETS.find((p) => p.id === id)!;
    setPresetId(id);
    setText(preset.rows.join('\n'));
  };

  const wideRows = alignRows(parsed.grid);
  const narrowRows = parsed.names;
  const hueOf = (name: string) => areaHue(parsed.names.indexOf(name));

  // The body only changes when the set of names does; the template itself is live CSS.
  const body = React.useMemo(
    () =>
      `<div class="layout">${parsed.names
        .map(
          (name, i) =>
            `<div class="area" data-area style="grid-area:${name};--h:${areaHue(i)}"><span>${name}</span><span class="meta" data-size></span></div>`,
        )
        .join('')}</div>`,
    [parsed.names],
  );

  const liveCss = `
    .layout { grid-template-columns: repeat(${parsed.columns || 1}, 1fr);
              grid-template-areas: ${wideRows.map((row) => `"${row}"`).join(' ')}; }
    @media (max-width: ${AREAS_BREAKPOINT}px) {
      .layout { grid-template-columns: 1fr; grid-template-areas: ${narrowRows.map((row) => `"${row}"`).join(' ') || 'none'}; }
    }`;

  const narrow = width <= AREAS_BREAKPOINT;

  return (
    <Lab
      title="Draw the layout"
      controls={
        <Segmented
          label="Preset"
          value={presetId}
          onChange={choosePreset}
          options={AREA_PRESETS.map((p) => ({ value: p.id, label: p.label }))}
        />
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="areas-template" className="text-xs font-medium text-muted-foreground">
            Edit the template: one line per row, one word per cell, <code>.</code> for an empty cell
          </label>
          <textarea
            id="areas-template"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setPresetId('');
            }}
            spellCheck={false}
            rows={Math.max(4, parsed.grid.length + 1)}
            className={cn(
              'flex-1 resize-y rounded-lg border bg-background p-2.5 font-mono text-xs leading-relaxed text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              parsed.error && 'border-destructive',
            )}
          />
          {parsed.error ? (
            <p role="alert" className="text-xs text-destructive">
              {parsed.error}
            </p>
          ) : null}
        </div>
        <AreasCode
          active={!narrow}
          heading="Wide screens"
          columns={`repeat(${parsed.columns || 1}, 1fr)`}
          rows={wideRows}
          hueOf={hueOf}
        />
      </div>
      <div className="mt-4 mb-3 flex flex-wrap items-center justify-between gap-2">
        {slider}
        <span className="text-xs text-muted-foreground">Under {AREAS_BREAKPOINT}px the areas stack into one column.</span>
      </div>
      <div ref={containerRef}>
        <LabFrame
          title="grid-template-areas"
          body={body}
          css={AREAS_CSS}
          liveCss={liveCss}
          width={width}
          onLayout={measureAreas}
        />
      </div>
      <AreasCode
        active={narrow}
        heading={`@media (max-width: ${AREAS_BREAKPOINT}px)`}
        columns="1fr"
        rows={narrowRows}
        hueOf={hueOf}
        inline
        className="mt-3"
      />
      <p className="mt-3 text-sm text-muted-foreground">
        The template is a picture of the layout. Repeat a name to stretch that area across cells, give each item a
        matching <code>grid-area</code>, and the browser places it. To rearrange the page on a small screen you
        redraw the picture in a media query; the HTML doesn&apos;t change.
      </p>
    </Lab>
  );
}

function measureAreas(doc: Document) {
  doc.querySelectorAll<HTMLElement>('[data-area]').forEach((area) => {
    const rect = area.getBoundingClientRect();
    const out = area.querySelector('[data-size]');
    if (out) out.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
  });
}

function AreasCode({
  active,
  heading,
  columns,
  rows,
  hueOf,
  inline = false,
  className,
}: {
  active: boolean;
  heading: string;
  columns: string;
  rows: string[];
  hueOf: (name: string) => number;
  /** Writes every row on one line, for long single-column templates. */
  inline?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('rounded-lg border p-3 transition-opacity', active ? 'bg-muted/50' : 'opacity-50', className)}>
      <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
        <span>{heading}</span>
        {active ? <span className="font-medium text-primary">active</span> : null}
      </div>
      <pre className={cn('text-xs leading-relaxed', inline ? 'whitespace-pre-wrap' : 'overflow-x-auto')}>
        <code>
          {`grid-template-columns: ${columns};\ngrid-template-areas:${inline ? ' ' : '\n'}`}
          {rows.map((row, r) => (
            <React.Fragment key={r}>
              {inline ? '"' : '  "'}
              {row.split(/(\s+)/).map((token, t) =>
                token.trim() && !/^\.+$/.test(token) ? (
                  <span
                    key={t}
                    className="rounded-sm"
                    style={{ background: `oklch(0.86 0.09 ${hueOf(token)} / 0.55)` }}
                  >
                    {token}
                  </span>
                ) : (
                  token
                ),
              )}
              {r === rows.length - 1 ? '";' : '"'}
              {inline ? (r === rows.length - 1 ? '' : ' ') : '\n'}
            </React.Fragment>
          ))}
        </code>
      </pre>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------
// 3. Grid with row spans (and dense)
// ---------------------------------------------------------------------------------------------------

const ROW_UNIT = 10;
/** Cards 3 and 8 span two columns, which is what makes `dense` matter. */
const WIDE = new Set([2, 7]);

export function GridSpanLab() {
  const [rows, setRows] = React.useState<'auto' | 'span'>('span');
  const [flow, setFlow] = React.useState<'row' | 'row dense'>('row');

  const cards = HEIGHTS.map((h, i) => {
    const span = Math.ceil((h + ROW_UNIT) / ROW_UNIT);
    const cols = WIDE.has(i) ? 'grid-column: span 2;' : '';
    if (rows === 'auto') return card(i, h, WIDE.has(i) ? 'span 2 cols' : '', cols);
    return card(i, h, `row: span ${span}${WIDE.has(i) ? ' · 2 cols' : ''}`, `${cols}grid-row: span ${span};`);
  }).join('');

  const css =
    CARD_CSS +
    `.wall { display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 10px; align-items: start;
             grid-auto-flow: ${flow}; }` +
    (rows === 'auto'
      ? `.wall { row-gap: 10px; }`
      : `.wall { grid-auto-rows: ${ROW_UNIT}px;
                 background-image: repeating-linear-gradient(to bottom, transparent 0 ${ROW_UNIT - 1}px, color-mix(in oklch, var(--border) 80%, transparent) ${ROW_UNIT - 1}px ${ROW_UNIT}px); }`);

  const body = `<div class="meta stat">layout height = <b data-height></b></div><div class="wall">${cards}</div>`;

  return (
    <Lab
      title="Fake masonry with grid"
      controls={
        <div className="flex flex-wrap gap-2">
          <Segmented
            label="grid-auto-rows"
            value={rows}
            onChange={setRows}
            options={[
              { value: 'auto', label: 'rows: auto' },
              { value: 'span', label: `rows: ${ROW_UNIT}px + span` },
            ]}
          />
          <Segmented
            label="grid-auto-flow"
            value={flow}
            onChange={setFlow}
            options={[
              { value: 'row', label: 'flow: row' },
              { value: 'row dense', label: 'flow: row dense' },
            ]}
          />
        </div>
      }
    >
      <LabFrame title="Grid span masonry" body={body} css={css} onLayout={measureWall} />
      <p className="mt-3 text-sm text-muted-foreground">
        With <code>grid-auto-rows: {ROW_UNIT}px</code> the grid is cut into thin rows (the faint lines) and each card
        claims <code>grid-row: span N</code>, where N is its height divided by {ROW_UNIT}. That packs cards like
        masonry, but someone has to know every height, usually JavaScript measuring the content.{' '}
        <code>dense</code> lets later cards jump back into holes, which is why the numbers stop reading in order.
      </p>
    </Lab>
  );
}

// ---------------------------------------------------------------------------------------------------
// 4. CSS columns and break-inside
// ---------------------------------------------------------------------------------------------------

const QUOTES = [
  'Short one.',
  'A card with a little more to say, so it runs to a few lines.',
  'Masonry stacks cards in columns, so every column ends at its own height.',
  'Tiny.',
  'A longer card again. Columns flow content from the bottom of one column to the top of the next, the same way a newspaper does, which is why a card can get cut in half.',
  'Medium length card with two lines.',
  'Reading order runs down the first column, then the second.',
  'One more.',
  'break-inside: avoid tells the browser to move the whole card to the next column instead of splitting it.',
  'The end.',
];

const COLUMNS_CSS = `
  .wall { column-gap: 12px; column-rule: 1px dashed var(--border); }
  .note { margin: 0 0 12px; border: 1.5px solid color-mix(in oklch, var(--primary) 60%, var(--border)); border-radius: 8px;
          padding: 8px 10px; font-size: 14px; line-height: 1.4; background: color-mix(in oklch, var(--primary) 8%, var(--background)); }
  .note b { display: inline-grid; place-items: center; min-width: 20px; height: 20px; margin-right: 6px; border-radius: 99px;
            font-size: 12px; background: var(--primary); color: var(--primary-foreground); }
`;

export function ColumnsLab() {
  const [columns, setColumns] = React.useState('3');
  const [avoid, setAvoid] = React.useState(false);
  const { containerRef, width, slider } = useScreenWidth(300);

  const body = `<div class="wall">${QUOTES.map((q, i) => `<p class="note"><b>${i + 1}</b>${q}</p>`).join('')}</div>`;
  const liveCss = `.wall { columns: ${columns}; } .note { break-inside: ${avoid ? 'avoid' : 'auto'}; }`;

  return (
    <Lab
      title="columns + break-inside"
      controls={
        <div className="flex flex-wrap gap-2">
          <Segmented
            label="columns"
            value={columns}
            onChange={setColumns}
            options={[
              { value: '2', label: '2' },
              { value: '3', label: '3' },
              { value: '4', label: '4' },
              { value: '12rem', label: '12rem' },
            ]}
          />
          <Segmented
            label="break-inside"
            value={avoid ? 'avoid' : 'auto'}
            onChange={(v) => setAvoid(v === 'avoid')}
            options={[
              { value: 'auto', label: 'break-inside: auto' },
              { value: 'avoid', label: 'break-inside: avoid' },
            ]}
          />
        </div>
      }
    >
      <div className="mb-3">{slider}</div>
      <div ref={containerRef}>
        <LabFrame title="CSS columns" body={body} css={COLUMNS_CSS} liveCss={liveCss} width={width} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        With <code>break-inside: auto</code> a card that reaches the bottom of a column is cut and continues at the
        top of the next one (look for a card missing its bottom or top border). <code>avoid</code> keeps each card
        whole. Try <code>columns: 12rem</code> and drag the screen: it means &ldquo;as many columns as fit, each at
        least 12rem&rdquo;, so it&apos;s responsive without a media query.
      </p>
    </Lab>
  );
}

// ---------------------------------------------------------------------------------------------------
// 5. Flex column wrap + order
// ---------------------------------------------------------------------------------------------------

const FLEX_GAP = 10;

/** Height of the tallest column when cards are dealt round-robin into 3 columns. */
const FLEX_HEIGHT = 1 + Math.max(
  ...[0, 1, 2].map((col) =>
    HEIGHTS.filter((_, i) => i % 3 === col).reduce((sum, h) => sum + h + FLEX_GAP, 0),
  ),
);

export function FlexOrderLab() {
  const [useOrder, setUseOrder] = React.useState(true);

  const css =
    CARD_CSS +
    `.wall { display: flex; flex-flow: column wrap; height: ${FLEX_HEIGHT}px; margin: 0 -5px; }
     .slot { box-sizing: border-box; width: 33.333%; padding: 0 5px ${FLEX_GAP}px; }` +
    (useOrder
      ? `.slot:nth-child(3n+1) { order: 1; }
         .slot:nth-child(3n+2) { order: 2; }
         .slot:nth-child(3n)   { order: 3; }
         /* Two invisible full-height items force the column breaks. */
         .wall::before, .wall::after { content: ""; flex-basis: 100%; width: 0; order: 2; }`
      : '');

  const body = `<div class="meta stat">container height = <b>${FLEX_HEIGHT}px</b> · <b data-off></b></div>
    <div class="wall">${HEIGHTS.map(
      (h, i) =>
        `<div class="slot" style="height:${h + FLEX_GAP}px">${card(i, h, useOrder ? `order: ${(i % 3) + 1}` : '')}</div>`,
    ).join('')}</div>`;

  return (
    <Lab
      title="Flex columns, reordered"
      controls={
        <Segmented
          label="order"
          value={useOrder ? 'on' : 'off'}
          onChange={(v) => setUseOrder(v === 'on')}
          options={[
            { value: 'off', label: 'no order' },
            { value: 'on', label: 'order + breaks' },
          ]}
        />
      }
    >
      <LabFrame title="Flex column masonry" body={body} css={css} onLayout={measureFlexOverflow} />
      <p className="mt-3 text-sm text-muted-foreground">
        <code>flex-flow: column wrap</code> fills one column top to bottom, then wraps to the next, but only if the
        container has a fixed height. Without help the cards read down the columns and the last ones can wrap off the
        edge. The <code>order</code> trick deals cards out like playing cards (1, 2, 3, 1, 2, 3…), so they read left
        to right, and two invisible <code>flex-basis: 100%</code> items force the column breaks.
      </p>
    </Lab>
  );
}

function measureFlexOverflow(doc: Document) {
  const wall = doc.querySelector<HTMLElement>('.wall');
  const out = doc.querySelector('[data-off]');
  if (!wall || !out) return;
  // A card that starts past the wall's right edge has wrapped into a column that doesn't fit.
  const edge = wall.getBoundingClientRect().right;
  const off = [...wall.querySelectorAll<HTMLElement>('.slot')].filter(
    (slot) => slot.getBoundingClientRect().left >= edge - 1,
  ).length;
  out.textContent = off ? `${off} card${off === 1 ? '' : 's'} wrapped off the edge` : 'every card fits';
  (out as HTMLElement).style.color = off ? 'var(--destructive)' : '';
}

// ---------------------------------------------------------------------------------------------------
// 6. Native masonry: display: grid-lanes
// ---------------------------------------------------------------------------------------------------

const LANES_CSS =
  CARD_CSS +
  `.wall { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--min), 1fr)); gap: 10px; align-items: start; }
   @supports (display: grid-lanes) {
     .wall { display: grid-lanes; }
   }`;

const noopSubscribe = () => () => {};

export function GridLanesLab() {
  const [min, setMin] = React.useState(130);
  // null during SSR; the real answer once we're in the browser.
  const supported = React.useSyncExternalStore<boolean | null>(
    noopSubscribe,
    () => CSS.supports('display', 'grid-lanes'),
    () => null,
  );
  const [lanes, setLanes] = React.useState(0);

  const body = `<div class="meta stat">layout height = <b data-height></b></div>
    <div class="wall">${HEIGHTS.map((h, i) => card(i, h)).join('')}</div>`;

  const onLayout = React.useCallback((doc: Document) => {
    measureWall(doc);
    const lefts = new Set(
      [...doc.querySelectorAll<HTMLElement>('.card')].map((el) => Math.round(el.getBoundingClientRect().left)),
    );
    setLanes(lefts.size);
  }, []);

  return (
    <Lab
      title="display: grid-lanes"
      controls={<Slider label="Lane min width" value={min} min={90} max={260} step={10} unit="px" onChange={setMin} />}
    >
      <div
        className={cn(
          'mb-3 rounded-lg border px-3 py-2 text-sm',
          supported ? 'border-primary/40 bg-primary/5' : 'bg-muted/50 text-muted-foreground',
        )}
      >
        {supported === null
          ? 'Checking your browser…'
          : supported
            ? 'Your browser supports display: grid-lanes, so this is real native masonry.'
            : 'Your browser doesn’t support display: grid-lanes yet, so @supports falls back to a plain grid (with holes). Open this page in a browser with grid-lanes to see the difference.'}
        {lanes ? <span className="ms-1 text-muted-foreground">({lanes} lanes)</span> : null}
      </div>
      <LabFrame title="Grid lanes" body={body} css={LANES_CSS} liveCss={`.wall { --min: ${min}px; }`} onLayout={onLayout} />
      <p className="mt-3 text-sm text-muted-foreground">
        Grid lanes are the native version: you define columns exactly as you would for a grid, and each card drops
        into whichever lane is currently shortest. No fixed heights, no JavaScript, and the order stays roughly left
        to right.
      </p>
    </Lab>
  );
}
