'use client';

import * as React from 'react';
import { AnimatedIcon, AnimatedIconHost, useAnimatedIconHost, type AnimatedIconName } from '@/registry/ui/animated-icon';

const LINKS: { icon: AnimatedIconName; label: string }[] = [
  { icon: 'home', label: 'Home' },
  { icon: 'mail', label: 'Inbox' },
  { icon: 'calendar', label: 'Calendar' },
  { icon: 'settings', label: 'Settings' },
];

function NavLink({ icon, label, current, onSelect }: { icon: AnimatedIconName; label: string; current: boolean; onSelect: () => void }) {
  // Hovering anywhere on the link plays its icon, not just the 20px glyph.
  const host = useAnimatedIconHost<HTMLAnchorElement>({
    onClick: (event) => {
      event.preventDefault();
      onSelect();
    },
  });
  return (
    <AnimatedIconHost host={host}>
      <a
        href={`#${label.toLowerCase()}`}
        aria-current={current ? 'page' : undefined}
        {...host.props}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground"
      >
        <AnimatedIcon icon={icon} size={20} trigger="hover" />
        {label}
      </a>
    </AnimatedIconHost>
  );
}

export default function AnimatedIconHostDemo() {
  const [current, setCurrent] = React.useState('Home');
  return (
    <nav aria-label="Demo" className="flex w-56 flex-col gap-0.5 rounded-xl border bg-card p-2">
      {LINKS.map((link) => (
        <NavLink key={link.label} {...link} current={current === link.label} onSelect={() => setCurrent(link.label)} />
      ))}
    </nav>
  );
}
