import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A carousel with zero JavaScript, built on modern CSS:
 *
 *   - scroll-snap            the viewport is a flex row with `scroll-snap-type: x mandatory`
 *   - ::scroll-marker        every slide generates its own dot; `:target-current` marks the visible one
 *   - scroll-marker-group    collects those dots into one box after the viewport (`scroll-marker-group: after`)
 *   - ::scroll-button()      native prev / next buttons that disable themselves at either end
 *   - anchor positioning     the dots and buttons are placed over the viewport with `anchor()`
 *
 * Browsers without scroll markers (or scroll buttons) still get a working, swipeable scroll-snap row:
 * the scrollbar is only hidden when the native controls exist to replace it.
 *
 * `centerFocus` adds a scroll-driven "focus" effect: every slide snaps to the centre and runs the
 * `snap-focus` keyframes on a `view(inline)` timeline, so its progress follows where the slide is in the
 * viewport. At 0% and 100% (the edges) it's scaled down and faded; at 50% (the centre) it's full size.
 * Spacers before and after the slides let the first and last ones reach the centre too.
 *
 * Slides per view and the gap are CSS variables on the viewport, so they can be responsive:
 *   <SnapCarousel viewportClassName="[--slides:1] md:[--slides:2] lg:[--slides:3] [--gap:1.5rem]">
 */

export type SnapCarouselProps = React.ComponentProps<'div'> & {
  /** Show the native previous / next scroll buttons. */
  controls?: boolean;
  /** A dot for every slide: overlaid on the bottom edge, in the flow below the slides, or none. */
  indicators?: 'inside' | 'outside' | false;
  /** Classes for the scrolling viewport, e.g. `[--slides:2]` or `[--gap:2rem]`. */
  viewportClassName?: string;
  /**
   * Snap slides to the centre and scale them by position: the middle one is full size, the edges
   * shrink and fade. Pure CSS (`animation-timeline: view(inline)`). Pair it with a fractional
   * `--slides`, e.g. `[--slides:1.5]`, so the neighbours peek in.
   */
  centerFocus?: boolean;
};

function SnapCarousel({
  className,
  viewportClassName,
  controls = true,
  indicators = 'inside',
  centerFocus = false,
  children,
  ...props
}: SnapCarouselProps) {
  return (
    <div
      role="region"
      aria-roledescription="carousel"
      data-slot="snap-carousel"
      // Each carousel gets its own anchor name, so several can share a page.
      className={cn('relative [anchor-scope:--snap-carousel]', className)}
      {...props}
    >
      <div
        data-slot="snap-carousel-viewport"
        data-center-focus={centerFocus || undefined}
        tabIndex={0}
        className={cn(
          'flex gap-(--gap) overflow-x-auto overscroll-x-contain [--gap:1rem] [--slides:1]',
          'snap-x snap-mandatory scroll-smooth motion-reduce:scroll-auto',
          '[anchor-name:--snap-carousel]',
          'rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',

          indicators && [
            '[scroll-marker-group:after]',
            '[&::scroll-marker-group]:flex [&::scroll-marker-group]:items-center [&::scroll-marker-group]:gap-1.5',
          ],
          indicators === 'inside' && [
            // Pinned inside the bottom edge of the viewport, centred on it, as a frosted pill.
            '[&::scroll-marker-group]:absolute [&::scroll-marker-group]:[position-anchor:--snap-carousel]',
            '[&::scroll-marker-group]:[bottom:calc(anchor(bottom)_+_0.75rem)] [&::scroll-marker-group]:[justify-self:anchor-center]',
            '[&::scroll-marker-group]:rounded-full [&::scroll-marker-group]:bg-background/70 [&::scroll-marker-group]:px-2 [&::scroll-marker-group]:py-1.5',
            '[&::scroll-marker-group]:shadow-sm [&::scroll-marker-group]:backdrop-blur',
          ],
          // The group is generated as the viewport's next sibling, so it simply flows below it.
          indicators === 'outside' && '[&::scroll-marker-group]:mt-4 [&::scroll-marker-group]:justify-center',

          controls && [
            // Native buttons: content is "glyph / accessible name".
            "[&::scroll-button(inline-start)]:[content:'‹'_/_'Previous_slide']",
            "[&::scroll-button(inline-end)]:[content:'›'_/_'Next_slide']",
            '[&::scroll-button(*)]:absolute [&::scroll-button(*)]:[position-anchor:--snap-carousel] [&::scroll-button(*)]:[align-self:anchor-center]',
            '[&::scroll-button(inline-start)]:[inset-inline-start:calc(anchor(start)_+_0.75rem)]',
            '[&::scroll-button(inline-end)]:[inset-inline-end:calc(anchor(end)_+_0.75rem)]',
            '[&::scroll-button(*)]:grid [&::scroll-button(*)]:size-9 [&::scroll-button(*)]:place-items-center [&::scroll-button(*)]:pb-0.5',
            '[&::scroll-button(*)]:rounded-full [&::scroll-button(*)]:border [&::scroll-button(*)]:border-border [&::scroll-button(*)]:bg-background/80 [&::scroll-button(*)]:shadow-sm [&::scroll-button(*)]:backdrop-blur',
            '[&::scroll-button(*)]:text-2xl [&::scroll-button(*)]:leading-none [&::scroll-button(*)]:text-foreground [&::scroll-button(*)]:cursor-pointer',
            '[&::scroll-button(*)]:transition-[opacity,background-color]',
            '[&::scroll-button(*):not(:disabled):hover]:bg-accent',
            '[&::scroll-button(*):focus-visible]:outline-none [&::scroll-button(*):focus-visible]:ring-[3px] [&::scroll-button(*):focus-visible]:ring-ring/50',
            '[&::scroll-button(*):disabled]:cursor-default [&::scroll-button(*):disabled]:opacity-0',
          ],

          centerFocus && [
            '*:snap-center',
            // Spacers so the first and last slides can scroll to the centre:
            // half of what's left beside one slide, minus the gap the flex row adds next to them.
            'before:shrink-0 after:shrink-0',
            'before:basis-[max(0px,calc((100%_-_(100%_-_(var(--slides)_-_1)_*_var(--gap))_/_var(--slides))_/_2_-_var(--gap)))]',
            'after:basis-[max(0px,calc((100%_-_(100%_-_(var(--slides)_-_1)_*_var(--gap))_/_var(--slides))_/_2_-_var(--gap)))]',
            // Each slide scales by its position in the viewport. Longhands, so `animation` can't reset the timeline.
            // Gated on support: without scroll timelines the animation would sit at its 100% (shrunk) frame.
            'supports-[animation-timeline:view()]:*:[animation-name:snap-focus]',
            'supports-[animation-timeline:view()]:*:[animation-timing-function:linear]',
            'supports-[animation-timeline:view()]:*:[animation-fill-mode:both]',
            'supports-[animation-timeline:view()]:*:[animation-timeline:view(inline)]',
            'motion-reduce:*:[animation-name:none]',
          ],

          // Hide the scrollbar only where the native controls exist to replace it.
          (controls || indicators) &&
            'supports-[selector(::scroll-marker)]:[scrollbar-width:none] supports-[selector(::scroll-marker)]:[&::-webkit-scrollbar]:hidden',
          viewportClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export type SnapCarouselItemProps = React.ComponentProps<'div'>;

function SnapCarouselItem({ className, ...props }: SnapCarouselItemProps) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="snap-carousel-item"
      className={cn(
        'min-w-0 shrink-0 grow-0 snap-start',
        // Width of one slide: what's left after the gaps, split between `--slides`.
        'basis-[calc((100%_-_(var(--slides)_-_1)_*_var(--gap))_/_var(--slides))]',
        // The dot this slide contributes to the marker group.
        "[&::scroll-marker]:[content:''] [&::scroll-marker]:block [&::scroll-marker]:h-2 [&::scroll-marker]:w-2 [&::scroll-marker]:rounded-full",
        '[&::scroll-marker]:bg-foreground/30 [&::scroll-marker]:cursor-pointer',
        '[&::scroll-marker]:transition-[width,background-color] [&::scroll-marker]:duration-300',
        '[&::scroll-marker:hover]:bg-foreground/60',
        '[&::scroll-marker:target-current]:w-5 [&::scroll-marker:target-current]:bg-foreground',
        '[&::scroll-marker:focus-visible]:outline-2 [&::scroll-marker:focus-visible]:outline-offset-2 [&::scroll-marker:focus-visible]:outline-ring',
        className,
      )}
      {...props}
    />
  );
}

export { SnapCarousel, SnapCarouselItem };
