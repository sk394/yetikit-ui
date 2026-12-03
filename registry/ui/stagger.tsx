import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * Staggers its children in with one CSS rule. No per-item delays, no `style={{ '--i': index }}`, no JS.
 *
 *   .stagger > * {
 *     animation: stagger-in .4s backwards;
 *     animation-delay: calc((sibling-index() - 1) * 100ms);
 *   }
 *
 * `sibling-index()` returns the element's position among its siblings (1, 2, 3…) right in CSS, so this
 * one rule staggers a list of any length, including items added later. `backwards` holds each item on
 * the keyframe's first frame (hidden) while it waits for its turn, so nothing flashes in early.
 *
 * Extras built on the same idea:
 *   - `reverse` counts from the end with `sibling-count() - sibling-index()`
 *   - `maxDelay` caps the wait with `min()`, so item 40 doesn't sit invisible for 4 seconds
 *   - `effect` picks the starting pose; one `stagger-in` keyframe reads it from CSS variables
 *
 * `sibling-index()` is very new. Where it isn't supported the delay rule is dropped and every item
 * animates in together, which is a fine fallback. Under `prefers-reduced-motion` nothing animates.
 *
 * The `stagger-in` keyframes ship with the registry item and are added to your CSS on install.
 */

export type StaggerEffect = 'fade-up' | 'fade' | 'scale' | 'slide' | 'blur';

// Each effect is just a starting pose for the shared keyframe.
const effects: Record<StaggerEffect, string> = {
  'fade-up': '[--stagger-y:0.75rem]',
  fade: '',
  scale: '[--stagger-scale:0.85]',
  slide: '[--stagger-x:-1rem]',
  blur: '[--stagger-blur:8px] [--stagger-y:0.25rem]',
};

type StaggerElement = 'div' | 'ul' | 'ol' | 'nav' | 'section' | 'span' | 'p' | 'h1' | 'h2' | 'h3';

export type StaggerProps = React.HTMLAttributes<HTMLElement> & {
  ref?: React.Ref<HTMLElement>;
  /** The element to render. Use `ul` / `ol` for lists, `span` or a heading for text. */
  as?: StaggerElement;
  /** Starting pose each child animates in from. */
  effect?: StaggerEffect;
  /** Gap between one child and the next, in ms. */
  delay?: number;
  /** Length of each child's animation, in ms. */
  duration?: number;
  /** Longest any child waits, in ms. Keeps long lists from crawling. */
  maxDelay?: number;
  /** Start from the last child instead of the first. */
  reverse?: boolean;
};

function Stagger({
  as = 'div',
  effect = 'fade-up',
  delay = 100,
  duration = 400,
  maxDelay = 1500,
  reverse = false,
  className,
  style,
  ...props
}: StaggerProps) {
  // Widened so one set of props types-checks against every tag in StaggerElement.
  const Component = as as React.ElementType;
  return (
    <Component
      data-slot="stagger"
      className={cn(
        // The whole trick: one rule on every direct child.
        '*:[animation:stagger-in_var(--stagger-duration)_var(--stagger-ease)_backwards]',
        reverse
          ? '*:[animation-delay:min(calc((sibling-count()_-_sibling-index())_*_var(--stagger-delay)),var(--stagger-max))]'
          : '*:[animation-delay:min(calc((sibling-index()_-_1)_*_var(--stagger-delay)),var(--stagger-max))]',
        'motion-reduce:*:[animation:none]',
        effects[effect],
        className,
      )}
      style={
        {
          '--stagger-delay': `${delay}ms`,
          '--stagger-duration': `${duration}ms`,
          '--stagger-max': `${maxDelay}ms`,
          '--stagger-ease': 'cubic-bezier(0.2, 0.8, 0.2, 1)',
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { Stagger };
