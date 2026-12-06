import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AvatarStack } from '@/registry/ui/avatar-stack';
import { initials, users } from './_avatar-stack-data';

export default function AvatarStackDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <AvatarStack>
        {users.slice(0, 4).map((user) => (
          <Avatar key={user.id}>
            <AvatarImage src={user.src} alt={user.name} />
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarStack>
      <AvatarStack size="lg" clip={3}>
        {users.map((user) => (
          <Avatar key={user.id}>
            <AvatarImage src={user.src} alt={user.name} />
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarStack>
    </div>
  );
}
