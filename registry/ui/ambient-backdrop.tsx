import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * Soft colour blobs that drift behind any content, and speed up when something happens.
 *
 * The performance trick: blur once, then only move it.
 *   1. One oversized pseudo-element (`::before`, `inset: -20%`) paints every blob as a stacked
 *      radial-gradient and is blurred with `filter: blur()`.
 *   2. The blur is never animated. Only `translate`, `rotate` and `scale` are, and those run on the
 *      compositor (GPU). The browser rasterises the blurred image once and then just moves that
 *      texture around, instead of re-blurring it 60 times a second.
 *
 * Speeding up uses a registered custom property:
 *   @property --ab-fast { syntax: '<number>'; inherits: true; initial-value: 0; }
 * The animation duration is `calc(duration - (duration - boostDuration) * --ab-fast)`. While boosted
 * `--ab-fast` is 1 with no transition; when the boost ends it transitions back to 0 with a delay of
 * `--ab-hold` (a 0s transition with a delay), so the blobs keep rushing for a moment after the
 * trigger. That delay only works because the property is registered; it needs no timers or JS.
 *
 * Boost it in any of these ways:
 *   - `boost` prop (e.g. while a response streams, or on every keystroke)
 *   - any descendant with `data-ambient-boost` while it is `:active` (a pressed Send button). CSS only.
 *   - `[--ab-fast:1]` from your own selectors
 *
 * The `ambient-drift` keyframes and the `@property --ab-fast` rule ship with the registry item and are
 * added to your CSS on install.
 */

export type AmbientBlob =
  | string
  | {
      /** Any CSS colour. Use alpha (`#60a5fa80`, `oklch(… / 0.5)`) to soften it. */
      color: string;
      /** Horizontal centre, in % of the layer. */
      x?: number;
      /** Vertical centre, in % of the layer. */
      y?: number;
      /** Where the blob fades to transparent, in % of the gradient. Default `35`. */
      size?: number;
    };

export type AmbientBackdropProps = React.ComponentProps<'div'> & {
  /** Blob colours, or blobs with their own position and size. Any number works. */
  colors?: AmbientBlob[];
  /** Speed the blobs up. They stay fast for `hold` ms after this goes back to false. */
  boost?: boolean;
  /** Freeze the blobs where they are. They're also frozen under `prefers-reduced-motion`. */
  paused?: boolean;
  /** One drift cycle when calm, in seconds. Default `9`. */
  duration?: number;
  /** One drift cycle while boosted, in seconds. Default `2`. */
  boostDuration?: number;
  /** How long the boost lingers after it ends, in ms. Default `2000`. */
  hold?: number;
  /** Blur radius in px. Default `60`. */
  blur?: number;
};

const DEFAULT_COLORS: AmbientBlob[] = ['#60a5fa', '#c084fc', '#f472b6'];

// Spread blobs around the layer when no position is given. Cycles past the fifth.
const POSITIONS: [number, number][] = [
  [30, 40],
  [70, 60],
  [55, 20],
  [20, 80],
  [85, 25],
];

function toGradients(blobs: AmbientBlob[]) {
  return blobs
    .map((blob, index) => {
      const { color, x, y, size = 35 } = typeof blob === 'string' ? { color: blob } : blob;
      const [dx, dy] = POSITIONS[index % POSITIONS.length];
      return `radial-gradient(circle at ${x ?? dx}% ${y ?? dy}%, ${color}, transparent ${size}%)`;
    })
    .join(', ');
}

function AmbientBackdrop({
  className,
  style,
  children,
  colors = DEFAULT_COLORS,
  boost = false,
  paused = false,
  duration,
  boostDuration,
  hold,
  blur,
  ...props
}: AmbientBackdropProps) {
  const vars: Record<string, string> = { '--ab-layers': toGradients(colors) };
  // Only set what was passed, so `[--ab-*:…]` classes keep working for everything else.
  if (duration !== undefined) vars['--ab-duration'] = `${duration}s`;
  if (boostDuration !== undefined) vars['--ab-boost-duration'] = `${boostDuration}s`;
  if (hold !== undefined) vars['--ab-hold'] = `${hold}ms`;
  if (blur !== undefined) vars['--ab-blur'] = `${blur}px`;

  return (
    <div
      data-slot="ambient-backdrop"
      data-boost={boost || undefined}
      data-paused={paused || undefined}
      className={cn(
        'group/ambient relative isolate',
        '[--ab-duration:9s] [--ab-boost-duration:2s] [--ab-hold:2s] [--ab-blur:60px] [--ab-overscan:20%]',
        // Where the blobs wander to at the end of each cycle (they alternate back).
        '[--ab-x:10%] [--ab-y:-8%] [--ab-rotate:25deg] [--ab-scale:1.2]',
        className,
      )}
      style={{ ...vars, ...style } as React.CSSProperties}
      {...props}
    >
      <div
        aria-hidden
        data-slot="ambient-backdrop-layer"
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] [contain:paint]',
          // The boost switch. Releasing waits --ab-hold, then snaps back (registered, so the delay applies).
          '[transition:--ab-fast_0s_var(--ab-hold)]',
          'group-data-boost/ambient:[--ab-fast:1] group-data-boost/ambient:transition-none',
          'group-has-[[data-ambient-boost]:active]/ambient:[--ab-fast:1] group-has-[[data-ambient-boost]:active]/ambient:transition-none',
          '[--ab-speed:calc(var(--ab-duration)_-_(var(--ab-duration)_-_var(--ab-boost-duration))_*_var(--ab-fast,0))]',
          // One oversized, blurred image. Blurred once, never re-blurred.
          "before:absolute before:-inset-(--ab-overscan) before:content-['']",
          'before:[background:var(--ab-layers)] before:blur-(--ab-blur)',
          'before:[will-change:translate,rotate,scale]',
          // Only compositor-friendly properties move.
          'before:animate-[ambient-drift_var(--ab-speed)_ease-in-out_infinite_alternate]',
          'group-data-paused/ambient:before:[animation-play-state:paused]',
          'motion-reduce:before:[animation-play-state:paused]',
        )}
      />
      {children}
    </div>
  );
}

export { AmbientBackdrop };
