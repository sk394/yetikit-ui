'use client';

import * as React from 'react';
import { AnimatedIcon, type AnimatedIconHandle, type AnimatedIconName, type AnimatedIconTrigger } from '@/registry/ui/animated-icon';

const TRIGGERS: { trigger: AnimatedIconTrigger; icon: AnimatedIconName; hint: string }[] = [
  { trigger: 'hover', icon: 'trash', hint: 'forward on hover, back on leave' },
  { trigger: 'hover-replay', icon: 'arrowRight', hint: 'once per hover' },
  { trigger: 'hover-loop', icon: 'github', hint: 'loops while hovered' },
  { trigger: 'click-replay', icon: 'download', hint: 'replays per click' },
  { trigger: 'click-toggle', icon: 'menu', hint: 'two states' },
  { trigger: 'loop', icon: 'loading', hint: 'always playing' },
  { trigger: 'mount', icon: 'checkCircle', hint: 'once on mount' },
  { trigger: 'in-view', icon: 'star', hint: 'each time it scrolls in' },
];

export default function AnimatedIconTriggersDemo() {
  const bell = React.useRef<AnimatedIconHandle>(null);

  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-2 sm:grid-cols-3">
      {TRIGGERS.map(({ trigger, icon, hint }) => (
        <div key={trigger} className="flex items-center gap-3 rounded-xl border bg-card p-3">
          <AnimatedIcon icon={icon} trigger={trigger} size={32} className="cursor-pointer" />
          <div className="min-w-0">
            <code className="text-xs font-medium">{trigger}</code>
            <p className="truncate text-[11px] text-muted-foreground">{hint}</p>
          </div>
        </div>
      ))}
      <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
        <AnimatedIcon ref={bell} icon="notification4" trigger="manual" size={32} />
        <div className="min-w-0">
          <code className="text-xs font-medium">manual</code>
          <button type="button" onClick={() => bell.current?.play()} className="block text-[11px] text-primary underline underline-offset-2">
            ref.current.play()
          </button>
        </div>
      </div>
    </div>
  );
}
