import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A "listening" voice orb that looks like a shader but is two gradients and a blur.
 *
 * The orb isn't a shape with colours inside it, it's a window:
 *   1. a circle with `overflow: hidden`
 *   2. `::before` and `::after` are off-centre conic gradients at `inset: -40%`, bigger than the orb, so you never
 *      see an edge while they turn
 *   3. both are blurred
 *   4. they spin in opposite directions at different speeds (the second one 1.618x slower, the golden
 *      ratio), so the two patterns never line up the same way twice. That's why it reads as organic
 *      instead of looped.
 *
 * Everything is a CSS variable, so colours, speed and blur can be changed with classes:
 *   <VoiceOrb className="size-40 [--orb-1:#f97316] [--orb-speed:3s] [--orb-blur:28px]" />
 *
 * The `orb-spin` keyframes ship with the registry item and are added to your CSS on install.
 */

export type VoiceOrbProps = React.ComponentProps<'div'> & {
  /** Spin while listening. When false the orb holds still. */
  active?: boolean;
};

function VoiceOrb({ className, active = true, ...props }: VoiceOrbProps) {
  return (
    <div
      data-slot="voice-orb"
      data-active={active || undefined}
      // Decorative unless you give it a name.
      aria-hidden={props['aria-label'] || props['aria-labelledby'] ? undefined : true}
      role={props['aria-label'] || props['aria-labelledby'] ? 'img' : undefined}
      className={cn(
        'relative isolate size-24 shrink-0 overflow-hidden rounded-full',
        // Promote to its own layer so the rounded clip holds over blurred, rotating children (Safari).
        '[transform:translateZ(0)]',
        '[--orb-1:#7c3aed] [--orb-2:#06b6d4] [--orb-3:#ec4899] [--orb-4:#3b82f6] [--orb-speed:6s] [--orb-blur:20px]',
        'bg-(--orb-1)',
        // Two oversized, blurred conic gradients behind the circle's "window".
        "before:absolute before:-inset-[40%] before:content-[''] before:blur-(--orb-blur)",
        "after:absolute after:-inset-[40%] after:content-[''] after:blur-(--orb-blur)",
        'before:bg-[conic-gradient(from_0deg_at_35%_65%,var(--orb-1),var(--orb-2),var(--orb-3),var(--orb-1))]',
        // Off-centre origins make the pattern drift as it turns. The second has transparent gaps, so the first shows through as they pass each other.
        'after:bg-[conic-gradient(from_90deg_at_65%_35%,var(--orb-4),transparent_25%,var(--orb-3)_50%,transparent_75%,var(--orb-4))]',
        // Opposite directions, different speeds.
        'before:animate-[orb-spin_var(--orb-speed)_linear_infinite]',
        'after:animate-[orb-spin_calc(var(--orb-speed)*1.618)_linear_infinite_reverse]',
        'not-data-active:before:[animation-play-state:paused] not-data-active:after:[animation-play-state:paused]',
        'motion-reduce:before:[animation-play-state:paused] motion-reduce:after:[animation-play-state:paused]',
        className,
      )}
      {...props}
    />
  );
}

export { VoiceOrb };
