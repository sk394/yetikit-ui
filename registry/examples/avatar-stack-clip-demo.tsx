import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AvatarStack, AvatarStackItem } from '@/registry/ui/avatar-stack';
import { initials, manyUsers } from './_avatar-stack-data';

export default function AvatarStackClipDemo() {
  return (
    <div className="flex flex-col items-center gap-10 pt-10">
      {/* All 100 people are passed; only the first 10 render, the rest become +90. */}
      <AvatarStack variant="expand" lift clip={10} countTooltip={(hidden) => `and ${hidden} more`}>
        {manyUsers.map((user) => (
          <AvatarStackItem key={user.id} tooltip={user.name}>
            <Avatar>
              <AvatarImage src={user.src} alt={user.name} />
              <AvatarFallback>{initials(user.name)}</AvatarFallback>
            </Avatar>
          </AvatarStackItem>
        ))}
      </AvatarStack>
      {/* Only 5 loaded from the server, but there are 100 in total. */}
      <AvatarStack size="sm" total={100}>
        {manyUsers.slice(0, 5).map((user) => (
          <Avatar key={user.id}>
            <AvatarImage src={user.src} alt={user.name} />
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarStack>
    </div>
  );
}
