import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A large app bar that shrinks as you scroll, with no scroll listener. CSS can see the scrollbar now.
 *
 * Every tutorial does this with `addEventListener('scroll', …)` and a class toggle. Here the animation
 * isn't on a clock, it's on the scrollbar:
 *
 *   .scroller { overflow-y: auto; scroll-timeline-name: --page; }   // optional: name the timeline
 *   .appbar {
 *     position: sticky; top: 0;
 *     height: 152px; display: grid; align-content: end;
 *     animation: header-collapse linear both;
 *     animation-timeline: --page;          // or scroll(): the nearest scroller
 *     animation-range: 0 100px;            // 0px scrolled = expanded, 100px = collapsed
 *   }
 *   @keyframes header-collapse { to { height: 64px; } }               // the collapsed state
 *
 * Scroll 50px and it's halfway; scroll back and it expands. The title and description ride the same
 * timeline, so everything moves together. Values are CSS variables set from props.
 *
 * Gated on `@supports (animation-timeline: scroll())`: without scroll timelines an animation with no
 * duration would jump straight to its last (collapsed) frame, so those browsers get a static, expanded
 * sticky header instead.
 *
 * The `header-collapse`, `header-title-collapse` and `header-fade-out` keyframes ship with the registry
 * item and are added to your CSS on install.
 */

// Longhands rather than the `animation` shorthand, which would reset `animation-timeline`.
// Each part adds its own `animation-name`, written out in full so Tailwind can find it.
const scrollDriven = [
  'supports-[animation-timeline:scroll()]:[animation-timing-function:linear]',
  'supports-[animation-timeline:scroll()]:[animation-fill-mode:both]',
  'supports-[animation-timeline:scroll()]:[animation-timeline:var(--header-timeline)]',
  'supports-[animation-timeline:scroll()]:[animation-range:0_var(--header-range)]',
];

export type CollapsingHeaderProps = React.ComponentProps<'header'> & {
  /** Height at the top of the page, in px. */
  expandedHeight?: number;
  /** Height once collapsed, in px. */
  collapsedHeight?: number;
  /** Pixels of scrolling it takes to go from expanded to collapsed. */
  range?: number;
  /** Title size at the top, in px. */
  titleSize?: number;
  /** Title size once collapsed, in px. */
  collapsedTitleSize?: number;
  /**
   * Which scrollbar drives it. `scroll()` (default) is the nearest scrolling ancestor, which is the page
   * unless the header sits inside an `overflow: auto` box. Pass a name like `--page` to follow a scroller
   * that has `scroll-timeline-name: --page`.
   */
  timeline?: string;
};

function CollapsingHeader({
  expandedHeight = 152,
  collapsedHeight = 64,
  range = 100,
  titleSize = 32,
  collapsedTitleSize = 22,
  timeline = 'scroll()',
  className,
  style,
  ...props
}: CollapsingHeaderProps) {
  return (
    <header
      data-slot="collapsing-header"
      className={cn(
        'sticky top-0 z-10 grid h-(--header-expanded) content-end bg-background px-4 pb-4',
        // Starts as a transparent line, ends as the border colour, so the divider fades in as it collapses.
        'shadow-[0_1px_0_0_transparent]',
        scrollDriven,
        'supports-[animation-timeline:scroll()]:[animation-name:header-collapse]',
        className,
      )}
      style={
        {
          '--header-expanded': `${expandedHeight}px`,
          '--header-collapsed': `${collapsedHeight}px`,
          '--header-range': `${range}px`,
          '--header-title': `${titleSize}px`,
          '--header-title-collapsed': `${collapsedTitleSize}px`,
          '--header-timeline': timeline,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

/** The heading. Shrinks from `titleSize` to `collapsedTitleSize` on the header's timeline. */
function CollapsingHeaderTitle({ className, ...props }: React.ComponentProps<'h1'>) {
  return (
    <h1
      data-slot="collapsing-header-title"
      className={cn(
        'truncate text-(length:--header-title) leading-tight font-semibold tracking-tight',
        scrollDriven,
        'supports-[animation-timeline:scroll()]:[animation-name:header-title-collapse]',
        className,
      )}
      {...props}
    />
  );
}

/** One line under the title that fades out and folds away as the header collapses. */
function CollapsingHeaderDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="collapsing-header-description"
      className={cn(
        // A fixed max-height (one line) so the fold can animate to 0.
        'max-h-[1.5em] truncate text-sm leading-[1.5em] text-muted-foreground',
        scrollDriven,
        'supports-[animation-timeline:scroll()]:[animation-name:header-fade-out]',
        className,
      )}
      {...props}
    />
  );
}

export { CollapsingHeader, CollapsingHeaderTitle, CollapsingHeaderDescription };
