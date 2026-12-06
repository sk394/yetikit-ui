'use client';

import { Bookmark, Mountain, Search, User } from 'lucide-react';
import { ExpandingCardsHero, type ExpandingCardsSlide } from '@/registry/templates/expanding-cards-hero';

const slides: ExpandingCardsSlide[] = [
  {
    image: '/images/destinations/khumbu.webp',
    eyebrow: 'Himalaya - Nepal',
    title: 'Khumbu\nValley',
    description:
      'The trail to Everest climbs through Sherpa villages, rhododendron forest and glacial moraine, with prayer flags snapping over every pass and the highest peaks on earth filling the skyline.',
  },
  {
    image: '/images/destinations/lysefjord.webp',
    eyebrow: 'Rogaland - Norway',
    title: 'Lyse\nFjord',
    description:
      'Granite walls drop six hundred metres straight into deep blue water. Hike out to the cliff edge at sunrise, then take the ferry through the fjord as the light turns gold.',
  },
  {
    image: '/images/destinations/yosemite.webp',
    eyebrow: 'Sierra Nevada - USA',
    title: 'Yosemite\nValley',
    description:
      'Giant sequoias, roaring waterfalls and sheer granite monoliths. Camp by the Merced River and watch the last light climb the face of El Capitan.',
  },
  {
    image: '/images/destinations/quiraing.webp',
    eyebrow: 'Isle of Skye - Scotland',
    title: 'The\nQuiraing',
    description:
      'A landslip of pinnacles, hidden plateaus and green cliffs above the sea. The loop walk is short, the weather is wild and the views change by the minute.',
  },
  {
    image: '/images/destinations/canyon.webp',
    eyebrow: 'Colorado Plateau - USA',
    title: 'Red Rock\nCanyon',
    description:
      'Layers of sandstone glow from rust to amber as the sun goes down. Scramble the slickrock by day and sleep under the clearest skies you have ever seen.',
  },
  {
    image: '/images/destinations/silver-falls.webp',
    eyebrow: 'Cascades - Oregon',
    title: 'Silver\nFalls',
    description:
      'Ten waterfalls on a single trail through moss-draped forest, several of which you can walk right behind. Best after the spring rains, when every cascade is in full voice.',
  },
];

const nav = ['Home', 'Holidays', 'Destinations', 'Flights', 'Offers', 'Contact'];

export default function ExpandingCardsHeroDemo() {
  return (
    <ExpandingCardsHero
      slides={slides}
      autoplay={5000}
      className="h-[640px] w-full md:h-auto"
      header={
        <div className="flex items-center justify-between px-[4cqw] pt-[2.4cqh] text-[clamp(10px,1cqw,14px)] font-medium tracking-wide text-white/85 uppercase">
          <span className="flex items-center gap-2 font-bold text-white">
            <Mountain className="size-4" aria-hidden />
            Yeti Trails
          </span>
          <nav className="hidden items-center gap-[2.4cqw] md:flex" aria-label="Main">
            {nav.map((item, i) => (
              <a
                key={item}
                href="#"
                className={i === 0 ? 'border-b-2 border-amber-400 pb-1 text-white' : 'pb-1 hover:text-white'}
              >
                {item}
              </a>
            ))}
            <Search className="size-4" aria-label="Search" />
            <User className="size-4" aria-label="Account" />
          </nav>
        </div>
      }
      renderAction={(slide) => (
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={`Save ${slide.title.replace('\n', ' ')}`}
            className="grid size-9 place-items-center rounded-full bg-amber-400 text-neutral-950"
          >
            <Bookmark className="size-4" aria-hidden />
          </button>
          <a
            href="#"
            className="rounded-full border border-white/60 px-5 py-2 text-xs font-semibold tracking-wide uppercase hover:bg-white/10"
          >
            Discover location
          </a>
        </div>
      )}
    />
  );
}
