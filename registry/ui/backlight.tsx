import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A glow behind any element in its own colours, like YouTube's ambient mode. No canvas and no JavaScript
 * runs in the browser: the browser repaints the glow itself, so a playing video's glow follows the video
 * frame by frame.
 *
 * Two ways to make it:
 *
 * 1. filter (default): works on anything — <video>, <img>, <canvas>, a chart, plain DOM.
 *    The element is painted through an SVG filter, referenced from CSS as `filter: url(#id)`:
 *
 *      SourceGraphic ─▶ feMorphology dilate   (spread: grow the colours outward)
 *                    ─▶ feGaussianBlur        (blur: 10 is tight, 40+ is wide)
 *                    ─▶ feColorMatrix saturate (saturate: 5 is vivid, 10 is extreme)
 *                    ─▶ feColorMatrix hueRotate, feComponentTransfer (brightness, opacity)
 *                    ─▶ feComposite over      ◀─ SourceGraphic again, sharp, on top
 *
 *    The filter region is enlarged to 200% so the glow can spill outside the element.
 *
 * 2. image: for an image URL or a background image. It's the classic pseudo-element trick: the element
 *    and its ::before share one background-image through a custom property, and ::before is blurred,
 *    saturated and pushed out behind it. Only CSS filters, so it's cheap and works in every browser.
 *
 * The glow paints outside the box: keep `overflow: hidden` off the parents, and leave room around it.
 */

export type BacklightProps = React.ComponentProps<'div'> & {
  /**
   * Image URL. Switches to the `image` technique: the image is shown as a cover background (or behind
   * your children) and lit from its own ::before.
   */
  src?: string;
  /** How soft and wide the glow is, in px. */
  blur?: number;
  /** Saturation multiplier for the glow. 1 is unchanged. */
  saturate?: number;
  /** Push the glow out past the edges, in px. */
  spread?: number;
  /** Brightness multiplier for the glow. */
  brightness?: number;
  /** Rotate the glow's hues, in degrees. 90–180 gives complementary colours. */
  hueRotate?: number;
  /** Strength of the glow, 0–1. */
  opacity?: number;
  /** Turn the glow off without changing layout. */
  disabled?: boolean;
};

function Backlight({
  src,
  blur = 40,
  saturate = 3,
  spread = 8,
  brightness = 1,
  hueRotate = 0,
  opacity = 1,
  disabled = false,
  className,
  style,
  children,
  ...props
}: BacklightProps) {
  const rawId = React.useId();
  const id = `backlight-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (src !== undefined) {
    const vars = {
      '--backlight-image': `url("${src.replace(/"/g, '%22')}")`,
      '--backlight-filter': `blur(${blur}px) saturate(${saturate}) brightness(${brightness}) hue-rotate(${hueRotate}deg)`,
      '--backlight-spread': `${-spread}px`,
      '--backlight-opacity': disabled ? 0 : opacity,
    } as React.CSSProperties;

    return (
      <div
        data-slot="backlight"
        data-technique="image"
        className={cn(
          // isolate: the -z-10 glow stays behind this element but above whatever is behind it.
          'relative isolate',
          'before:pointer-events-none before:absolute before:inset-(--backlight-spread) before:-z-10 before:rounded-[inherit]',
          'before:bg-(image:--backlight-image) before:bg-cover before:bg-center',
          'before:opacity-(--backlight-opacity) before:filter-(--backlight-filter)',
          'before:transition-[opacity,filter,inset] before:duration-300',
          className,
        )}
        style={{ ...vars, ...style }}
        {...props}
      >
        {children ?? (
          <div
            aria-hidden
            className="absolute inset-0 rounded-[inherit] bg-(image:--backlight-image) bg-cover bg-center"
          />
        )}
      </div>
    );
  }

  return (
    <div
      data-slot="backlight"
      data-technique="filter"
      className={cn('relative', className)}
      style={{ filter: disabled ? undefined : `url(#${id})`, ...style }}
      {...props}
    >
      <svg aria-hidden width="0" height="0" className="pointer-events-none absolute size-0">
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          {spread > 0 ? (
            <feMorphology in="SourceGraphic" operator="dilate" radius={spread} result="spread" />
          ) : null}
          <feGaussianBlur in={spread > 0 ? 'spread' : 'SourceGraphic'} stdDeviation={blur} result="blur" />
          <feColorMatrix in="blur" type="saturate" values={String(saturate)} result="saturated" />
          <feColorMatrix in="saturated" type="hueRotate" values={String(hueRotate)} result="rotated" />
          <feComponentTransfer in="rotated" result="glow">
            <feFuncR type="linear" slope={brightness} />
            <feFuncG type="linear" slope={brightness} />
            <feFuncB type="linear" slope={brightness} />
            {/* Blurring halves the alpha at the edge; give some of it back so the glow reads. */}
            <feFuncA type="linear" slope={opacity * 1.25} />
          </feComponentTransfer>
          <feComposite in="SourceGraphic" in2="glow" operator="over" />
        </filter>
      </svg>
      {children}
    </div>
  );
}

export { Backlight };
