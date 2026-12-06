'use client';

import * as React from 'react';
import { ArrowDownToLine, ArrowUpToLine, X } from 'lucide-react';
import { Stagger } from '@/registry/ui/stagger';

const ideas = [
  'Wax the skis',
  'Pack the thermos',
  'Check the avalanche report',
  'Charge the headlamp',
  'Find the good mittens',
  'Feed the yeti',
  'Print the trail map',
  'Text the group chat',
];

let nextId = 4;

export default function StaggerLiveDemo() {
  const [tasks, setTasks] = React.useState(() => ideas.slice(0, 4).map((text, id) => ({ id, text })));

  const make = () => {
    const id = nextId++;
    return { id, text: ideas[id % ideas.length] };
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTasks((list) => [make(), ...list])}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-accent"
        >
          <ArrowUpToLine className="size-4" />
          Add to top
        </button>
        <button
          type="button"
          onClick={() => setTasks((list) => [...list, make()])}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-accent"
        >
          <ArrowDownToLine className="size-4" />
          Add to bottom
        </button>
      </div>

      {/*
        No index is passed anywhere. A new item asks CSS for its position when it mounts:
        at the top it's sibling 1 (no wait), at the bottom it waits its turn (capped by maxDelay).
        Items already on screen don't replay: an animation only runs when the element is created.
      */}
      <Stagger as="ul" maxDelay={600} className="flex flex-col gap-2">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2 text-sm">
            <input type="checkbox" aria-label={task.text} className="accent-primary" />
            <span className="flex-1">{task.text}</span>
            <button
              type="button"
              aria-label={`Remove ${task.text}`}
              onClick={() => setTasks((list) => list.filter((item) => item.id !== task.id))}
              className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </li>
        ))}
      </Stagger>
    </div>
  );
}
