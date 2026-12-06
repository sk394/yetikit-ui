'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A shoppable video with no SDK: a native <video> streaming as normal, plus an overlay layer on top.
 *
 * Each product has a time window (`start` / `end`, in seconds). While the playhead is inside the
 * window, the product appears on the video as a tappable link to its page: pinned at `x` / `y`
 * (percentages of the frame) if you give a position, otherwise stacked in the top-start corner. The
 * only JavaScript is reading `currentTime`; showing and hiding the hotspots is CSS transitions.
 *
 * The overlay is a sibling of the <video>, so the browser's own fullscreen (which only takes the
 * <video>) would drop it. Native fullscreen is turned off and a fullscreen button on the wrapper is
 * used instead, so the products come along.
 *
 * Any URL the browser can play works as `src`, including ImageKit, Cloudinary or S3 links.
 */

export type ShoppableProduct = {
  id: string;
  name: string;
  /** Shown next to the name, e.g. "$12". */
  price?: string;
  /** Where tapping the product goes. */
  href: string;
  /** Thumbnail URL. Falls back to the product's initials. */
  image?: string;
  /** Second the product appears. */
  start: number;
  /** Second it disappears. */
  end: number;
  /** Pin it to a point on the frame, as percentages. Leave out to stack it in the corner. */
  position?: { x: number; y: number };
  /** Link target, e.g. "_blank". */
  target?: React.HTMLAttributeAnchorTarget;
};

export type ShoppableVideoProps = Omit<React.ComponentProps<'video'>, 'children'> & {
  products: ShoppableProduct[];
  /** Show the "In this video" product list under the player. Clicking a moment seeks to it. */
  productList?: boolean;
  /** Classes for the outer wrapper. `className` goes on the <video>. */
  containerClassName?: string;
};

const isActive = (product: ShoppableProduct, time: number) => time >= product.start && time < product.end;

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function ProductThumb({ product, className }: { product: ShoppableProduct; className?: string }) {
  if (product.image) {
    // eslint-disable-next-line @next/next/no-img-element -- registry component, no next/image dependency
    return <img src={product.image} alt="" className={cn('shrink-0 rounded-md object-cover', className)} />;
  }
  const initials = product.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('');
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-md bg-primary text-[0.7em] font-semibold text-primary-foreground',
        className,
      )}
    >
      {initials}
    </span>
  );
}

/** The pill shown on the video: thumbnail, name, price. */
function ProductPill({ product, active }: { product: ShoppableProduct; active: boolean }) {
  return (
    <a
      href={product.href}
      target={product.target}
      rel={product.target === '_blank' ? 'noopener noreferrer' : undefined}
      // Hidden products leave the tab order and the accessibility tree, but stay mounted so they can fade out.
      inert={!active}
      aria-label={`Shop ${product.name}${product.price ? `, ${product.price}` : ''}`}
      data-active={active || undefined}
      className={cn(
        'pointer-events-auto flex items-center gap-2 rounded-full bg-background/85 py-1 ps-1 pe-3 text-xs shadow-lg backdrop-blur-md',
        'text-foreground ring-1 ring-black/5 outline-none hover:bg-background focus-visible:ring-[3px] focus-visible:ring-ring',
        'invisible translate-y-1 scale-90 opacity-0 data-active:visible data-active:translate-y-0 data-active:scale-100 data-active:opacity-100',
        // `visibility` flips discretely, so the pill stays visible while it fades out and only then hides.
        'transition-[opacity,scale,translate,visibility] transition-discrete duration-300 ease-out motion-reduce:transition-none',
      )}
    >
      <ProductThumb product={product} className="size-7 rounded-full" />
      <span className="max-w-36 truncate font-medium">{product.name}</span>
      {product.price && <span className="text-muted-foreground tabular-nums">{product.price}</span>}
    </a>
  );
}

function ShoppableVideo({
  products,
  productList = true,
  className,
  containerClassName,
  ...props
}: ShoppableVideoProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [time, setTime] = React.useState(0);
  const [fullscreen, setFullscreen] = React.useState(false);

  // `timeupdate` only fires ~4 times a second, so follow the playhead every frame while playing.
  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let frame = 0;
    const tick = () => {
      setTime(video.currentTime);
      if (!video.paused && !video.ended) frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => setTime(video.currentTime);
    video.addEventListener('play', start);
    video.addEventListener('seeked', sync);
    video.addEventListener('timeupdate', sync);
    if (!video.paused) start();
    return () => {
      cancelAnimationFrame(frame);
      video.removeEventListener('play', start);
      video.removeEventListener('seeked', sync);
      video.removeEventListener('timeupdate', sync);
    };
  }, []);

  React.useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void containerRef.current?.requestFullscreen?.();
  };

  const seekTo = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = seconds;
    void video.play().catch(() => {});
  };

  const pinned = products.filter((product) => product.position);
  const stacked = products.filter((product) => !product.position);

  return (
    <div data-slot="shoppable-video" className={cn('w-full', containerClassName)}>
      <div
        ref={containerRef}
        className="group/video relative overflow-hidden rounded-xl bg-black [&:fullscreen]:rounded-none"
      >
        <video
          ref={videoRef}
          playsInline
          controls
          // The overlay lives beside the <video>, so use the wrapper's fullscreen button instead.
          controlsList="nofullscreen"
          className={cn('block aspect-video w-full object-contain', className)}
          {...props}
        />

        {/* The overlay: only the products themselves take pointer events, the video stays usable. */}
        <div className="pointer-events-none absolute inset-0 bottom-12">
          {pinned.map((product) => (
            <div
              key={product.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2"
              style={{ insetInlineStart: `${product.position!.x}%`, top: `${product.position!.y}%` }}
            >
              <ProductPill product={product} active={isActive(product, time)} />
            </div>
          ))}
          {stacked.length > 0 && (
            <div className="absolute start-3 top-3 flex flex-col items-start gap-2">
              {stacked.map((product) => (
                <ProductPill key={product.id} product={product} active={isActive(product, time)} />
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          className="absolute end-3 top-3 grid size-8 place-items-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur transition-opacity group-hover/video:opacity-100 focus-visible:opacity-100"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
            {fullscreen ? (
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
            ) : (
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            )}
          </svg>
        </button>
      </div>

      {productList && products.length > 0 && (
        <div className="mt-3">
          <div className="mb-2 text-xs font-medium text-muted-foreground">In this video</div>
          <ul className="flex snap-x gap-2 overflow-x-auto pb-1">
            {products.map((product) => {
              const active = isActive(product, time);
              return (
                <li
                  key={product.id}
                  data-active={active || undefined}
                  className="flex shrink-0 snap-start items-center gap-2 rounded-lg border p-1.5 pe-2 text-sm transition-colors data-active:border-primary data-active:bg-primary/5"
                >
                  <ProductThumb product={product} className="size-9" />
                  <a
                    href={product.href}
                    target={product.target}
                    rel={product.target === '_blank' ? 'noopener noreferrer' : undefined}
                    className="flex flex-col leading-tight hover:underline"
                  >
                    <span className="font-medium">{product.name}</span>
                    {product.price && <span className="text-xs text-muted-foreground">{product.price}</span>}
                  </a>
                  <button
                    type="button"
                    onClick={() => seekTo(product.start)}
                    aria-label={`Jump to ${product.name} at ${formatTime(product.start)}`}
                    className="ms-1 rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground tabular-nums hover:text-foreground"
                  >
                    {formatTime(product.start)}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export { ShoppableVideo };
