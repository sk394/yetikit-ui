'use client';

import * as React from 'react';
import {
  Bell,
  CalendarDays,
  Cloud,
  Home,
  Inbox,
  MessageSquare,
  Mountain,
  RotateCcw,
  Settings,
  Snowflake,
  Users,
} from 'lucide-react';
import { Stagger } from '@/registry/ui/stagger';

// The same <Stagger> five ways. Only the children and the `effect` change.

function Panel({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-xs text-muted-foreground">{note}</p>
      </div>
      {children}
    </section>
  );
}

const notifications = [
  { icon: MessageSquare, text: 'Avery replied to your thread', time: '2m' },
  { icon: Users, text: 'Priya joined Trail Club', time: '14m' },
  { icon: CalendarDays, text: 'Summit planning moved to 3pm', time: '1h' },
  { icon: Snowflake, text: 'Snowfall alert for the weekend', time: '3h' },
];

const tags = ['React', 'CSS', 'sibling-index()', 'Animation', 'Tailwind', 'Base UI', 'Design', 'A11y', 'Server'];

const stats = [
  { label: 'Visitors', value: '12.4k' },
  { label: 'Signups', value: '842' },
  { label: 'Revenue', value: '$9.1k' },
  { label: 'Churn', value: '1.8%' },
];

const menu = [
  { icon: Home, label: 'Home' },
  { icon: Inbox, label: 'Inbox' },
  { icon: Bell, label: 'Activity' },
  { icon: Mountain, label: 'Expeditions' },
  { icon: Settings, label: 'Settings' },
];

const toasts = ['Draft saved', 'Photo uploaded', 'Route shared with 3 people'];

export default function StaggerDemo() {
  const [run, setRun] = React.useState(0);
  const headline = 'Hello, yeti.';

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setRun((value) => value + 1)}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium hover:bg-accent"
        >
          <RotateCcw className="size-3.5" />
          Replay
        </button>
      </div>

      {/* Changing the key remounts everything, which replays every entrance. */}
      <div key={run} className="grid gap-4 sm:grid-cols-2">
        <Panel title="Headline" note="Each letter is a child: blur, 40ms apart">
          <Stagger as="h2" effect="blur" delay={40} aria-label={headline} className="text-3xl font-bold tracking-tight *:inline-block">
            {[...headline].map((char, index) => (
              <span key={index} aria-hidden className="whitespace-pre">
                {char}
              </span>
            ))}
          </Stagger>
        </Panel>

        <Panel title="Notification feed" note="A <ul>: fade-up, 100ms apart">
          <Stagger as="ul" className="flex flex-col gap-2">
            {notifications.map(({ icon: Icon, text, time }) => (
              <li key={text} className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2 text-sm">
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                <span className="flex-1 truncate">{text}</span>
                <span className="text-xs text-muted-foreground">{time}</span>
              </li>
            ))}
          </Stagger>
        </Panel>

        <Panel title="Tag cloud" note="Chips pop in: scale, 50ms apart">
          <Stagger effect="scale" delay={50} className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span key={tag} className="rounded-full border bg-background px-3 py-1 text-xs font-medium">
                {tag}
              </span>
            ))}
          </Stagger>
        </Panel>

        <Panel title="Dashboard tiles" note="A grid works too: blur, 120ms apart">
          <Stagger effect="blur" delay={120} className="grid grid-cols-2 gap-2">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-lg border p-3">
                <div className="text-xs text-muted-foreground">{stat.label}</div>
                <div className="text-lg font-semibold tabular-nums">{stat.value}</div>
              </div>
            ))}
          </Stagger>
        </Panel>

        <Panel title="Sidebar menu" note="A <nav>: slide in from the left, 60ms apart">
          <Stagger as="nav" effect="slide" delay={60} aria-label="Demo menu" className="flex flex-col gap-0.5">
            {menu.map(({ icon: Icon, label }, index) => (
              <a
                key={label}
                href="#"
                onClick={(event) => event.preventDefault()}
                aria-current={index === 1 ? 'page' : undefined}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:font-medium"
              >
                <Icon className="size-4" />
                {label}
              </a>
            ))}
          </Stagger>
        </Panel>

        <Panel title="Toast stack" note="reverse: the bottom one lands first, via sibling-count()">
          <Stagger reverse delay={150} className="flex flex-col gap-2">
            {toasts.map((toast) => (
              <div key={toast} className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm shadow-sm">
                <Cloud className="size-4 text-sky-500" />
                {toast}
              </div>
            ))}
          </Stagger>
        </Panel>
      </div>
    </div>
  );
}
