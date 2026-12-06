import { Menu, Search, Star } from 'lucide-react';
import {
  CollapsingHeader,
  CollapsingHeaderDescription,
  CollapsingHeaderTitle,
} from '@/registry/ui/collapsing-header';

const senders = [
  'Avery Chen', 'Mountain Weather', 'Priya Natarajan', 'Design Weekly', 'Jonas Berg', 'Trail Club',
  'Sam Okafor', 'Billing', 'Lena Fischer', 'Release Notes', 'Diego Morales', 'Calendar',
  'Mei Tanaka', 'Security', 'Noor Haddad', 'Newsletter',
];
const subjects = [
  'Re: Yeti sighting near base camp',
  'Snowfall alert for this weekend',
  'Slides for Thursday',
  'Five scroll-driven animation tricks',
  'Lunch?',
  'Route update: north ridge closed',
];

// No 'use client': there is no state and no listener. This demo renders on the server and still animates.
export default function CollapsingHeaderDemo() {
  return (
    <div
      // The scroller. Naming its timeline lets the header follow it explicitly; `scroll()` would find it too.
      className="h-[28rem] w-full max-w-md overflow-y-auto rounded-xl border bg-background [scroll-timeline-name:--page]"
    >
      <CollapsingHeader timeline="--page">
        <div className="flex items-end gap-3">
          <button type="button" aria-label="Menu" className="-ml-2 rounded-full p-2 hover:bg-accent">
            <Menu className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <CollapsingHeaderTitle>Inbox</CollapsingHeaderTitle>
            <CollapsingHeaderDescription>16 unread · synced just now</CollapsingHeaderDescription>
          </div>
          <button type="button" aria-label="Search mail" className="rounded-full p-2 hover:bg-accent">
            <Search className="size-5" />
          </button>
          <span className="mb-1 grid size-8 shrink-0 place-items-center rounded-full bg-sky-500 text-xs font-semibold text-white">
            YK
          </span>
        </div>
      </CollapsingHeader>

      <ul className="divide-y">
        {senders.map((sender, index) => (
          <li key={sender} className="flex items-start gap-3 px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium">
              {sender
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className={index < 4 ? 'truncate font-semibold' : 'truncate'}>{sender}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{9 + (index % 3)}:{(index * 7) % 60 < 10 ? '0' : ''}{(index * 7) % 60}</span>
              </div>
              <p className="truncate text-sm text-muted-foreground">{subjects[index % subjects.length]}</p>
            </div>
            <Star className="mt-1 size-4 shrink-0 text-muted-foreground" />
          </li>
        ))}
      </ul>
    </div>
  );
}
