'use client';

import * as React from 'react';
import { AnimatedIconButton } from '@/registry/ui/animated-icon';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function AnimatedIconDemo() {
  const [unread, setUnread] = React.useState(3);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-1 rounded-2xl border bg-card p-2 shadow-xs">
        <AnimatedIconButton icon="heart" label="Like" defaultPressed activeColor="#f43f5e" />
        <AnimatedIconButton icon="bookmark" label="Save" toggle activeColor="#f59e0b" />
        <AnimatedIconButton icon="thumbUp" label="Helpful" toggle activeColor="#0ea5e9" />
        <AnimatedIconButton
          icon="copy"
          label="Copy link"
          successLabel="Link copied"
          onAction={() => navigator.clipboard?.writeText(window.location.href) ?? wait(300)}
        />
        <AnimatedIconButton icon="download" label="Download" onAction={() => wait(1400)} successLabel="Downloaded" />
        <AnimatedIconButton
          icon="notification2"
          label={`Notifications, ${unread} unread`}
          badge={unread || undefined}
          onClick={() => setUnread(0)}
        />
        <AnimatedIconButton icon="trash2" label="Delete" confirm onAction={() => wait(900)} successLabel="Deleted" />
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Hover, press and toggle. Copy, download and delete run async actions; delete asks first.
      </p>
    </div>
  );
}
