import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AvatarStack, AvatarStackItem } from '@/registry/ui/avatar-stack';
import { initials, users } from './_avatar-stack-data';

export default function AvatarStackExpandDemo() {
  return (
    <div className="flex flex-col items-center gap-10 pt-8">
      <AvatarStack variant="expand">
        {users.slice(0, 4).map((user) => (
          <Avatar key={user.id}>
            <AvatarImage src={user.src} alt={user.name} />
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarStack>
      <AvatarStack variant="expand" size="lg" clip={4} lift>
        {users.map((user) => (
          <AvatarStackItem key={user.id} tooltip={user.name}>
            <Avatar>
              <AvatarImage src={user.src} alt={user.name} />
              <AvatarFallback>{initials(user.name)}</AvatarFallback>
            </Avatar>
          </AvatarStackItem>
        ))}
      </AvatarStack>
    </div>
  );
}
