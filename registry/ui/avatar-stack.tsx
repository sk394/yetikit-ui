'use client';

import * as React from 'react';
import { AnimatePresence, MotionConfig, motion, type Transition } from 'motion/react';
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

type AvatarSize = NonNullable<React.ComponentProps<typeof Avatar>['size']>;
type AvatarStackVariant = 'default' | 'expand';
type TooltipSide = 'top' | 'bottom';

/* -------------------------------------------------------------------------------------------------
 * Tokens
 * -----------------------------------------------------------------------------------------------*/

const SIZE_PX: Record<AvatarSize, number> = { sm: 24, default: 32, lg: 40 };
/** Overlap of the `expand` variant while collapsed (the "-1rem" trick, scaled per size). */
const EXPAND_OVERLAP_PX: Record<AvatarSize, number> = { sm: 12, default: 16, lg: 20 };
/** shadcn's `-space-x-2`. */
const DEFAULT_OVERLAP_PX = 8;
/** Gap between avatars once an animated `expand` stack has spread out. */
const SPREAD_GAP_PX = 4;
const LIFT_PX = 10;
const STAGGER_S = 0.03;

const spreadSpring: Transition = { type: 'spring', bounce: 0.1, duration: 0.25 };
const popSpring: Transition = { type: 'spring', stiffness: 400, damping: 24 };

const rootSizes: Record<AvatarSize, string> = {
  sm: '[--avatar-stack-overlap:-0.75rem]',
  default: '[--avatar-stack-overlap:-1rem]',
  lg: '[--avatar-stack-overlap:-1.25rem]',
};

const countSizes: Record<AvatarSize, string> = {
  sm: 'size-6 text-[0.625rem]',
  default: 'size-8 text-xs',
  lg: 'size-10 text-sm',
};

/* -------------------------------------------------------------------------------------------------
 * Context
 * -----------------------------------------------------------------------------------------------*/

type StackContextValue = {
  variant: AvatarStackVariant;
  size: AvatarSize;
  animate: boolean;
  lift: boolean;
  expanded: boolean;
  tooltipSide: TooltipSide;
};

const StackContext = React.createContext<StackContextValue | null>(null);
const IndexContext = React.createContext(0);

function useStack() {
  const context = React.useContext(StackContext);
  if (!context) throw new Error('<AvatarStackItem> must be rendered inside <AvatarStack>.');
  return context;
}

function useMediaQuery(query: string) {
  return React.useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/* -------------------------------------------------------------------------------------------------
 * AvatarStack
 * -----------------------------------------------------------------------------------------------*/

export type AvatarStackProps = React.ComponentProps<'div'> & {
  /** `default` is the shadcn overlap. `expand` fans the avatars out while the stack is hovered or focused. */
  variant?: AvatarStackVariant;
  /** Sets the overlap and the `+N` bubble, and is passed to child `Avatar`s without their own `size`. */
  size?: AvatarSize;
  /** Drive everything with `motion/react` springs: staggered entrance/exit, a smooth spread for `expand`, and a springy lift. */
  animate?: boolean;
  /** Raise the hovered (or focused) avatar above its neighbours and nudge it up. */
  lift?: boolean;
  /** Render at most this many avatars. The rest collapse into a `+N` bubble. */
  clip?: number;
  /** Total number of people, when you only pass the first few (e.g. 10 loaded of 100). Defaults to the number of children. */
  total?: number;
  /** Tooltip for the `+N` bubble. A function receives the hidden count. */
  countTooltip?: React.ReactNode | ((hidden: number) => React.ReactNode);
  /** Which side tooltips open on. */
  tooltipSide?: TooltipSide;
};

function AvatarStack({
  className,
  variant = 'default',
  size = 'default',
  animate = false,
  lift = false,
  clip,
  total,
  countTooltip,
  tooltipSide = 'top',
  children,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: AvatarStackProps) {
  const isHoverDevice = useMediaQuery('(hover: hover) and (pointer: fine)');
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  const items = React.Children.toArray(children).filter(React.isValidElement);
  const visible = clip != null ? items.slice(0, Math.max(0, clip)) : items;
  const hidden = Math.max(0, (total ?? items.length) - visible.length);
  const expanded = variant === 'expand' && ((hovered && isHoverDevice) || focused);

  const context = React.useMemo<StackContextValue>(
    () => ({ variant, size, animate, lift, expanded, tooltipSide }),
    [variant, size, animate, lift, expanded, tooltipSide],
  );

  const nodes = visible.map((child, index) => (
    <IndexContext.Provider key={child.key ?? index} value={index}>
      {child.type === AvatarStackItem ? child : <AvatarStackItem>{child}</AvatarStackItem>}
    </IndexContext.Provider>
  ));

  if (hidden > 0) {
    nodes.push(
      <IndexContext.Provider key="avatar-stack-count" value={visible.length}>
        <AvatarStackItem
          aria-label={`${hidden} more`}
          tooltip={typeof countTooltip === 'function' ? countTooltip(hidden) : countTooltip}
        >
          <AvatarStackCount>+{hidden}</AvatarStackCount>
        </AvatarStackItem>
      </IndexContext.Provider>,
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <StackContext.Provider value={context}>
        <div
          role="group"
          data-slot="avatar-stack"
          data-variant={variant}
          data-expanded={expanded || undefined}
          className={cn(
            'flex items-center',
            rootSizes[size],
            !animate && variant === 'default' && '-space-x-2',
            !animate && variant === 'expand' && 'group/avatar-stack',
            className,
          )}
          onPointerEnter={(event) => {
            onPointerEnter?.(event);
            if (event.pointerType === 'mouse') setHovered(true);
          }}
          onPointerLeave={(event) => {
            onPointerLeave?.(event);
            setHovered(false);
          }}
          onFocus={(event) => {
            onFocus?.(event);
            if (event.target.matches(':focus-visible')) setFocused(true);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
          }}
          {...props}
        >
          {animate ? <AnimatePresence>{nodes}</AnimatePresence> : nodes}
        </div>
      </StackContext.Provider>
    </MotionConfig>
  );
}

/* -------------------------------------------------------------------------------------------------
 * AvatarStackItem
 * -----------------------------------------------------------------------------------------------*/

type MotionConflicts = 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration' | 'onDrag' | 'onDragStart' | 'onDragEnd';

export type AvatarStackItemProps = Omit<React.ComponentProps<'div'>, MotionConflicts> & {
  /** Shown while the item is hovered, focused or tapped. Any React node, and it stays open while you hover it, so it can hold buttons. */
  tooltip?: React.ReactNode;
  /** Classes for the tooltip surface. Merged last, so they can restyle it fully. */
  tooltipClassName?: string;
};

function AvatarStackItem({
  tooltip,
  tooltipClassName,
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  onPointerUp,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: AvatarStackItemProps) {
  const { variant, size, animate, lift, expanded, tooltipSide } = useStack();
  const index = React.useContext(IndexContext);
  const tooltipId = React.useId();
  const tooltipRef = React.useRef<HTMLDivElement>(null);

  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);

  const hasTooltip = tooltip != null && tooltip !== false;
  const active = hovered || focused || pressed;
  const open = hasTooltip && active;
  const lifted = lift && active;

  const close = () => {
    setHovered(false);
    setFocused(false);
    setPressed(false);
  };

  // Forward the stack size to shadcn Avatars that don't set their own.
  const content =
    React.isValidElement<{ size?: AvatarSize }>(children) && children.type === Avatar && children.props.size === undefined
      ? React.cloneElement(children, { size })
      : children;

  const handlers = {
    onPointerEnter: (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerEnter?.(event);
      if (event.pointerType === 'mouse') setHovered(true);
    },
    onPointerLeave: (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event);
      setHovered(false);
    },
    // Touch and pen have no hover: a tap toggles the tooltip instead.
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerUp?.(event);
      if (event.pointerType !== 'mouse' && !tooltipRef.current?.contains(event.target as Node)) {
        setPressed((value) => !value);
      }
    },
    onFocus: (event: React.FocusEvent<HTMLDivElement>) => {
      onFocus?.(event);
      if (event.target.matches(':focus-visible')) setFocused(true);
    },
    onBlur: (event: React.FocusEvent<HTMLDivElement>) => {
      onBlur?.(event);
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.key === 'Escape' && open) {
        event.stopPropagation();
        close();
      }
    },
  };

  const shared = {
    'data-slot': 'avatar-stack-item',
    'data-state': open ? 'open' : 'closed',
    tabIndex: hasTooltip ? 0 : undefined,
    'aria-describedby': open ? tooltipId : undefined,
    ...handlers,
    ...props,
  };

  const baseClassName = cn(
    'relative shrink-0 rounded-full ring-2 ring-background outline-none',
    'hover:z-10 focus-visible:z-10 focus-visible:ring-ring',
    active && 'z-10',
    open && 'z-50',
  );

  const tooltipNode = (
    <AvatarStackTooltip ref={tooltipRef} id={tooltipId} open={open} side={tooltipSide} className={tooltipClassName}>
      {tooltip}
    </AvatarStackTooltip>
  );

  if (!animate) {
    return (
      <div
        {...shared}
        className={cn(
          baseClassName,
          'transition-[margin,translate] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none',
          variant === 'expand' && [
            'not-first:ms-(--avatar-stack-overlap)',
            'group-hover/avatar-stack:not-first:ms-0 group-focus-within/avatar-stack:not-first:ms-0',
          ],
          lifted && '-translate-y-2.5',
          className,
        )}
      >
        {content}
        {tooltipNode}
      </div>
    );
  }

  const restMargin = variant === 'expand' ? -EXPAND_OVERLAP_PX[size] : -DEFAULT_OVERLAP_PX;
  const marginInlineStart = index === 0 ? 0 : expanded ? SPREAD_GAP_PX : restMargin;
  const delay = index * STAGGER_S;

  return (
    <motion.div
      {...shared}
      className={cn(baseClassName, className)}
      initial={{ opacity: 0, scale: 0.6, x: -12, marginInlineStart }}
      animate={{ opacity: 1, scale: 1, x: 0, y: lifted ? -LIFT_PX : 0, marginInlineStart }}
      exit={{ opacity: 0, scale: 0.6, marginInlineStart: -SIZE_PX[size], transition: spreadSpring }}
      transition={{
        ...spreadSpring,
        delay,
        opacity: { ...popSpring, delay },
        scale: { ...popSpring, delay },
        x: { ...popSpring, delay },
        y: popSpring,
      }}
    >
      <motion.div
        className="rounded-full"
        animate={{ scale: expanded ? 1.05 : 1 }}
        transition={{ ...spreadSpring, delay }}
      >
        {content}
      </motion.div>
      {tooltipNode}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Tooltip + count
 * -----------------------------------------------------------------------------------------------*/

type AvatarStackTooltipProps = {
  ref?: React.Ref<HTMLDivElement>;
  id: string;
  open: boolean;
  side: TooltipSide;
  className?: string;
  children: React.ReactNode;
};

function AvatarStackTooltip({ ref, id, open, side, className, children }: AvatarStackTooltipProps) {
  const isLabel = typeof children === 'string' || typeof children === 'number';
  const offset = side === 'top' ? 10 : -10;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="tooltip"
          ref={ref}
          initial={{ x: '-50%', y: offset, opacity: 0, scale: 0.7 }}
          animate={{ x: '-50%', y: 0, opacity: 1, scale: 1 }}
          exit={{ x: '-50%', y: offset, opacity: 0, scale: 0.7 }}
          transition={popSpring}
          // The padding is an invisible bridge so the pointer can travel into the tooltip.
          className={cn(
            'absolute left-1/2 z-50',
            side === 'top' ? 'bottom-full origin-bottom pb-2' : 'top-full origin-top pt-2',
          )}
        >
          <div
            id={id}
            role={isLabel ? 'tooltip' : undefined}
            data-slot="avatar-stack-tooltip"
            className={cn(
              'w-max shadow-lg',
              isLabel
                ? 'rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground'
                : 'rounded-lg border bg-popover p-1.5 text-sm text-popover-foreground',
              className,
            )}
          >
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AvatarStackCount({ className, ...props }: React.ComponentProps<'div'>) {
  const { size } = useStack();
  return (
    <div
      data-slot="avatar-stack-count"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground tabular-nums',
        countSizes[size],
        className,
      )}
      {...props}
    />
  );
}

export { AvatarStack, AvatarStackItem, AvatarStackCount };
