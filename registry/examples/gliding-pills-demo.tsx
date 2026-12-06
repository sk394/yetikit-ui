'use client';

import * as React from 'react';
import { GlidingPills, GlidingPillsItem } from '@/registry/ui/gliding-pills';

const links = ['Research', 'Products', 'Safety', 'Company', 'News'];

export default function GlidingPillsDemo() {
  const [current, setCurrent] = React.useState('Products');

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <header className="flex w-full items-center justify-between gap-4 rounded-xl border bg-background px-3 py-2 shadow-xs">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <span className="size-5 rounded-full bg-foreground" aria-hidden />
          Acme AI
        </span>
        {/* Items sit flush (no gap), so moving between them never leaves the pill without an anchor. */}
        <GlidingPills render={<nav aria-label="Main" />} className="overflow-x-auto max-sm:hidden">
          {links.map((link) => (
            <GlidingPillsItem
              key={link}
              render={<a href={`#${link.toLowerCase()}`} />}
              active={link === current}
              aria-current={link === current ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                setCurrent(link);
              }}
            >
              {link}
            </GlidingPillsItem>
          ))}
        </GlidingPills>
        <button className="rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background">Try it</button>
      </header>

      {/* Without an active item the pill appears on hover and fades out when you leave. */}
      <GlidingPills render={<nav aria-label="Footer" />} className="flex-wrap justify-center [--pill-radius:9999px]">
        {['Docs', 'API', 'Status', 'Careers', 'Privacy', 'Terms'].map((link) => (
          <GlidingPillsItem key={link} render={<a href={`#${link.toLowerCase()}`} />} className="text-xs">
            {link}
          </GlidingPillsItem>
        ))}
      </GlidingPills>
    </div>
  );
}
