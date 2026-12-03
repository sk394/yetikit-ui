import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A progress bar that is just a native <progress> element, styled with Tailwind.
 *
 *   <progress value="40" max="100">   determinate: the browser draws the fill
 *   <progress>                        no value means indeterminate, matched by `:indeterminate`
 *
 * The fill lives in vendor pseudo-elements: `::-webkit-progress-bar` (track) and `::-webkit-progress-value`
 * (fill) in Chromium / Safari, and `::-moz-progress-bar` (fill) in Firefox. Motion is all CSS:
 *   - value changes   `transition: width` on the fill (the browser sets its width from `value`)
 *   - first paint     `bar-fill` keyframes grow the fill from scaleX(0)
 *   - indeterminate   `bar-indeterminate` keyframes slide a highlight across the track
 *   - striped         `bar-stripes` keyframes scroll diagonal stripes along the fill
 * Every animation stops under `prefers-reduced-motion`.
 *
 * The keyframes ship with the registry item and are added to your CSS on install.
 */

type ProgressBarSize = 'sm' | 'default' | 'lg';

const sizes: Record<ProgressBarSize, string> = {
  sm: 'h-1',
  default: 'h-2',
  lg: 'h-3',
};

export type ProgressBarProps = Omit<React.ComponentProps<'progress'>, 'value'> & {
  /** Current value from 0 to `max`. Leave it out for an indeterminate bar. */
  value?: number | null;
  size?: ProgressBarSize;
  /** Scroll diagonal stripes along the fill. */
  striped?: boolean;
};

function ProgressBar({ className, value, max = 100, size = 'default', striped = false, ...props }: ProgressBarProps) {
  return (
    <progress
      data-slot="progress-bar"
      // A <progress> without a value attribute is indeterminate.
      value={value ?? undefined}
      max={max}
      className={cn(
        'block w-full appearance-none overflow-hidden rounded-full border-0 bg-secondary text-primary',
        sizes[size],
        // Chromium / Safari: transparent track (the element is the track), rounded fill.
        '[&::-webkit-progress-bar]:bg-transparent',
        '[&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-current',
        '[&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-500 [&::-webkit-progress-value]:ease-out',
        '[&::-webkit-progress-value]:origin-left [&::-webkit-progress-value]:animate-[bar-fill_700ms_ease-out]',
        // Firefox: one pseudo-element for the fill.
        '[&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-current',
        '[&::-moz-progress-bar]:origin-left [&::-moz-progress-bar]:animate-[bar-fill_700ms_ease-out]',
        striped && [
          '[&::-webkit-progress-value]:bg-[linear-gradient(45deg,rgb(255_255_255/0.25)_25%,transparent_25%,transparent_50%,rgb(255_255_255/0.25)_50%,rgb(255_255_255/0.25)_75%,transparent_75%)]',
          '[&::-webkit-progress-value]:bg-size-[1rem_1rem] [&::-webkit-progress-value]:animate-[bar-stripes_1s_linear_infinite]',
          '[&::-moz-progress-bar]:bg-[linear-gradient(45deg,rgb(255_255_255/0.25)_25%,transparent_25%,transparent_50%,rgb(255_255_255/0.25)_50%,rgb(255_255_255/0.25)_75%,transparent_75%)]',
          '[&::-moz-progress-bar]:bg-size-[1rem_1rem] [&::-moz-progress-bar]:animate-[bar-stripes_1s_linear_infinite]',
        ],
        // Indeterminate: a 40% wide highlight slides across the track.
        'indeterminate:bg-[linear-gradient(currentColor_0_0)] indeterminate:bg-size-[40%_100%] indeterminate:bg-no-repeat',
        'indeterminate:animate-[bar-indeterminate_1.4s_ease-in-out_infinite]',
        'indeterminate:[&::-moz-progress-bar]:bg-transparent',
        'motion-reduce:animate-none motion-reduce:[&::-webkit-progress-value]:animate-none motion-reduce:[&::-moz-progress-bar]:animate-none',
        className,
      )}
      {...props}
    />
  );
}

export { ProgressBar };
