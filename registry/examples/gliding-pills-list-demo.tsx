'use client';

import * as React from 'react';
import { Bell, CreditCard, KeyRound, Palette, Shield, User } from 'lucide-react';
import { GlidingPills, GlidingPillsItem } from '@/registry/ui/gliding-pills';

const sections = [
  { label: 'Profile', icon: User },
  { label: 'Appearance', icon: Palette },
  { label: 'Notifications', icon: Bell },
  { label: 'Security', icon: Shield },
  { label: 'API keys', icon: KeyRound },
  { label: 'Billing', icon: CreditCard },
];

const chats = ['Refactor the auth flow', 'Trip ideas for Kyoto', 'SQL for weekly cohorts', 'Draft a launch email'];

export default function GlidingPillsListDemo() {
  const [section, setSection] = React.useState('Appearance');

  return (
    <div className="grid w-full max-w-xl gap-8 sm:grid-cols-2">
      {/* The pill anchors all four edges, so it glides vertically just the same. */}
      <GlidingPills render={<nav aria-label="Settings" />} className="flex-col">
        {sections.map(({ label, icon: Icon }) => (
          <GlidingPillsItem
            key={label}
            active={label === section}
            aria-current={label === section ? 'page' : undefined}
            onClick={() => setSection(label)}
            className="w-full justify-start"
          >
            <Icon />
            {label}
          </GlidingPillsItem>
        ))}
      </GlidingPills>

      <div className="flex flex-col gap-2">
        <span className="px-3 text-xs font-medium text-muted-foreground">Recent chats</span>
        {/* A real list: the items can be nested anywhere inside the root. */}
        <GlidingPills render={<ul />} className="flex-col [--pill-duration:250ms] [--pill-radius:var(--radius-lg)]">
          {chats.map((chat) => (
            <li key={chat}>
              <GlidingPillsItem render={<a href="#" />} className="w-full justify-start py-2 font-normal">
                {chat}
              </GlidingPillsItem>
            </li>
          ))}
        </GlidingPills>
      </div>
    </div>
  );
}
