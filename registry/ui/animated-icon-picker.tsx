'use client';

import * as React from 'react';
import catalog from 'react-useanimations/catalog.json';
import { cn } from '@/lib/utils';
import { AnimatedIcon, useAnimatedIconHost, AnimatedIconHost, type AnimatedIconName } from './animated-icon';

/*
 * A searchable grid of every useAnimations icon. Search matches names, titles and keywords from the
 * library's catalog (so "bell" finds the notification icons and "eye" finds visibility). Icons load as
 * their tiles are shown, a page at a time, and each one plays when its tile is hovered or focused.
 */

export type AnimatedIconInfo = {
  name: AnimatedIconName;
  title: string;
  category: string;
  keywords: string[];
  interaction: string;
};

const icons = catalog as AnimatedIconInfo[];
const categories = [...new Set(icons.map((icon) => icon.category))].sort();

function searchAnimatedIcons(query: string, category?: string): AnimatedIconInfo[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return icons.filter((icon) => {
    if (category && icon.category !== category) return false;
    const haystack = `${icon.name} ${icon.title} ${icon.keywords.join(' ')}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export type AnimatedIconPickerProps = Omit<React.ComponentProps<'div'>, 'onChange' | 'defaultValue'> & {
  value?: AnimatedIconName;
  defaultValue?: AnimatedIconName;
  onValueChange?: (name: AnimatedIconName, info: AnimatedIconInfo) => void;
  /** Icons shown per page before "Show more". */
  pageSize?: number;
  /** Show the category chips. */
  showCategories?: boolean;
};

function PickerTile({
  icon,
  selected,
  onSelect,
}: {
  icon: AnimatedIconInfo;
  selected: boolean;
  onSelect: () => void;
}) {
  const host = useAnimatedIconHost();
  return (
    <AnimatedIconHost host={host}>
      <button
        type="button"
        role="option"
        aria-selected={selected}
        title={icon.title}
        {...host.props}
        onClick={(event) => {
          host.props.onClick(event);
          onSelect();
        }}
        className={cn(
          'flex flex-col items-center gap-1.5 rounded-lg border border-transparent px-1 pt-3 pb-2 text-muted-foreground outline-none',
          'transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
          'aria-selected:border-primary/40 aria-selected:bg-primary/5 aria-selected:text-foreground',
        )}
      >
        {/* Hover plays every icon in the picker, whatever its own interaction is. */}
        <AnimatedIcon icon={icon.name} size={28} trigger={icon.interaction === 'loop' ? 'loop' : 'hover-replay'} />
        <span className="w-full truncate text-center text-[10px] leading-tight">{icon.name}</span>
      </button>
    </AnimatedIconHost>
  );
}

function AnimatedIconPicker({
  value,
  defaultValue,
  onValueChange,
  pageSize = 48,
  showCategories = true,
  className,
  ...props
}: AnimatedIconPickerProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const selected = value ?? uncontrolled;
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState<string | undefined>();
  const [limit, setLimit] = React.useState(pageSize);

  const results = React.useMemo(() => searchAnimatedIcons(query, category), [query, category]);
  const shown = results.slice(0, limit);
  const listId = React.useId();

  return (
    <div data-slot="animated-icon-picker" className={cn('flex flex-col gap-3', className)} {...props}>
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setLimit(pageSize);
        }}
        placeholder={`Search ${icons.length} icons: bell, eye, cart…`}
        aria-controls={listId}
        className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />

      {showCategories && (
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
          {[undefined, ...categories].map((name) => (
            <button
              key={name ?? 'all'}
              type="button"
              aria-pressed={category === name}
              onClick={() => {
                setCategory(name);
                setLimit(pageSize);
              }}
              className="shrink-0 rounded-full border px-2.5 py-1 text-xs whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {name ?? 'All'}
            </button>
          ))}
        </div>
      )}

      <div
        id={listId}
        role="listbox"
        aria-label="Icons"
        className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1"
      >
        {shown.map((icon) => (
          <PickerTile
            key={icon.name}
            icon={icon}
            selected={icon.name === selected}
            onSelect={() => {
              if (value === undefined) setUncontrolled(icon.name);
              onValueChange?.(icon.name, icon);
            }}
          />
        ))}
      </div>

      {results.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">No icons match “{query}”.</p>
      )}
      {results.length > shown.length && (
        <button
          type="button"
          onClick={() => setLimit((n) => n + pageSize)}
          className="mx-auto rounded-lg border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          Show more ({results.length - shown.length})
        </button>
      )}
    </div>
  );
}

export { AnimatedIconPicker, searchAnimatedIcons, icons as animatedIconCatalog };
