'use client';

import * as React from 'react';
import UseAnimations, { type Animation, type Interaction } from 'react-useanimations';
import { cn } from '@/lib/utils';
import { animatedIconLoaders, type AnimatedIconName } from './animated-icon-loaders';

/*
 * Animated icons from useAnimations (https://useanimations.com), played by `react-useanimations`.
 *
 * The library draws an icon and gives it one interaction (hover, click, toggle, loop). This file adds the
 * parts an app needs around that:
 *
 *   <AnimatedIcon>        any of the 300 icons by name (lazy, about 2 KB each) or an imported animation,
 *                         plus triggers the library doesn't have: `mount`, `in-view` and `manual`
 *                         (`ref.current.play()`), stroke width, colours and reduced-motion handling.
 *
 *   <AnimatedIconButton>  a real <button> (or <a>) around the icon. Hovering or focusing the whole button
 *                         plays the icon, not just the 24 px glyph. It adds:
 *                           - toggles: pressed / defaultPressed / onPressedChange, with aria-pressed
 *                           - async actions: onAction can return a promise; the icon turns into a spinner,
 *                             then a check or an error, and the result is announced to screen readers
 *                           - confirm: a destructive action needs a second press
 *                           - variants, sizes, shapes, a visible label and a badge
 *
 * The library's own props (speed, loop, autoplay, fillColor, ...) still work on both.
 */

export type { AnimatedIconName };

/* -------------------------------------------------------------------------------------------------
 * Loading icons by name
 * -----------------------------------------------------------------------------------------------*/

const loaded = new Map<string, Animation>();
const loading = new Map<string, Promise<Animation | undefined>>();

/** Loads an icon ahead of time, e.g. the success icon of a button before it's pressed. */
function preloadAnimatedIcon(name: AnimatedIconName): Promise<Animation | undefined> {
  const done = loaded.get(name);
  if (done) return Promise.resolve(done);
  let request = loading.get(name);
  if (!request) {
    const loader = animatedIconLoaders[name];
    if (!loader) {
      console.warn(`AnimatedIcon: there is no icon named "${name}".`);
      return Promise.resolve(undefined);
    }
    request = loader().then(
      (mod) => {
        loaded.set(name, mod.default);
        return mod.default;
      },
      (error: unknown) => {
        loading.delete(name);
        console.error(`AnimatedIcon: couldn't load "${name}".`, error);
        return undefined;
      },
    );
    loading.set(name, request);
  }
  return request;
}

/** The animation for a name (once it has loaded) or an animation object as is. */
function useAnimation(icon: AnimatedIconName | Animation): Animation | undefined {
  const name = typeof icon === 'string' ? icon : undefined;
  const [, rerender] = React.useReducer((n: number) => n + 1, 0);

  React.useEffect(() => {
    if (!name || loaded.has(name)) return;
    let live = true;
    preloadAnimatedIcon(name).then(() => live && rerender());
    return () => {
      live = false;
    };
  }, [name]);

  return name ? loaded.get(name) : (icon as Animation);
}

/* -------------------------------------------------------------------------------------------------
 * Reduced motion
 * -----------------------------------------------------------------------------------------------*/

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

/* -------------------------------------------------------------------------------------------------
 * Host: lets a parent element (a button, a card, a nav link) receive the icon's hover/click handling
 * -----------------------------------------------------------------------------------------------*/

type IconEvents = {
  onClick: (event: React.MouseEvent<HTMLElement>) => void;
  onMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
  onMouseLeave: (event: React.MouseEvent<HTMLElement>) => void;
  onPointerEnter: (event: React.PointerEvent<HTMLElement>) => void;
  onFocus: (event: React.FocusEvent<HTMLElement>) => void;
  onBlur: (event: React.FocusEvent<HTMLElement>) => void;
};

/** Holds the handlers of the icon currently mounted inside a host element. */
function createIconHost() {
  let current: IconEvents | null = null;
  return {
    register(events: IconEvents) {
      current = events;
      return () => {
        if (current === events) current = null;
      };
    },
    get: () => current,
  };
}

type IconHost = ReturnType<typeof createIconHost>;

const HostContext = React.createContext<IconHost | null>(null);

function RegisterWithHost({ host, events }: { host: IconHost; events: IconEvents }) {
  React.useLayoutEffect(() => host.register(events));
  return null;
}

/**
 * Makes the icons inside play from events on your own element (a nav link, a card, a menu item), so
 * hovering anywhere on it plays the icon. Wrap the element in <AnimatedIconHost> and spread `host.props`:
 *
 *   const host = useAnimatedIconHost();
 *   <AnimatedIconHost host={host}>
 *     <a href="/inbox" {...host.props}><AnimatedIcon icon="mail" /> Inbox</a>
 *   </AnimatedIconHost>
 *
 * Pass your own handlers to the hook rather than to the element, so both run.
 */
function useAnimatedIconHost<T extends HTMLElement = HTMLElement>(handlers: Partial<React.DOMAttributes<T>> = {}) {
  const [host] = React.useState(createIconHost);
  const forward =
    <K extends keyof IconEvents>(key: K) =>
    (event: Parameters<IconEvents[K]>[0]) => {
      (handlers[key] as ((event: unknown) => void) | undefined)?.(event);
      if (!event.defaultPrevented) (host.get()?.[key] as ((event: unknown) => void) | undefined)?.(event);
    };
  return {
    host,
    props: {
      onClick: forward('onClick'),
      onMouseEnter: forward('onMouseEnter'),
      onMouseLeave: forward('onMouseLeave'),
      onPointerEnter: forward('onPointerEnter'),
      onFocus: forward('onFocus'),
      onBlur: forward('onBlur'),
    },
  };
}

/** Provides the host from `useAnimatedIconHost` to the icons below it. */
function AnimatedIconHost({
  host,
  children,
}: {
  host: ReturnType<typeof useAnimatedIconHost>;
  children: React.ReactNode;
}) {
  return <HostContext.Provider value={host.host}>{children}</HostContext.Provider>;
}

/* -------------------------------------------------------------------------------------------------
 * AnimatedIcon
 * -----------------------------------------------------------------------------------------------*/

/**
 * When the icon plays. The library's interactions, plus:
 * - `mount`: plays once when it first appears.
 * - `in-view`: plays once every time it scrolls into view.
 * - `manual`: only when you call `ref.current.play()`.
 */
export type AnimatedIconTrigger = Interaction | 'mount' | 'in-view' | 'manual';

export type AnimatedIconHandle = {
  /** Plays the animation once from the start. */
  play: () => void;
};

export type AnimatedIconProps = Omit<React.ComponentProps<'span'>, 'ref' | 'children'> & {
  /** Any useAnimations icon name (loaded on demand), or an animation you imported. */
  icon: AnimatedIconName | Animation;
  /** When the icon plays. Defaults to the icon's own interaction. */
  trigger?: AnimatedIconTrigger;
  /** Width and height. Numbers are px; strings are any CSS length, e.g. `'1em'`. */
  size?: number | string;
  /** Stroke colour. Defaults to the text colour, so `text-*` classes work. */
  color?: string;
  /** Colour of filled parts, e.g. a liked heart. Defaults to `color`. */
  fillColor?: string;
  /** Stroke width in the icon's own units (most icons use 1.5 to 2). */
  strokeWidth?: number;
  /** Playback speed. 1 is normal. */
  speed?: number;
  /** For `click-toggle`: true shows the end state. Controlled. */
  active?: boolean;
  /** Loop the animation (or a number of times). Defaults per trigger. */
  loop?: boolean | number;
  /** Play straight away. Defaults to true for `loop` icons. */
  autoplay?: boolean;
  /** Accessible name. Without one the icon is decorative (aria-hidden). */
  label?: string;
  /** Shown while the icon's code is loading. Defaults to an empty box of the same size. */
  fallback?: React.ReactNode;
  ref?: React.Ref<AnimatedIconHandle>;
};

const PROGRAMMATIC: AnimatedIconTrigger[] = ['mount', 'in-view', 'manual'];

function AnimatedIcon({
  icon,
  trigger,
  size = 24,
  color,
  fillColor,
  strokeWidth,
  speed,
  active,
  loop,
  autoplay,
  label,
  fallback,
  className,
  style,
  ref,
  ...props
}: AnimatedIconProps) {
  const animation = useAnimation(icon);
  const host = React.useContext(HostContext);
  const reducedMotion = usePrefersReducedMotion();
  const programmatic = trigger !== undefined && PROGRAMMATIC.includes(trigger);

  // Each play remounts the player with autoplay on: the library has no play() of its own.
  const [plays, setPlays] = React.useState(0);
  const play = React.useCallback(() => {
    if (!reducedMotion) setPlays((n) => n + 1);
  }, [reducedMotion]);
  React.useImperativeHandle(ref, () => ({ play }), [play]);

  const [element, setElement] = React.useState<HTMLSpanElement | null>(null);
  React.useEffect(() => {
    if (trigger !== 'in-view' || !element || typeof IntersectionObserver === 'undefined') return;
    let wasVisible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !wasVisible) play();
        wasVisible = entry.isIntersecting;
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [trigger, element, play]);

  const vars = {
    ...(strokeWidth !== undefined && { '--ai-stroke-width': strokeWidth }),
  } as React.CSSProperties;
  const classes = cn(
    'align-middle',
    strokeWidth !== undefined && '[&_path]:[stroke-width:var(--ai-stroke-width)]',
    className,
  );

  if (!animation) {
    return (
      <span
        aria-hidden={label ? undefined : true}
        role={label ? 'img' : undefined}
        aria-label={label}
        data-slot="animated-icon"
        data-loading=""
        className={cn('inline-block shrink-0', classes)}
        style={{ width: size, height: size, ...vars, ...style }}
        {...props}
      >
        {fallback}
      </span>
    );
  }

  const interaction: Interaction | undefined = programmatic ? 'click-replay' : (trigger as Interaction | undefined);
  const autoplayOnce = programmatic && !reducedMotion && (plays > 0 || trigger === 'mount');

  return (
    <UseAnimations
      key={plays}
      animation={animation}
      interaction={interaction}
      size={size}
      strokeColor={color}
      fillColor={fillColor}
      speed={speed}
      active={active}
      loop={programmatic ? (loop ?? false) : loop}
      autoplay={autoplayOnce || autoplay}
      aria-label={label}
      data-slot="animated-icon"
      className={classes}
      style={{ ...vars, ...style }}
      {...props}
      render={(events, animationProps) => {
        const { ref: playerRef, ...rest } = animationProps;
        const setRefs = (node: HTMLElement | null) => {
          playerRef(node);
          setElement(node as HTMLSpanElement | null);
        };
        // Programmatic triggers ignore pointer events. Inside a host, the host element gets them instead.
        if (programmatic) return <span ref={setRefs} {...rest} />;
        if (host) {
          return (
            <>
              <RegisterWithHost host={host} events={events} />
              <span ref={setRefs} {...rest} />
            </>
          );
        }
        return <span ref={setRefs} {...rest} {...events} />;
      }}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * AnimatedIconButton
 * -----------------------------------------------------------------------------------------------*/

type Variant = 'ghost' | 'outline' | 'solid' | 'secondary' | 'destructive';
type Size = 'sm' | 'md' | 'lg';
type Shape = 'rounded' | 'circle';
type ActionState = 'idle' | 'confirm' | 'pending' | 'success' | 'error';

const VARIANTS: Record<Variant, string> = {
  ghost: 'text-foreground hover:bg-muted aria-pressed:bg-muted/60',
  outline: 'border border-border bg-background text-foreground shadow-xs hover:bg-muted aria-pressed:bg-muted',
  solid: 'bg-primary text-primary-foreground hover:bg-primary/85',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/75',
  destructive: 'bg-destructive/10 text-destructive hover:bg-destructive/20 dark:bg-destructive/20',
};

const SIZES: Record<Size, { icon: number; square: string; text: string }> = {
  sm: { icon: 16, square: 'size-8', text: 'h-8 gap-1.5 px-2.5 text-xs' },
  md: { icon: 20, square: 'size-10', text: 'h-10 gap-2 px-3.5 text-sm' },
  lg: { icon: 24, square: 'size-12', text: 'h-12 gap-2.5 px-5 text-base' },
};

export type AnimatedIconButtonProps = Omit<React.ComponentProps<'button'>, 'ref' | 'onClick'> & {
  /** Any useAnimations icon name, or an animation you imported. */
  icon: AnimatedIconName | Animation;
  /** Accessible name. Required when there's no visible text. */
  label?: string;
  /** Visible text next to the icon. */
  children?: React.ReactNode;
  iconPosition?: 'start' | 'end';
  variant?: Variant;
  size?: Size;
  shape?: Shape;
  /** When the icon plays. Defaults to the icon's own interaction, or `click-toggle` for toggles. */
  trigger?: AnimatedIconTrigger;
  /** Classes for the icon. */
  iconClassName?: string;
  /** Any other AnimatedIcon props, e.g. `{ speed: 1.5, strokeWidth: 2.5 }`. */
  iconProps?: Partial<Omit<AnimatedIconProps, 'icon' | 'trigger' | 'active' | 'ref'>>;
  /** Render as a link. */
  href?: string;
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
  /** A small counter or dot on the corner, e.g. unread count. */
  badge?: React.ReactNode;

  /** Make it a toggle (aria-pressed). Implied by `pressed`, `defaultPressed` or `onPressedChange`. */
  toggle?: boolean;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Icon colour while pressed, e.g. `'#f43f5e'`. Or style it with `aria-pressed:text-*`. */
  activeColor?: string;

  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Runs on press. Return a promise to show pending, success and error states. */
  onAction?: (event: React.MouseEvent<HTMLElement>) => unknown;
  /** Ask for a second press before running `onAction`. */
  confirm?: boolean;
  /** Icon while waiting for confirmation. */
  confirmIcon?: AnimatedIconName | Animation;
  confirmLabel?: string;
  /** Icon while the action's promise is pending. `false` keeps the icon. */
  pendingIcon?: AnimatedIconName | Animation | false;
  pendingLabel?: string;
  /** Icon after the promise resolves. `false` keeps the icon. */
  successIcon?: AnimatedIconName | Animation | false;
  successLabel?: string;
  /** Icon after the promise rejects. `false` keeps the icon. */
  errorIcon?: AnimatedIconName | Animation | false;
  errorLabel?: string;
  /** How long success, error and confirm states last, in ms. */
  resetAfter?: number;
  ref?: React.Ref<AnimatedIconHandle>;
};

function isPromise(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | undefined)?.then === 'function';
}

function AnimatedIconButton({
  icon,
  label,
  children,
  iconPosition = 'start',
  variant = 'ghost',
  size = 'md',
  shape = children ? 'rounded' : 'circle',
  trigger,
  iconClassName,
  iconProps,
  href,
  target,
  rel,
  badge,
  toggle,
  pressed: pressedProp,
  defaultPressed,
  onPressedChange,
  activeColor,
  onClick,
  onAction,
  confirm = false,
  confirmIcon = 'alertCircle',
  confirmLabel = 'Press again to confirm',
  pendingIcon = 'loading',
  pendingLabel,
  successIcon = 'checkCircle',
  successLabel = 'Done',
  errorIcon = 'error',
  errorLabel = 'Something went wrong',
  resetAfter = 2000,
  disabled,
  className,
  style,
  onMouseEnter,
  onMouseLeave,
  onPointerEnter,
  onFocus,
  onBlur,
  ref,
  ...props
}: AnimatedIconButtonProps) {
  const isToggle = toggle ?? (pressedProp !== undefined || defaultPressed !== undefined || onPressedChange !== undefined);
  const [uncontrolledPressed, setUncontrolledPressed] = React.useState(defaultPressed ?? false);
  const pressed = pressedProp ?? uncontrolledPressed;

  const [state, setState] = React.useState<ActionState>('idle');
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const run = React.useRef(0);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const settle = (next: ActionState) => {
    setState(next);
    clearTimeout(timer.current);
    if (next !== 'idle' && next !== 'pending') timer.current = setTimeout(() => setState('idle'), resetAfter);
  };

  // Have the state icons ready before they're needed.
  const hasActionStates = Boolean(onAction);
  React.useEffect(() => {
    if (!hasActionStates) return;
    for (const extra of [pendingIcon, successIcon, errorIcon, confirm && confirmIcon]) {
      if (typeof extra === 'string') void preloadAnimatedIcon(extra as AnimatedIconName);
    }
  }, [hasActionStates, pendingIcon, successIcon, errorIcon, confirm, confirmIcon]);

  const host = useAnimatedIconHost<HTMLElement>({ onMouseEnter, onMouseLeave, onPointerEnter, onFocus, onBlur });

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || state === 'pending') return;

    if (onAction && confirm && state !== 'confirm') {
      settle('confirm');
      return;
    }

    if (isToggle) {
      if (pressedProp === undefined) setUncontrolledPressed(!pressed);
      onPressedChange?.(!pressed);
    }

    host.props.onClick(event);

    if (!onAction) return;
    const result = onAction(event);
    if (!isPromise(result)) {
      settle('idle');
      return;
    }
    const id = ++run.current;
    settle('pending');
    result.then(
      () => id === run.current && settle('success'),
      () => id === run.current && settle('error'),
    );
  };

  const stateIcon =
    state === 'confirm'
      ? confirmIcon
      : state === 'pending'
        ? pendingIcon
        : state === 'success'
          ? successIcon
          : state === 'error'
            ? errorIcon
            : false;

  const statusText =
    state === 'confirm'
      ? confirmLabel
      : state === 'pending'
        ? (pendingLabel ?? 'Working')
        : state === 'success'
          ? successLabel
          : state === 'error'
            ? errorLabel
            : '';

  const visibleText =
    children !== undefined && children !== null && state !== 'idle'
      ? state === 'pending'
        ? (pendingLabel ?? children)
        : statusText
      : children;

  const dims = SIZES[size];
  const iconSize = iconProps?.size ?? dims.icon;

  const iconElement = stateIcon ? (
    <AnimatedIcon
      key={state}
      icon={stateIcon}
      trigger={state === 'pending' ? 'loop' : 'mount'}
      {...iconProps}
      size={iconSize}
      className={iconClassName}
    />
  ) : (
    <AnimatedIcon
      ref={ref}
      icon={icon}
      trigger={trigger ?? (isToggle ? 'click-toggle' : undefined)}
      active={isToggle ? pressed : undefined}
      {...iconProps}
      size={iconSize}
      className={cn(activeColor && 'in-aria-pressed:text-(--ai-active)', iconClassName)}
    />
  );

  const content = (
    <>
      {iconPosition === 'start' && iconElement}
      {visibleText !== undefined && visibleText !== null && <span className="truncate">{visibleText}</span>}
      {iconPosition === 'end' && iconElement}
      {badge !== undefined && badge !== null && badge !== false && (
        <span
          data-slot="animated-icon-badge"
          className={cn(
            'pointer-events-none absolute -top-0.5 -right-0.5 grid min-w-4.5 place-items-center rounded-full bg-destructive px-1',
            'text-[10px] leading-4.5 font-semibold text-white tabular-nums ring-2 ring-background',
            badge === true && 'size-2.5 min-w-0 p-0',
          )}
        >
          {badge === true ? null : badge}
        </span>
      )}
    </>
  );

  const shared = {
    'data-slot': 'animated-icon-button',
    'data-state': state,
    'aria-label': state !== 'idle' && !children ? statusText : label,
    'aria-busy': state === 'pending' || undefined,
    className: cn(
      'relative inline-flex shrink-0 cursor-pointer items-center justify-center font-medium whitespace-nowrap outline-none select-none',
      'transition-[color,background-color,box-shadow,scale] duration-200 active:scale-95 motion-reduce:active:scale-100',
      'focus-visible:ring-[3px] focus-visible:ring-ring/50',
      'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
      'data-[state=confirm]:bg-destructive data-[state=confirm]:text-white',
      'data-[state=success]:text-emerald-600 dark:data-[state=success]:text-emerald-400',
      'data-[state=error]:text-destructive',
      VARIANTS[variant],
      children ? dims.text : dims.square,
      shape === 'circle' ? 'rounded-full' : 'rounded-lg',
      className,
    ),
    style: { ...(activeColor && { '--ai-active': activeColor }), ...style } as React.CSSProperties,
    ...host.props,
    onClick: handleClick,
  };

  const element = href ? (
    <a
      href={disabled ? undefined : href}
      target={target}
      rel={rel ?? (target === '_blank' ? 'noreferrer' : undefined)}
      aria-disabled={disabled || undefined}
      {...shared}
      {...(props as React.ComponentProps<'a'>)}
    >
      {content}
    </a>
  ) : (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={isToggle ? pressed : undefined}
      {...shared}
      {...props}
    >
      {content}
    </button>
  );

  return (
    <AnimatedIconHost host={host}>
      {element}
      {hasActionStates && (
        <span role="status" aria-live="polite" className="sr-only">
          {state === 'idle' ? '' : statusText}
        </span>
      )}
    </AnimatedIconHost>
  );
}

export {
  AnimatedIcon,
  AnimatedIconButton,
  AnimatedIconHost,
  preloadAnimatedIcon,
  useAnimatedIconHost,
};
