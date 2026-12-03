'use client';

import * as React from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { AvatarStack, AvatarStackItem } from '@/registry/ui/avatar-stack';
import { initials, users, type DemoUser } from './_avatar-stack-data';

function ContactCard({ user, onRemove }: { user: DemoUser; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-2 ps-1">
      <div className="flex flex-col">
        <span className="font-medium leading-tight">{user.name}</span>
        <span className="text-xs text-muted-foreground">@{user.id}</span>
      </div>
      <Button variant="ghost" size="icon-sm" aria-label={`Remove ${user.name}`} onClick={onRemove}>
        <Trash2 className="text-destructive" />
      </Button>
    </div>
  );
}

export default function AvatarStackTooltipDemo() {
  const [contacts, setContacts] = React.useState(users);
  const remove = (id: string) => setContacts((list) => list.filter((user) => user.id !== id));

  return (
    <div className="flex flex-col items-center gap-6 pt-16">
      <AvatarStack variant="expand" size="lg" lift animate>
        {contacts.map((user) => (
          <AvatarStackItem key={user.id} tooltip={<ContactCard user={user} onRemove={() => remove(user.id)} />}>
            <Avatar>
              <AvatarImage src={user.src} alt={user.name} />
              <AvatarFallback>{initials(user.name)}</AvatarFallback>
            </Avatar>
          </AvatarStackItem>
        ))}
      </AvatarStack>
      <Button variant="outline" size="sm" disabled={contacts.length === users.length} onClick={() => setContacts(users)}>
        <RotateCcw /> Reset contacts
      </Button>
    </div>
  );
}
