'use client';

import * as React from 'react';
import { RotateCcw } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { AvatarStack, AvatarStackItem } from '@/registry/ui/avatar-stack';
import { initials, users } from './_avatar-stack-data';

export default function AvatarStackAnimateDemo() {
  const [run, setRun] = React.useState(0);

  return (
    <div key={run} className="flex flex-col items-center gap-10 pt-8">
      <AvatarStack animate lift>
        {users.slice(0, 4).map((user) => (
          <AvatarStackItem key={user.id} tooltip={user.name}>
            <Avatar>
              <AvatarImage src={user.src} alt={user.name} />
              <AvatarFallback>{initials(user.name)}</AvatarFallback>
            </Avatar>
          </AvatarStackItem>
        ))}
      </AvatarStack>
      <AvatarStack variant="expand" size="lg" clip={4} animate>
        {users.map((user) => (
          <Avatar key={user.id}>
            <AvatarImage src={user.src} alt={user.name} />
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarStack>
      <Button variant="outline" size="sm" onClick={() => setRun((n) => n + 1)}>
        <RotateCcw /> Replay
      </Button>
    </div>
  );
}
