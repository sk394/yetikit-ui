'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * Icons from Material Symbols, the variable icon font (Apache 2.0). No SVG sprites.
 *
 * An icon is just text: the font's ligatures turn the word "favorite" into a heart. And because it's a
 * variable font, how the icon looks is a handful of axes in `font-variation-settings`:
 *
 *   FILL  0 → 1       outline → solid
 *   wght  100 → 700   stroke weight
 *   GRAD  -50 → 200   fine weight tweak that doesn't change the icon's size
 *   opsz  20 → 48     optical size: thicker details at small sizes, finer ones at large sizes
 *
 * The axes are CSS variables, and `font-variation-settings` has a transition, so when a variable changes
 * the browser animates the axis itself: the outline gets thicker every frame until it's solid.
 *
 * <MaterialSymbol> fills in on its own when it sits inside a control that's switched on: an ancestor
 * with aria-pressed, aria-checked or aria-selected set to true, aria-current="page", or data-pressed.
 * <MaterialSymbolToggle> is a ready-made aria-pressed button.
 *
 * The font is loaded with <MaterialSymbolsFont icons={[...]} />, which asks Google Fonts for only the
 * icons you list (a few KB instead of more than a megabyte).
 */

type MaterialSymbolVariant = 'outlined' | 'rounded' | 'sharp';

const FAMILIES: Record<MaterialSymbolVariant, string> = {
  outlined: 'Material Symbols Outlined',
  rounded: 'Material Symbols Rounded',
  sharp: 'Material Symbols Sharp',
};

// An explicit property, so the class merger can't mistake it for a font weight and drop it.
const FAMILY_CLASSES: Record<MaterialSymbolVariant, string> = {
  outlined: "[font-family:'Material_Symbols_Outlined']",
  rounded: "[font-family:'Material_Symbols_Rounded']",
  sharp: "[font-family:'Material_Symbols_Sharp']",
};

/**
 * The Google Fonts stylesheet URL for Material Symbols with every axis. Pass `icons` to download only
 * those glyphs.
 */
function materialSymbolsHref({
  variant = 'rounded',
  icons,
}: { variant?: MaterialSymbolVariant; icons?: string[] } = {}) {
  const family = FAMILIES[variant].replaceAll(' ', '+');
  // Google Fonts wants the icon names sorted.
  const names = icons?.length ? `&icon_names=${[...new Set(icons)].sort().join(',')}` : '';
  // display=block hides the icon names (plain words) until the font arrives, instead of flashing them.
  return `https://fonts.googleapis.com/css2?family=${family}:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200${names}&display=block`;
}

export type MaterialSymbolsFontProps = {
  variant?: MaterialSymbolVariant;
  /** The icon names your app uses. Leave out to load every icon. */
  icons?: string[];
};

/** Loads the font. React hoists the stylesheet into <head> and loads it once, wherever you render this. */
function MaterialSymbolsFont({ variant = 'rounded', icons }: MaterialSymbolsFontProps) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={materialSymbolsHref({ variant, icons })} precedence="default" />
    </>
  );
}

export type MaterialSymbolProps = Omit<React.ComponentProps<'span'>, 'children'> & {
  /** The icon name, e.g. "favorite" or "thumb_up". See fonts.google.com/icons. */
  name: string;
  variant?: MaterialSymbolVariant;
  /** Force solid (true) or outline (false). By default it follows the surrounding control's state. */
  fill?: boolean;
  /** Stroke weight, 100 to 700. */
  weight?: number;
  /** Grade, -50 to 200. */
  grade?: number;
  /** Optical size, 20 to 48. Match it to the rendered size in px for the crispest result. */
  opticalSize?: number;
};

function MaterialSymbol({
  name,
  variant = 'rounded',
  fill,
  weight,
  grade,
  opticalSize,
  className,
  style,
  ...props
}: MaterialSymbolProps) {
  // Explicit props win over the state-driven classes because inline custom properties beat class rules.
  const vars = {
    ...(fill !== undefined && { '--ms-fill': fill ? 1 : 0 }),
    ...(weight !== undefined && { '--ms-wght': weight }),
    ...(grade !== undefined && { '--ms-grad': grade }),
    ...(opticalSize !== undefined && { '--ms-opsz': opticalSize }),
  } as React.CSSProperties;

  return (
    <span
      aria-hidden
      translate="no"
      data-slot="material-symbol"
      className={cn(
        FAMILY_CLASSES[variant],
        // The icon is a ligature, so it must stay one unbroken, untransformed word.
        'inline-block size-[1em] shrink-0 overflow-hidden text-2xl leading-none font-normal tracking-normal whitespace-nowrap normal-case not-italic select-none',
        "[direction:ltr] [font-feature-settings:'liga'] [word-wrap:normal]",
        '[--ms-fill:0] [--ms-grad:0] [--ms-opsz:24] [--ms-wght:400]',
        "[font-variation-settings:'FILL'_var(--ms-fill),'wght'_var(--ms-wght),'GRAD'_var(--ms-grad),'opsz'_var(--ms-opsz)]",
        // The whole trick: the browser interpolates each axis.
        'transition-[font-variation-settings] duration-350 ease-out motion-reduce:transition-none',
        // A little heavier while the surrounding button is hovered.
        'in-[button:hover]:[--ms-wght:500] in-[a:hover]:[--ms-wght:500]',
        // Solid when the surrounding control is on.
        'in-aria-pressed:[--ms-fill:1] in-aria-pressed:[--ms-wght:500]',
        'in-aria-checked:[--ms-fill:1] in-aria-checked:[--ms-wght:500]',
        'in-aria-selected:[--ms-fill:1] in-aria-selected:[--ms-wght:500]',
        'in-aria-[current=page]:[--ms-fill:1] in-aria-[current=page]:[--ms-wght:500]',
        'in-data-pressed:[--ms-fill:1] in-data-pressed:[--ms-wght:500]',
        className,
      )}
      style={{ ...vars, ...style }}
      {...props}
    >
      {name}
    </span>
  );
}

export type MaterialSymbolToggleProps = Omit<React.ComponentProps<'button'>, 'onChange' | 'children'> & {
  /** Icon name. */
  icon: string;
  /** Accessible name, e.g. "Like". */
  label: string;
  variant?: MaterialSymbolVariant;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Classes for the icon. */
  iconClassName?: string;
};

/** An aria-pressed icon button whose icon fills in when it's on. Colour it with `aria-pressed:text-*`. */
function MaterialSymbolToggle({
  icon,
  label,
  variant,
  pressed,
  defaultPressed = false,
  onPressedChange,
  iconClassName,
  className,
  onClick,
  ...props
}: MaterialSymbolToggleProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultPressed);
  const isPressed = pressed ?? uncontrolled;

  return (
    <button
      type="button"
      aria-pressed={isPressed}
      aria-label={label}
      data-slot="material-symbol-toggle"
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (pressed === undefined) setUncontrolled(!isPressed);
        onPressedChange?.(!isPressed);
      }}
      className={cn(
        'inline-flex size-10 items-center justify-center rounded-full text-muted-foreground outline-none',
        'transition-[color,background-color,scale] duration-200 hover:bg-muted hover:text-foreground active:scale-90',
        'aria-pressed:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
        'disabled:pointer-events-none disabled:opacity-50 motion-reduce:active:scale-100',
        className,
      )}
      {...props}
    >
      <MaterialSymbol name={icon} variant={variant} className={iconClassName} />
    </button>
  );
}

export { MaterialSymbol, MaterialSymbolToggle, MaterialSymbolsFont, materialSymbolsHref };
