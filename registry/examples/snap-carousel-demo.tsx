import { SnapCarousel, SnapCarouselItem } from '@/registry/ui/snap-carousel';

const slides = [
  { title: 'Scroll snap', body: 'The viewport is a flex row with mandatory x-axis snapping.', tone: 'from-sky-500 to-indigo-600' },
  { title: 'Scroll markers', body: 'Every slide generates its own dot, no extra markup.', tone: 'from-emerald-500 to-teal-600' },
  { title: 'Scroll buttons', body: 'Native prev and next buttons that disable at each end.', tone: 'from-amber-500 to-orange-600' },
  { title: 'Anchor positioning', body: 'Dots and buttons are pinned to the viewport with anchor().', tone: 'from-rose-500 to-pink-600' },
  { title: 'Zero JavaScript', body: 'Works in a server component. Nothing to hydrate.', tone: 'from-violet-500 to-purple-600' },
];

export default function SnapCarouselDemo() {
  return (
    <SnapCarousel aria-label="CSS carousel features" className="w-full max-w-xl">
      {slides.map((slide, index) => (
        <SnapCarouselItem key={slide.title} aria-label={`${index + 1} of ${slides.length}`}>
          <div
            className={`flex aspect-video flex-col justify-end rounded-xl bg-linear-to-br p-6 pb-14 text-white ${slide.tone}`}
          >
            <h3 className="text-xl font-semibold sm:text-2xl">{slide.title}</h3>
            <p className="mt-1 text-sm text-white/80 sm:text-base">{slide.body}</p>
          </div>
        </SnapCarouselItem>
      ))}
    </SnapCarousel>
  );
}
