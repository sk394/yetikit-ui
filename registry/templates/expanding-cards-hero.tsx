'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ExpandingCardsSlide = {
  /** Full-bleed photo. Also used, cropped, for the thumbnail card. */
  image: string;
  /** Small line above the title, e.g. a region. */
  eyebrow: string;
  /** Headline. Use `\n` to break it into lines; each line animates in on its own. */
  title: string;
  description?: string;
};

export type ExpandingCardsHeroProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  slides: ExpandingCardsSlide[];
  /** Advance every `autoplay` ms. Pauses while hovered or focused. Off by default. */
  autoplay?: number | false;
  /** Starting slide. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Rendered over the top edge, e.g. a logo and a nav bar. */
  header?: React.ReactNode;
  /** Call to action under the description of the current slide. */
  renderAction?: (slide: ExpandingCardsSlide, index: number) => React.ReactNode;
};

/* Timings measured frame by frame from the reference (30 fps). */
const EXPAND_DURATION_MS = 470; // thumbnail → full bleed
const EXPAND_DELAY_MS = 17;
const EXPAND_EASE = 'cubic-bezier(0.5, 0.5, 0.75, 0.8)';
const EXPAND_MS = EXPAND_DELAY_MS + EXPAND_DURATION_MS; // when the new background covers the hero
const SHIFT_MS = 400; // each thumbnail moving one slot
const SHIFT_DELAY_MS = 130;
const SHIFT_STAGGER_MS = 80;
const SHIFT_EASE = 'linear';
const TEXT_STAGGER_MS = 30;

type Stage = 'run' | 'settle' | 'enter';
type Transition = { from: number; to: number; dir: 1 | -1; stage: Stage };
/** Where a card sits: the full-bleed background, or a slot in the row (1 = first thumbnail). */
type Place = 'full' | number;

const GEOMETRY = ['left', 'top', 'width', 'height', 'border-radius'];

function transitionFor(duration: number, ease: string, delay = 0) {
  return GEOMETRY.map((prop) => `${prop} ${duration}ms ${ease} ${delay}ms`).join(', ');
}

function placeStyle(place: Place): React.CSSProperties {
  if (place === 'full') return { left: 0, top: 0, width: '100%', height: '100%', borderRadius: 0 };
  return {
    left: `calc(var(--ech-x) + ${place - 1} * (var(--ech-w) + var(--ech-gap)))`,
    top: 'var(--ech-y)',
    width: 'var(--ech-w)',
    height: 'calc(var(--ech-w) * 1.5)',
    borderRadius: 'var(--ech-r)',
  };
}

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

function ExpandingCardsHero({
  slides,
  autoplay = false,
  defaultIndex = 0,
  onIndexChange,
  header,
  renderAction,
  className,
  'aria-label': ariaLabel = 'Featured destinations',
  ...props
}: ExpandingCardsHeroProps) {
  const count = slides.length;
  const [current, setCurrent] = React.useState(() => Math.min(Math.max(defaultIndex, 0), Math.max(count - 1, 0)));
  const [transition, setTransition] = React.useState<Transition | null>(null);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [interacted, setInteracted] = React.useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const slotOf = (index: number, active: number) => (index - active + count) % count;

  function go(to: number, dir: 1 | -1) {
    if (transition || to === current || count < 2) return;
    setInteracted(true);
    setCurrent(to);
    onIndexChange?.(to);
    if (!reducedMotion) setTransition({ from: current, to, dir, stage: 'run' });
  }

  const next = () => go((current + 1) % count, 1);
  const prev = () => go((current - 1 + count) % count, -1);

  // Timeline: run (card grows / shrinks) → settle (cards that wrapped snap off-screen right)
  // → enter (they slide back into the row) → idle.
  React.useEffect(() => {
    if (!transition) return;
    if (transition.stage === 'run') {
      const id = window.setTimeout(() => setTransition((t) => t && { ...t, stage: 'settle' }), EXPAND_MS);
      return () => window.clearTimeout(id);
    }
    if (transition.stage === 'settle') {
      // Two frames so the off-screen snap is painted before the slide-in starts.
      let id = requestAnimationFrame(() => {
        id = requestAnimationFrame(() => setTransition((t) => t && { ...t, stage: 'enter' }));
      });
      return () => cancelAnimationFrame(id);
    }
    const rest = SHIFT_DELAY_MS + Math.max(count - 2, 0) * SHIFT_STAGGER_MS + SHIFT_MS - EXPAND_MS;
    const id = window.setTimeout(() => setTransition(null), Math.max(rest, SHIFT_MS) + 50);
    return () => window.clearTimeout(id);
  }, [transition, count]);

  const paused = hovered || focused;
  const tick = React.useEffectEvent(() => {
    if (!document.hidden) next();
  });
  React.useEffect(() => {
    if (!autoplay || paused || transition || count < 2) return;
    const id = window.setTimeout(tick, autoplay);
    return () => window.clearTimeout(id);
  }, [autoplay, paused, transition, current, count]);

  if (count === 0) return null;

  /** Where card `index` is, how it gets there and whether it is on top, for this render. */
  function layout(index: number) {
    const idle = { place: (slotOf(index, current) || 'full') as Place, z: 0, transition: transitionFor(SHIFT_MS, SHIFT_EASE), label: true };
    idle.z = idle.place === 'full' ? 1 : 20;
    idle.label = idle.place !== 'full';
    if (!transition) return idle;

    const { from, to, dir, stage } = transition;
    const oldSlot = slotOf(index, from);
    const newSlot = slotOf(index, to);
    const shiftDelay = (slot: number) => SHIFT_DELAY_MS + (slot - 1) * SHIFT_STAGGER_MS;

    if (dir === 1) {
      const steps = slotOf(to, from);
      if (index === to) {
        return { place: 'full' as Place, z: stage === 'run' ? 15 : 1, transition: transitionFor(EXPAND_DURATION_MS, EXPAND_EASE, EXPAND_DELAY_MS), label: false };
      }
      if (oldSlot > steps) {
        return { place: newSlot as Place, z: 20, transition: transitionFor(SHIFT_MS, SHIFT_EASE, shiftDelay(newSlot)), label: true };
      }
      // Wrapped to the end of the queue: hold still under the growing card, jump off-screen right, slide in.
      if (stage === 'run') {
        return { place: (oldSlot || 'full') as Place, z: oldSlot === 0 ? 0 : 14, transition: 'none', label: oldSlot !== 0 };
      }
      if (stage === 'settle') return { place: (oldSlot + count) as Place, z: 20, transition: 'none', label: true };
      return {
        place: newSlot as Place,
        z: 20,
        transition: transitionFor(SHIFT_MS, SHIFT_EASE, Math.max(0, shiftDelay(newSlot) - EXPAND_MS)),
        label: true,
      };
    }

    // Backwards: the new background appears underneath, the old one shrinks back into slot 1.
    if (index === to) return { place: 'full' as Place, z: 0, transition: 'none', label: false };
    if (index === from) {
      return { place: 1 as Place, z: stage === 'run' ? 15 : 20, transition: transitionFor(EXPAND_DURATION_MS, EXPAND_EASE, EXPAND_DELAY_MS), label: stage !== 'run' };
    }
    return { place: newSlot as Place, z: 20, transition: transitionFor(SHIFT_MS, SHIFT_EASE, Math.max(0, newSlot - 2) * 40), label: true };
  }

  // Forward: the text swaps once the new card covers the hero. Backward: right away, after a beat.
  const textIndex = transition?.dir === 1 && transition.stage === 'run' ? transition.from : current;
  const textDelay = transition?.dir === -1 ? EXPAND_MS * 0.6 : 0;
  const slide = slides[textIndex];
  const lines = slide.title.split('\n');
  const animateText = interacted && !(transition?.dir === 1 && transition.stage === 'run');
  const reveal = (step: number) =>
    animateText
      ? {
          className:
            'animate-in fade-in slide-in-from-bottom-[4cqh] fill-mode-both duration-280 ease-out motion-reduce:animate-none',
          style: { animationDelay: `${textDelay + step * TEXT_STAGGER_MS}ms` },
        }
      : { className: '', style: undefined };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      data-slot="expanding-cards-hero"
      className={cn(
        'relative isolate aspect-video overflow-hidden bg-neutral-950 text-white [container-type:size]',
        className,
      )}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') next();
        if (event.key === 'ArrowLeft') prev();
      }}
      {...props}
    >
      <div
        className={cn(
          'absolute inset-0',
          // Wide: thumbnails to the right of the headline, as in the reference.
          '[--ech-gap:3.1cqw] [--ech-r:clamp(6px,0.9cqw,14px)] [--ech-w:14.25cqw] [--ech-x:40.5cqw] [--ech-y:25.5cqh]',
          // Narrow: headline on top, thumbnails along the bottom.
          '@max-2xl:[--ech-gap:4cqw] @max-2xl:[--ech-w:27cqw] @max-2xl:[--ech-x:6cqw] @max-2xl:[--ech-y:calc(100cqh-var(--ech-w)*1.5-15cqh)]',
        )}
      >
        {slides.map((item, index) => {
          const { place, z, transition: cardTransition, label } = layout(index);
          const isFull = place === 'full';
          return (
            <div
              key={index}
              data-slot="expanding-cards-hero-card"
              data-place={isFull ? 'full' : 'thumbnail'}
              aria-hidden={isFull || undefined}
              className="absolute overflow-hidden shadow-[0_10px_30px_-10px_rgb(0_0_0/0.6)] motion-reduce:transition-none!"
              style={{ ...placeStyle(place), zIndex: z, transition: cardTransition }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- registry component, no next/image dependency */}
              <img
                src={item.image}
                alt=""
                draggable={false}
                loading={index === current ? 'eager' : 'lazy'}
                decoding="async"
                className="absolute inset-0 size-full object-cover select-none"
              />
              {/* Legibility scrim for the headline when this card is the background. */}
              <div
                className="absolute inset-0 bg-linear-to-r from-black/70 via-black/25 to-black/10 transition-opacity duration-500 @max-2xl:bg-linear-to-b"
                style={{ opacity: isFull ? 1 : 0 }}
              />
              <div
                className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/30 to-transparent p-[clamp(6px,0.9cqw,14px)] pt-[40%] transition-opacity motion-reduce:transition-none"
                style={{
                  opacity: label ? 1 : 0,
                  transitionDuration: label ? '300ms' : '100ms',
                  transitionDelay: label && transition?.dir === -1 && index === transition.from ? `${EXPAND_MS - 150}ms` : '0ms',
                }}
              >
                <span className="mb-[0.5cqw] block h-[2px] w-[clamp(10px,1.6cqw,24px)] rounded-full bg-white" />
                <span className="block truncate text-[clamp(7px,0.75cqw,12px)] text-white/80">{item.eyebrow}</span>
                <span className="mt-[0.2cqw] block text-[clamp(9px,1.15cqw,18px)] leading-tight font-extrabold tracking-tight uppercase">
                  {item.title.split('\n').map((line, i) => (
                    <span key={i} className="block truncate">
                      {line}
                    </span>
                  ))}
                </span>
              </div>
              {!isFull && (
                <button
                  type="button"
                  aria-label={`Show ${item.title.replace(/\n/g, ' ')}`}
                  className="absolute inset-0 cursor-pointer rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset"
                  onClick={() => go(index, 1)}
                />
              )}
            </div>
          );
        })}

        <div
          key={textIndex}
          className="absolute top-[29cqh] left-[4.2cqw] z-10 w-[34cqw] @max-2xl:top-[13cqh] @max-2xl:left-[6cqw] @max-2xl:w-[88cqw]"
        >
          <div {...reveal(0)}>
            <span className="block h-[3px] w-[clamp(16px,2.4cqw,36px)] rounded-full bg-white" />
            <p className="mt-[1.6cqh] text-[clamp(12px,1.3cqw,20px)] text-white/85">{slide.eyebrow}</p>
          </div>
          <h2 className="mt-[1.4cqh] text-[5.6cqw] leading-[1.08] font-black tracking-tight uppercase @max-2xl:text-[11cqw]">
            {lines.map((line, i) => (
              <span key={i} className={cn('block', reveal(1 + i).className)} style={reveal(1 + i).style}>
                {line}
              </span>
            ))}
          </h2>
          {slide.description && (
            <p
              className={cn(
                'mt-[2.4cqh] line-clamp-4 text-[clamp(12px,1.1cqw,17px)] leading-relaxed text-white/80 @max-2xl:line-clamp-3',
                reveal(1 + lines.length).className,
              )}
              style={reveal(1 + lines.length).style}
            >
              {slide.description}
            </p>
          )}
          {renderAction && (
            <div className={cn('mt-[3.2cqh]', reveal(2 + lines.length).className)} style={reveal(2 + lines.length).style}>
              {renderAction(slide, textIndex)}
            </div>
          )}
        </div>

        <div className="absolute top-[71cqh] right-[4cqw] left-[calc(var(--ech-x)+1cqw)] z-30 flex items-center gap-[1.4cqw] @max-2xl:top-auto @max-2xl:right-[6cqw] @max-2xl:bottom-[4.5cqh] @max-2xl:left-[6cqw] @max-2xl:gap-3">
          {[
            { label: 'Previous slide', icon: ChevronLeft, onClick: prev },
            { label: 'Next slide', icon: ChevronRight, onClick: next },
          ].map(({ label, icon: Icon, onClick }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={onClick}
              className="grid size-[clamp(30px,3.4cqw,52px)] shrink-0 cursor-pointer place-items-center rounded-full border border-white/40 bg-black/15 text-white/85 transition-colors outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
            >
              <Icon className="size-1/2" aria-hidden />
            </button>
          ))}
          <div className="relative ml-[1cqw] h-[3px] flex-1 overflow-hidden rounded-full bg-white/20">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-amber-400 transition-[width] duration-500 ease-out motion-reduce:transition-none"
              style={{ width: `${((current + 1) / count) * 100}%` }}
            />
          </div>
          <span
            key={current}
            className={cn(
              'w-[2ch] text-right text-[clamp(18px,2.6cqw,40px)] leading-none font-bold tabular-nums',
              interacted && 'animate-in fade-in fill-mode-both duration-200 motion-reduce:animate-none',
            )}
            style={interacted ? { animationDelay: '200ms' } : undefined}
          >
            {current + 1}
          </span>
        </div>

        {header && <div className="absolute inset-x-0 top-0 z-30">{header}</div>}

        <p className="sr-only" aria-live={autoplay && !paused ? 'off' : 'polite'} aria-atomic="true">
          {`Slide ${current + 1} of ${count}: ${slides[current].title.replace(/\n/g, ' ')}`}
        </p>
      </div>
    </section>
  );
}

export { ExpandingCardsHero };
