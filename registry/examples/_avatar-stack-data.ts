export type DemoUser = { id: string; name: string; src?: string };

export const users: DemoUser[] = [
  { id: 'shadcn', name: 'shadcn', src: 'https://github.com/shadcn.png' },
  { id: 'maxleiter', name: 'Max Leiter', src: 'https://github.com/maxleiter.png' },
  { id: 'evilrabbit', name: 'Evil Rabbit', src: 'https://github.com/evilrabbit.png' },
  { id: 'leerob', name: 'Lee Robinson', src: 'https://github.com/leerob.png' },
  { id: 'rauchg', name: 'Guillermo Rauch', src: 'https://github.com/rauchg.png' },
  { id: 'delba', name: 'Delba de Oliveira', src: 'https://github.com/delbaoliveira.png' },
];

const first = ['Ava', 'Noah', 'Mia', 'Liam', 'Zoe', 'Ethan', 'Ivy', 'Leo', 'Nora', 'Kai'];
const last = ['Shrestha', 'Tamang', 'Gurung', 'Rai', 'Thapa', 'Lama', 'Karki', 'Magar', 'Joshi', 'Bista'];

/** 100 people, so the clip demo has something to clip. */
export const manyUsers: DemoUser[] = Array.from({ length: 100 }, (_, i) => ({
  id: `user-${i}`,
  name: `${first[i % 10]} ${last[Math.floor(i / 10)]}`,
  src: i < 70 ? `https://i.pravatar.cc/80?img=${i + 1}` : undefined,
}));

export const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
