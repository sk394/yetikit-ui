import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A sprite-sheet animation that is one <div> and one background image. No GIF, no canvas, no JS loop.
 *
 * A sprite sheet is one long image with every pose lined up in a row:
 *
 *   ┌────┬────┬────┬────┬────┬────┬────┬────┐
 *   │ 0  │ 1  │ 2  │ 3  │ 4  │ 5  │ 6  │ 7  │   ← one row = one animation
 *   └────┴────┴────┴────┴────┴────┴────┴────┘
 *   ▲────▲
 *   the div: sized to exactly one frame, so it acts as a window
 *
 * The animation slides the background sideways by the whole strip:
 *
 *   @keyframes sprite-run { to { background-position-x: calc(var(--sprite-w) * var(--sprite-frames) * -1) } }
 *   animation: sprite-run .8s steps(8) infinite;
 *
 * Without `steps()` the slide would glide and smear the poses together. `steps(8)` snaps it to 8 positions,
 * one per frame, and that snap *is* the animation.
 *
 * Everything is a CSS variable set from props, so one keyframe drives any sheet: any frame size, frame
 * count, speed, row or scale. The `sprite-run` keyframes ship with the registry item and are added to
 * your CSS on install.
 */

export type SpriteProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** URL of the sprite sheet. Frames run left to right; extra animations go in extra rows. */
  src: string;
  /** Width of one frame in the source image, in px. */
  frameWidth: number;
  /** Height of one frame in the source image, in px. */
  frameHeight: number;
  /** Frames in the row. Becomes `steps(frames)`. */
  frames?: number;
  /** Which row of the sheet to play, from 0. Lets one image hold run, idle, jump… */
  row?: number;
  /** One full cycle, in ms. Ignored when `fps` is set. */
  duration?: number;
  /** Frames per second. Overrides `duration` (duration = frames / fps). */
  fps?: number;
  /** Display size multiplier. 4 turns a 20px frame into an 80px sprite. */
  scale?: number;
  /** Pause on the current frame when false. */
  playing?: boolean;
  /** Number of cycles, or 'infinite'. A finished animation rests on frame 0. */
  iterations?: number | 'infinite';
  /** Show one frame and don't animate. Useful for scrubbing or syncing to your own state. */
  frame?: number;
  /** Keep hard pixel edges when scaled. Turn off for painted / high-res sheets. */
  pixelated?: boolean;
};

function Sprite({
  src,
  frameWidth,
  frameHeight,
  frames = 8,
  row = 0,
  duration = 800,
  fps,
  scale = 1,
  playing = true,
  iterations = 'infinite',
  frame,
  pixelated = true,
  className,
  style,
  ...props
}: SpriteProps) {
  const width = frameWidth * scale;
  const height = frameHeight * scale;
  const cycle = fps ? (frames / fps) * 1000 : duration;
  const still = frame !== undefined;
  const named = Boolean(props['aria-label'] || props['aria-labelledby']);

  return (
    <div
      data-slot="sprite"
      data-playing={(playing && !still) || undefined}
      // Decorative unless you give it a name.
      role={named ? 'img' : undefined}
      aria-hidden={named ? undefined : true}
      className={cn(
        'inline-block shrink-0 bg-no-repeat',
        'h-(--sprite-h) w-(--sprite-w)',
        // Scale the whole sheet so one frame fills the window; `auto` keeps the rows in proportion.
        'bg-[length:calc(var(--sprite-w)*var(--sprite-frames))_auto]',
        '[background-position:var(--sprite-x,0)_var(--sprite-y)]',
        pixelated && '[image-rendering:pixelated]',
        !still &&
          'animate-[sprite-run_var(--sprite-duration)_steps(var(--sprite-frames))_var(--sprite-iterations)]',
        'not-data-playing:[animation-play-state:paused] motion-reduce:[animation-play-state:paused]',
        className,
      )}
      style={
        {
          backgroundImage: `url("${src}")`,
          '--sprite-w': `${width}px`,
          '--sprite-h': `${height}px`,
          '--sprite-frames': frames,
          '--sprite-y': `${-row * height}px`,
          '--sprite-duration': `${cycle}ms`,
          '--sprite-iterations': iterations,
          ...(still && { '--sprite-x': `${-(((frame % frames) + frames) % frames) * width}px` }),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { Sprite };
