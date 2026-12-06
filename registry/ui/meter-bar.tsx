import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A gauge that is just a native <meter> element, styled with Tailwind.
 *
 * <meter> is for a measurement within a known range (disk usage, a score, battery), not task
 * progress. Give it `low`, `high` and `optimum`, and the browser decides whether the current value
 * is in the good, okay or bad band. Each band is its own pseudo-element, so we only colour them:
 *
 *   Chromium / Safari   ::-webkit-meter-optimum-value | ::-webkit-meter-suboptimum-value | ::-webkit-meter-even-less-good-value
 *   Firefox             :-moz-meter-optimum / :-moz-meter-sub-optimum / :-moz-meter-sub-sub-optimum on ::-moz-meter-bar
 *
 * Motion is all CSS: the fill grows in with the `bar-fill` keyframes, value changes transition the
 * fill's width, and both stop under `prefers-reduced-motion`.
 *
 * The keyframes ship with the registry item and are added to your CSS on install.
 */

type MeterBarSize = 'sm' | 'default' | 'lg';

const sizes: Record<MeterBarSize, string> = {
  // `height: 100%` doesn't resolve on the WebKit track, so each size sets it explicitly.
  sm: 'h-1 [&::-webkit-meter-bar]:h-1',
  default: 'h-2 [&::-webkit-meter-bar]:h-2',
  lg: 'h-3 [&::-webkit-meter-bar]:h-3',
};

export type MeterBarProps = React.ComponentProps<'meter'> & {
  size?: MeterBarSize;
};

function MeterBar({ className, min = 0, max = 100, size = 'default', ...props }: MeterBarProps) {
  return (
    <meter
      data-slot="meter-bar"
      min={min}
      max={max}
      className={cn(
        'block w-full appearance-none overflow-hidden rounded-full border-0 bg-secondary',
        sizes[size],
        // Chromium / Safari: drop the native gradient track, colour each band.
        '[&::-webkit-meter-bar]:rounded-full [&::-webkit-meter-bar]:border-0 [&::-webkit-meter-bar]:bg-none [&::-webkit-meter-bar]:bg-transparent',
        // Every band's fill grows in and transitions its width. Written out in full so Tailwind can find them.
        '[&::-webkit-meter-optimum-value]:rounded-full [&::-webkit-meter-optimum-value]:origin-left [&::-webkit-meter-optimum-value]:animate-[bar-fill_700ms_ease-out]',
        '[&::-webkit-meter-optimum-value]:transition-[width] [&::-webkit-meter-optimum-value]:duration-500 [&::-webkit-meter-optimum-value]:ease-out motion-reduce:[&::-webkit-meter-optimum-value]:animate-none',
        '[&::-webkit-meter-suboptimum-value]:rounded-full [&::-webkit-meter-suboptimum-value]:origin-left [&::-webkit-meter-suboptimum-value]:animate-[bar-fill_700ms_ease-out]',
        '[&::-webkit-meter-suboptimum-value]:transition-[width] [&::-webkit-meter-suboptimum-value]:duration-500 [&::-webkit-meter-suboptimum-value]:ease-out motion-reduce:[&::-webkit-meter-suboptimum-value]:animate-none',
        '[&::-webkit-meter-even-less-good-value]:rounded-full [&::-webkit-meter-even-less-good-value]:origin-left [&::-webkit-meter-even-less-good-value]:animate-[bar-fill_700ms_ease-out]',
        '[&::-webkit-meter-even-less-good-value]:transition-[width] [&::-webkit-meter-even-less-good-value]:duration-500 [&::-webkit-meter-even-less-good-value]:ease-out motion-reduce:[&::-webkit-meter-even-less-good-value]:animate-none',
        // The native fills are background-image gradients, so clear them before colouring.
        '[&::-webkit-meter-optimum-value]:bg-none [&::-webkit-meter-suboptimum-value]:bg-none [&::-webkit-meter-even-less-good-value]:bg-none',
        '[&::-webkit-meter-optimum-value]:bg-emerald-500 [&::-webkit-meter-suboptimum-value]:bg-amber-500 [&::-webkit-meter-even-less-good-value]:bg-destructive',
        // Firefox: one fill, coloured by band pseudo-classes on the element.
        '[&::-moz-meter-bar]:rounded-full [&::-moz-meter-bar]:origin-left [&::-moz-meter-bar]:animate-[bar-fill_700ms_ease-out] motion-reduce:[&::-moz-meter-bar]:animate-none',
        '[&:-moz-meter-optimum::-moz-meter-bar]:bg-emerald-500 [&:-moz-meter-sub-optimum::-moz-meter-bar]:bg-amber-500 [&:-moz-meter-sub-sub-optimum::-moz-meter-bar]:bg-destructive',
        className,
      )}
      {...props}
    />
  );
}

export { MeterBar };
