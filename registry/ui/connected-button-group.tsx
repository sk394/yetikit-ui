'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A connected (segmented) button group, done with CSS only.
 *
 * Every item rounds its corners with
 *
 *   border-radius: var(--l, var(--in)) var(--r, var(--in)) var(--r, var(--in)) var(--l, var(--in));
 *
 * so each side falls back to the small inner radius `--in` unless `--l` / `--r` is set:
 *   - the first item sets `--l` and the last sets `--r` to `--full`, so the row reads as one pill cut into pieces
 *   - an item that `:has(:checked)` sets both to `--full`, turns primary and pops out as its own pill
 *   - `:active` drops every corner to 4px, so the button tightens under your finger
 * The radius transition uses an overshooting cubic-bezier, so each shape change springs.
 */

type ConnectedButtonGroupSize = 'sm' | 'default' | 'lg';

const groupSizes: Record<ConnectedButtonGroupSize, string> = {
  sm: 'h-8 text-xs [--full:1rem] [--in:6px]',
  default: 'h-10 text-sm [--full:1.25rem] [--in:8px]',
  lg: 'h-12 text-base [--full:1.5rem] [--in:10px]',
};

const itemSizes: Record<ConnectedButtonGroupSize, string> = {
  sm: 'gap-1.5 px-3 [&_svg]:size-3.5',
  default: 'gap-2 px-4 [&_svg]:size-4',
  lg: 'gap-2 px-5 [&_svg]:size-5',
};

type GroupContextValue = {
  name: string;
  size: ConnectedButtonGroupSize;
  value: string | undefined;
  defaultValue: string | undefined;
  disabled: boolean;
  onValueChange: ((value: string) => void) | undefined;
};

const GroupContext = React.createContext<GroupContextValue | null>(null);

export type ConnectedButtonGroupProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  /** The selected value (controlled). */
  value?: string;
  /** The initially selected value (uncontrolled). */
  defaultValue?: string;
  /** Called with the new value when the selection changes. */
  onValueChange?: (value: string) => void;
  /** Radio `name`, also used when the group is submitted in a form. Defaults to a generated id. */
  name?: string;
  size?: ConnectedButtonGroupSize;
  /** Disable every item. */
  disabled?: boolean;
};

function ConnectedButtonGroup({
  className,
  value,
  defaultValue,
  onValueChange,
  name,
  size = 'default',
  disabled = false,
  ...props
}: ConnectedButtonGroupProps) {
  const generatedName = React.useId();
  const context = React.useMemo<GroupContextValue>(
    () => ({ name: name ?? generatedName, size, value, defaultValue, disabled, onValueChange }),
    [name, generatedName, size, value, defaultValue, disabled, onValueChange],
  );

  return (
    <GroupContext.Provider value={context}>
      <div
        role="radiogroup"
        data-slot="connected-button-group"
        aria-disabled={disabled || undefined}
        className={cn('inline-flex max-w-full gap-0.5', groupSizes[size], className)}
        {...props}
      />
    </GroupContext.Provider>
  );
}

export type ConnectedButtonGroupItemProps = Omit<React.ComponentProps<'label'>, 'htmlFor'> & {
  value: string;
  disabled?: boolean;
  /** Props for the underlying (visually hidden) radio input. */
  inputProps?: Omit<React.ComponentProps<'input'>, 'type' | 'name' | 'value' | 'checked' | 'defaultChecked'>;
};

function ConnectedButtonGroupItem({
  className,
  value,
  disabled,
  inputProps,
  children,
  ...props
}: ConnectedButtonGroupItemProps) {
  const group = React.useContext(GroupContext);
  if (!group) throw new Error('<ConnectedButtonGroupItem> must be rendered inside <ConnectedButtonGroup>.');

  const controlled = group.value !== undefined;
  const isDisabled = group.disabled || disabled;

  return (
    <label
      data-slot="connected-button-group-item"
      className={cn(
        'relative inline-flex h-full grow cursor-pointer items-center justify-center font-medium whitespace-nowrap select-none',
        'bg-secondary text-secondary-foreground hover:bg-secondary/70',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        itemSizes[group.size],
        // The trick: each side falls back to the inner radius unless --l / --r is set.
        '[border-radius:var(--l,var(--in))_var(--r,var(--in))_var(--r,var(--in))_var(--l,var(--in))]',
        // Outer ends of the row are fully rounded, so the row reads as one pill.
        'not-active:first:[--l:var(--full)] not-active:last:[--r:var(--full)]',
        // The pick becomes its own pill in the primary colour.
        'not-active:has-checked:[--l:var(--full)] not-active:has-checked:[--r:var(--full)]',
        'has-checked:bg-primary has-checked:text-primary-foreground',
        // Pressing tightens every corner to 4px.
        'active:[--l:4px] active:[--r:4px] active:[--in:4px]',
        // Springy radius, quick colour.
        '[transition:border-radius_400ms_cubic-bezier(.34,1.56,.64,1),background-color_150ms,color_150ms]',
        'motion-reduce:[transition:background-color_150ms,color_150ms]',
        'has-focus-visible:z-10 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50',
        'has-disabled:pointer-events-none has-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <input
        type="radio"
        className="sr-only"
        name={group.name}
        value={value}
        disabled={isDisabled}
        checked={controlled ? group.value === value : undefined}
        defaultChecked={controlled ? undefined : group.defaultValue === value}
        {...inputProps}
        onChange={(event) => {
          inputProps?.onChange?.(event);
          if (event.target.checked) group.onValueChange?.(value);
        }}
      />
      {children}
    </label>
  );
}

export { ConnectedButtonGroup, ConnectedButtonGroupItem };
