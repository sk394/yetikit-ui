import { SnapCarousel, SnapCarouselItem } from '@/registry/ui/snap-carousel';

const cards = [
  { title: 'Kathmandu', tone: 'from-sky-500 to-indigo-600' },
  { title: 'Pokhara', tone: 'from-emerald-500 to-teal-600' },
  { title: 'Lumbini', tone: 'from-amber-500 to-orange-600' },
  { title: 'Chitwan', tone: 'from-rose-500 to-pink-600' },
  { title: 'Mustang', tone: 'from-violet-500 to-purple-600' },
  { title: 'Ilam', tone: 'from-lime-500 to-green-600' },
];

export default function SnapCarouselFocusDemo() {
  return (
    <SnapCarousel
      aria-label="Destinations"
      centerFocus
      indicators="outside"
      className="w-full max-w-2xl"
      // Fractional slides so the neighbours peek in on both sides.
      viewportClassName="[--slides:1.4] sm:[--slides:2.2] [--gap:0.5rem]"
    >
      {cards.map((card, index) => (
        <SnapCarouselItem key={card.title} aria-label={`${index + 1} of ${cards.length}`}>
          <div
            className={`flex aspect-[4/5] items-end rounded-2xl bg-linear-to-br p-5 text-xl font-semibold text-white ${card.tone}`}
          >
            {card.title}
          </div>
        </SnapCarouselItem>
      ))}
    </SnapCarousel>
  );
}
