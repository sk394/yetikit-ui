import type * as React from 'react';
import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/*
 * The shadcn (Base UI) button, lit from above.
 *
 * A flat button has one shadow. This one has four, and two of them are really light:
 *
 *   ┌──────────────────────────┐ ← 1. inset 0 1px 0       a white highlight on the top edge, where light hits
 *   │  ░░ gradient: lighter ░░ │
 *   │       Get started        │
 *   │  ▓▓ ……… darker  ▓▓▓▓▓▓▓▓ │
 *   └──────────────────────────┘ ← 2. inset 0 -2px 0      a dark line on the bottom, facing away from it
 *    ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔   ← 3. 0 1px 2px          a tight contact shadow where it meets the page
 *   ░░░░░░░░░░░░░░░░░░░░░░░░░░░░  ← 4. 0 8px 24px -6px     a soft glow in the button's own colour, bounced light
 *
 * On press the light flips: the highlight goes, the face sinks 1px under an inset shadow, the gradient
 * darkens from the top, and the glow pulls in.
 *
 * Everything is a CSS variable, so a variant only sets colours:
 *   --btn        face colour          --btn-hl       top highlight
 *   --btn-fg     text colour          --btn-lo       bottom edge
 *   --btn-glow   bounce light         --btn-contact  contact shadow
 *   --btn-press  inset press shadow
 *
 * Make any colour premium: <PremiumButton tone="var(--color-emerald-600)">. `tone` is set inline, so it
 * beats the variant's own --btn in every mode.
 *
 * Both box-shadow lists have the same four layers in the same order, inset first, so the browser can
 * interpolate between them instead of snapping. Focus uses an outline, which doesn't touch the shadows.
 */

/** The four-layer lighting, shared by every lit variant. */
const LIT = [
  'bg-[color-mix(in_oklab,var(--btn),white_var(--btn-lift,0%))] text-(--btn-fg)',
  // A gentle top-to-bottom gradient over the face; on press it flips to darker on top.
  'bg-linear-to-b from-white/14 to-black/4 active:not-aria-[haspopup]:from-black/12 active:not-aria-[haspopup]:to-transparent',
  '[box-shadow:inset_0_1px_0_0_var(--btn-hl),inset_0_-2px_0_0_var(--btn-lo),0_1px_2px_0_var(--btn-contact),0_8px_24px_-6px_var(--btn-glow)]',
  'active:not-aria-[haspopup]:[box-shadow:inset_0_2px_4px_0_var(--btn-press),inset_0_0_0_0_transparent,0_0_0_0_transparent,0_2px_8px_-4px_var(--btn-glow)]',
  'hover:[--btn-lift:7%] disabled:[--btn-glow:transparent]',
].join(' ');

/** Solid colour faces: white highlight, colour-tinted shadows and glow. */
const SOLID = [
  LIT,
  'text-shadow-xs text-shadow-black/15',
  '[--btn-hl:rgb(255_255_255/0.35)] [--btn-lo:rgb(0_0_0/0.2)]',
  '[--btn-contact:color-mix(in_oklab,var(--btn)_50%,rgb(0_0_0/0.5))]',
  '[--btn-glow:color-mix(in_oklab,var(--btn)_45%,transparent)] hover:[--btn-glow:color-mix(in_oklab,var(--btn)_65%,transparent)]',
  '[--btn-press:color-mix(in_oklab,var(--btn)_55%,rgb(0_0_0/0.45))]',
].join(' ');

/** Light, neutral faces: the same four layers, but neutral and much quieter. */
const SURFACE = [
  LIT,
  '[--btn-hl:rgb(255_255_255/0.9)] [--btn-lo:rgb(0_0_0/0.05)] [--btn-contact:rgb(0_0_0/0.08)]',
  '[--btn-glow:rgb(0_0_0/0.07)] hover:[--btn-glow:rgb(0_0_0/0.12)] [--btn-press:rgb(0_0_0/0.12)]',
  'dark:[--btn-hl:rgb(255_255_255/0.08)] dark:[--btn-lo:rgb(0_0_0/0.25)] dark:[--btn-contact:rgb(0_0_0/0.4)]',
  'dark:[--btn-glow:rgb(0_0_0/0.35)] dark:hover:[--btn-glow:rgb(0_0_0/0.5)] dark:[--btn-press:rgb(0_0_0/0.45)]',
].join(' ');

const premiumButtonVariants = cva(
  [
    'group/button relative inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent text-sm font-medium whitespace-nowrap select-none',
    'transition-[background-color,box-shadow,translate,color] duration-200 ease-out active:duration-75',
    'active:not-aria-[haspopup]:translate-y-px',
    'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    'aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-destructive',
    'disabled:pointer-events-none disabled:opacity-50',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    'motion-reduce:transition-none',
  ].join(' '),
  {
    variants: {
      variant: {
        default: cn(
          SOLID,
          '[--btn:var(--primary)] [--btn-fg:var(--primary-foreground)]',
          // In dark mode the primary face is near-white: a glow that size reads as haze, so keep it faint.
          'dark:[--btn-glow:color-mix(in_oklab,var(--btn)_15%,transparent)] dark:hover:[--btn-glow:color-mix(in_oklab,var(--btn)_25%,transparent)]',
        ),
        brand: cn(
          SOLID,
          '[--btn:oklch(0.55_0.22_268)] [--btn-fg:white] dark:[--btn:oklch(0.6_0.2_268)]',
        ),
        destructive: cn(SOLID, '[--btn:var(--destructive)] [--btn-fg:white]'),
        outline: cn(
          SURFACE,
          'border-border [--btn:var(--background)] [--btn-fg:var(--foreground)] hover:[--btn:var(--muted)]',
          'dark:border-input dark:[--btn:color-mix(in_oklab,var(--input)_30%,var(--background))] dark:hover:[--btn:color-mix(in_oklab,var(--input)_50%,var(--background))]',
        ),
        secondary: cn(
          SURFACE,
          '[--btn:var(--secondary)] [--btn-fg:var(--secondary-foreground)] hover:[--btn-lift:0%] hover:[--btn:color-mix(in_oklab,var(--secondary),var(--foreground)_5%)]',
        ),
        // Unlit: no surface for light to fall on.
        ghost:
          'hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50',
        link: 'text-primary underline-offset-4 hover:underline active:not-aria-[haspopup]:translate-y-0',
      },
      size: {
        default: 'h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: 'h-9 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5',
        xl: "h-11 gap-2 rounded-xl px-5 text-base has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4 [&_svg:not([class*='size-'])]:size-4.5",
        icon: 'size-8',
        'icon-xs': "size-6 rounded-[min(var(--radius-md),10px)] [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-7 rounded-[min(var(--radius-md),12px)]',
        'icon-lg': 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export type PremiumButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof premiumButtonVariants> & {
    /** Any CSS colour for the face of a solid button. The highlight, shadows and glow follow it. */
    tone?: string;
    /** Text colour on `tone`. */
    toneForeground?: string;
  };

function PremiumButton({
  className,
  variant = 'default',
  size = 'default',
  tone,
  toneForeground = 'white',
  style,
  ...props
}: PremiumButtonProps) {
  const toneStyle = tone ? ({ '--btn': tone, '--btn-fg': toneForeground } as React.CSSProperties) : undefined;
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      className={cn(premiumButtonVariants({ variant, size, className }))}
      // Base UI's style prop may be a function of state; only merge when it's a plain object.
      style={toneStyle ? (typeof style === 'function' ? (state) => ({ ...toneStyle, ...style(state) }) : { ...toneStyle, ...style }) : style}
      {...props}
    />
  );
}

export { PremiumButton, premiumButtonVariants };
