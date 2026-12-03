'use client';

import * as React from 'react';
import { MaterialSymbol, MaterialSymbolToggle, MaterialSymbolsFont } from '@/registry/ui/material-symbol';

const nav = [
  { icon: 'home', label: 'Home' },
  { icon: 'search', label: 'Search' },
  { icon: 'notifications', label: 'Alerts' },
  { icon: 'person', label: 'Profile' },
];

export default function MaterialSymbolDemo() {
  const [current, setCurrent] = React.useState('Home');

  return (
    <div className="flex flex-col items-center gap-10">
      {/* Loads only these glyphs from Google Fonts. */}
      <MaterialSymbolsFont icons={['favorite', 'bookmark', 'thumb_up', 'star', 'notifications', 'home', 'search', 'person']} />

      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-1">
          <MaterialSymbolToggle icon="favorite" label="Like" defaultPressed className="aria-pressed:text-rose-500" />
          <MaterialSymbolToggle icon="bookmark" label="Save" />
          <MaterialSymbolToggle icon="thumb_up" label="Helpful" className="aria-pressed:text-sky-500" />
          <MaterialSymbolToggle icon="star" label="Favourite" className="aria-pressed:text-amber-500" />
          <MaterialSymbolToggle icon="notifications" label="Notify me" />
        </div>
        <p className="text-xs text-muted-foreground">One glyph each. Tap to animate the FILL axis.</p>
      </div>

      {/* aria-current="page" fills the current tab without any props on the icon. */}
      <nav aria-label="Demo navigation" className="flex gap-1 rounded-2xl border bg-card p-1.5">
        {nav.map((item) => (
          <button
            key={item.label}
            type="button"
            aria-current={current === item.label ? 'page' : undefined}
            onClick={() => setCurrent(item.label)}
            className="flex w-18 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground"
          >
            <MaterialSymbol name={item.icon} />
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
