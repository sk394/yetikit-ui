import { SnapCarousel, SnapCarouselItem } from '@/registry/ui/snap-carousel';

const products = ['Everest', 'Lhotse', 'Makalu', 'Cho Oyu', 'Manaslu', 'Annapurna', 'Dhaulagiri', 'Kangchenjunga'];

export default function SnapCarouselMultipleDemo() {
  return (
    <SnapCarousel
      aria-label="Peaks"
      indicators="outside"
      className="w-full max-w-3xl"
      // One slide on phones, two on tablets, three on desktop.
      viewportClassName="[--slides:1] sm:[--slides:2] lg:[--slides:3] [--gap:0.75rem]"
    >
      {products.map((name, index) => (
        <SnapCarouselItem key={name} aria-label={`${index + 1} of ${products.length}`}>
          <div className="flex h-40 flex-col justify-between rounded-xl border bg-card p-4 text-card-foreground">
            <span className="text-xs text-muted-foreground tabular-nums">#{String(index + 1).padStart(2, '0')}</span>
            <span className="text-lg font-semibold">{name}</span>
          </div>
        </SnapCarouselItem>
      ))}
    </SnapCarousel>
  );
}
