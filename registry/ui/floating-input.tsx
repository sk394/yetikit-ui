import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A text field with a floating label, in CSS only. Two variants:
 *
 * filled (default)
 *   - A flat block, rounded at the top, with a 1px inset shadow as its bottom edge.
 *   - `::after` is a 2px line along the bottom at `scale-x: 0`. On `:focus-within` it scales to 1. With
 *     `transform-origin: center` it grows out from the middle in both directions; with `left` it wipes.
 *
 * outlined
 *   - A 1px inset-shadow border all round that thickens to 2px in the primary colour on focus.
 *   - The label can float inside the border, or up onto the top border at the start or the end. On the
 *     border it gets a background (`--fi-notch`, the page background by default) that cuts a notch in
 *     the line. Floating to the end animates `inset-inline-start` to 100% and translates the label back
 *     by its own width, so it slides across without measuring anything.
 *
 * Either way the label floats while the field is `:focus-within`, or `:has(input:not(:placeholder-shown))`.
 * "Has a value" is `:not(:placeholder-shown)`, which is why the input always gets a placeholder (a single
 * space when you don't pass one). Invalid (`aria-invalid`) and disabled states are styled with `:has()`.
 */

type FloatingInputVariant = 'filled' | 'outlined';
type FloatingInputRounded = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
type FloatingInputLabelPosition = 'inside' | 'border-start' | 'border-end';

const radius: Record<FloatingInputRounded, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  // A pill needs more side padding so the text and label clear the curve.
  full: 'rounded-full [--fi-x:1.5rem]',
};

export type FloatingInputProps = Omit<React.ComponentProps<'input'>, 'size'> & {
  /** The label shown inside the field, which floats up on focus or when filled. */
  label: React.ReactNode;
  /** `filled`: a tinted block with a bottom line. `outlined`: a border all round. */
  variant?: FloatingInputVariant;
  /** Corner radius. Filled fields default to small top corners only; outlined fields to `md`. */
  rounded?: FloatingInputRounded;
  /**
   * Outlined only: where the floated label goes. `inside` the border, or onto the top border at the
   * start or the end. Filled fields always float inside.
   */
  labelPosition?: FloatingInputLabelPosition;
  /** Filled only: how the focus underline appears: grow out from the centre, or wipe in from the start. */
  underline?: 'center' | 'start';
  /** Classes for the input element. `className` goes on the field wrapper. */
  inputClassName?: string;
};

function FloatingInput({
  label,
  variant = 'filled',
  rounded,
  labelPosition = 'inside',
  underline = 'center',
  className,
  inputClassName,
  id,
  placeholder,
  ...props
}: FloatingInputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const outlined = variant === 'outlined';
  const onBorder = outlined && labelPosition !== 'inside';

  return (
    <div
      data-slot="floating-input"
      data-variant={variant}
      className={cn(
        'group/field relative w-full [--fi-notch:var(--color-background)] [--fi-x:1rem]',
        'has-disabled:pointer-events-none has-disabled:opacity-50',

        !outlined && [
          'bg-muted shadow-[inset_0_-1px_0_var(--color-muted-foreground)] transition-colors hover:bg-muted/70',
          // Default is Material's flat-bottomed block; any explicit radius rounds every corner.
          rounded ? ['overflow-hidden', radius[rounded]] : 'rounded-t-sm',
          // The focus line: a 2px bar at scale-x 0 that scales to 1 while anything inside has focus.
          "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary after:content-['']",
          'after:scale-x-0 after:transition-[scale] after:duration-200 after:ease-out focus-within:after:scale-x-100',
          underline === 'center' ? 'after:origin-center' : 'after:origin-left rtl:after:origin-right',
          'motion-reduce:after:transition-none',
          'has-aria-invalid:shadow-[inset_0_-1px_0_var(--color-destructive)] has-aria-invalid:after:bg-destructive',
        ],

        outlined && [
          radius[rounded ?? 'md'],
          // An inset shadow is a border that never shifts the layout when it thickens.
          'shadow-[inset_0_0_0_1px_var(--color-input)] transition-shadow duration-200 motion-reduce:transition-none',
          'not-focus-within:hover:shadow-[inset_0_0_0_1px_var(--color-muted-foreground)]',
          'focus-within:shadow-[inset_0_0_0_2px_var(--color-primary)]',
          'has-aria-invalid:shadow-[inset_0_0_0_1px_var(--color-destructive)]',
          'has-aria-invalid:not-focus-within:hover:shadow-[inset_0_0_0_1px_var(--color-destructive)]',
          'has-aria-invalid:focus-within:shadow-[inset_0_0_0_2px_var(--color-destructive)]',
        ],
        className,
      )}
    >
      <input
        id={inputId}
        // `:placeholder-shown` is how CSS knows the field is empty, so there's always a placeholder.
        placeholder={placeholder ?? ' '}
        className={cn(
          'block h-14 w-full rounded-[inherit] bg-transparent px-(--fi-x) text-base text-foreground outline-none',
          // Inside: leave room above the text for the floated label. On the border: centre the text.
          onBorder ? 'py-4' : 'pt-6 pb-2',
          // A real placeholder stays hidden until the label has floated out of its way.
          'placeholder:text-transparent group-focus-within/field:placeholder:text-muted-foreground',
          inputClassName,
        )}
        {...props}
      />
      <label
        htmlFor={inputId}
        className={cn(
          // px-1 gives the notch a little breathing room; the start offset cancels it at rest.
          'pointer-events-none absolute start-[calc(var(--fi-x)-0.25rem)] top-4 max-w-[calc(100%-2*var(--fi-x))] truncate px-1',
          'text-base leading-6 text-muted-foreground',
          'transition-[translate,font-size,color,inset-inline-start,left,right] duration-200 ease-out motion-reduce:transition-none',
          'group-focus-within/field:text-xs group-focus-within/field:text-primary',
          'group-has-[input:not(:placeholder-shown)]/field:text-xs',
          'group-has-aria-invalid/field:text-destructive group-has-aria-invalid/field:group-focus-within/field:text-destructive',

          // Inside: a small lift into the space above the text.
          !onBorder && [
            'group-focus-within/field:-translate-y-2.5',
            'group-has-[input:not(:placeholder-shown)]/field:-translate-y-2.5',
          ],

          // On the border: lift until the label's centre sits on the top line, and cut a notch in it.
          onBorder && [
            'group-focus-within/field:-translate-y-7 group-focus-within/field:bg-(--fi-notch)',
            'group-has-[input:not(:placeholder-shown)]/field:-translate-y-7 group-has-[input:not(:placeholder-shown)]/field:bg-(--fi-notch)',
          ],

          // To the end: slide the start edge to the far side, then pull back by the label's own width.
          labelPosition === 'border-end' &&
            onBorder && [
              'group-focus-within/field:start-[calc(100%-var(--fi-x)+0.25rem)] group-focus-within/field:-translate-x-full',
              'group-has-[input:not(:placeholder-shown)]/field:start-[calc(100%-var(--fi-x)+0.25rem)] group-has-[input:not(:placeholder-shown)]/field:-translate-x-full',
              'rtl:group-focus-within/field:translate-x-full rtl:group-has-[input:not(:placeholder-shown)]/field:translate-x-full',
            ],
        )}
      >
        {label}
      </label>
    </div>
  );
}

export { FloatingInput };
