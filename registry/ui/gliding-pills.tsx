'use client';

import * as React from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cn } from '@/lib/utils';

/*
 * A soft pill that glides from link to link under your cursor, with no JavaScript measuring.
 *
 * The old way: listen for pointerenter, call getBoundingClientRect() on the link, write its
 * left / width into a transform. The new way is CSS anchor positioning:
 *
 *   1. whichever item is hovered (or focused, or active) gets `anchor-name: --pill`
 *   2. the container's ::before gets `position-anchor: --pill`
 *   3. its edges are `inset: anchor(top) anchor(right) anchor(bottom) anchor(left)`, so it sits
 *      exactly where the named item is
 *
 * Hover a different item and the anchor name jumps to it. The pill's edges are ordinary inset
 * values, so a plain `transition: inset` turns that jump into a glide. It works in any direction:
 * a row of links, a vertical list, a grid.
 *
 * When nothing is hovered the pill rests on the item marked `data-active` (an `active` item, or a
 * Base UI Tab, which sets it for you). With nothing to anchor to, it fades out.
 *
 * Each instance gets its own anchor name from useId, so several on one page don't fight. Browsers
 * without anchor positioning fall back to a plain hover background on each item.
 *
 * Theme it with CSS variables on the root:
 *   --pill-bg, --pill-radius, --pill-fg (text on the pill), --pill-item-fg (text off it), --pill-duration
 */

type GlidingPillsVariant = 'soft' | 'solid' | 'underline';

const variants: Record<GlidingPillsVariant, string> = {
  soft: '[--pill-top:anchor(top)] [--pill-bg:var(--color-muted)] [--pill-radius:var(--radius-md)] [--pill-fg:var(--color-foreground)] [--pill-item-fg:var(--color-muted-foreground)]',
  solid:
    '[--pill-top:anchor(top)] [--pill-bg:var(--color-primary)] [--pill-radius:9999px] [--pill-fg:var(--color-primary-foreground)] [--pill-item-fg:var(--color-muted-foreground)]',
  // Only the bottom 2px of the item: move the top edge down to just above anchor(bottom).
  underline:
    '[--pill-top:calc(anchor(bottom)_-_2px)] [--pill-bg:var(--color-foreground)] [--pill-radius:9999px] [--pill-fg:var(--color-foreground)] [--pill-item-fg:var(--color-muted-foreground)] not-supports-[anchor-name:--a]:[--pill-bg:var(--color-muted)]',
};

export type GlidingPillsProps = useRender.ComponentProps<'div'> & {
  /** How the pill is drawn. */
  variant?: GlidingPillsVariant;
};

function GlidingPills({ className, variant = 'soft', render, style, ...props }: GlidingPillsProps) {
  // Anchor names are global to the page, so give each instance its own.
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');

  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      {
        className: cn(
          'relative isolate flex [--pill-duration:400ms]',
          variants[variant],
          // Who carries the anchor name:
          //   the active item, at rest
          '[&_[data-pill-item][data-active]]:[anchor-name:var(--pill-anchor)] [&_[data-pill-item][data-active]]:text-(--pill-fg)',
          //   ...but not while another item is hovered or focused
          '[&:has([data-pill-item]:is(:hover,:focus-visible))_[data-pill-item][data-active]]:[anchor-name:none] [&:has([data-pill-item]:is(:hover,:focus-visible))_[data-pill-item][data-active]]:text-(--pill-item-fg)',
          //   the hovered or focused item always wins
          '[&_[data-pill-item]:is(:hover,:focus-visible)]:[anchor-name:var(--pill-anchor)]! [&_[data-pill-item]:is(:hover,:focus-visible)]:text-(--pill-fg)!',
          // The pill: the root's ::before, pinned to whichever item holds the name.
          "before:pointer-events-none before:absolute before:-z-10 before:content-['']",
          'before:[position-anchor:var(--pill-anchor)] before:[inset:var(--pill-top)_anchor(right)_anchor(bottom)_anchor(left)]',
          'before:rounded-(--pill-radius) before:bg-(--pill-bg)',
          // A plain transition on inset is the whole glide.
          'before:transition-[inset,opacity] before:duration-(--pill-duration) before:ease-[cubic-bezier(0.25,0.9,0.3,1)] motion-reduce:before:transition-[opacity]',
          // Hidden until there's something to sit on.
          'before:opacity-0 has-[[data-pill-item]:is(:hover,:focus-visible,[data-active])]:before:opacity-100',
          // No anchor positioning: no pill, items get their own hover background instead.
          'not-supports-[anchor-name:--a]:before:hidden',
          className,
        ),
        style: { '--pill-anchor': `--pill-${id}` } as React.CSSProperties,
      },
      { ...props, style },
    ),
    state: { slot: 'gliding-pills', variant },
  });
}

export type GlidingPillsItemProps = useRender.ComponentProps<'button'> & {
  /** Rest the pill here when nothing is hovered. Pair with `aria-current` or `aria-selected`. */
  active?: boolean;
};

function GlidingPillsItem({ className, active, render, ...props }: GlidingPillsItemProps) {
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>(
      {
        className: cn(
          'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-(--pill-radius) px-3 py-1.5 text-sm font-medium whitespace-nowrap text-(--pill-item-fg) outline-none select-none',
          'transition-colors duration-200 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50',
          '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
          'not-supports-[anchor-name:--a]:hover:bg-(--pill-bg) not-supports-[anchor-name:--a]:data-active:bg-(--pill-bg)',
          className,
        ),
        // Only set when true, so a render target like a Base UI Tab can set its own.
        ...(active ? { 'data-active': '' } : {}),
        'data-pill-item': '',
      } as React.ComponentProps<'button'>,
      props,
    ),
    state: { slot: 'gliding-pills-item' },
  });
}

export { GlidingPills, GlidingPillsItem };
