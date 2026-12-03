import { ShoppableVideo, type ShoppableProduct } from '@/registry/ui/shoppable-video';

// CC0 clip from MDN's media examples: a moss rose opening over five seconds.
const VIDEO = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

const products: ShoppableProduct[] = [
  // Pinned to the bud while it's still closed.
  { id: 'seeds', name: 'Moss Rose Seeds', price: '$4', href: '#moss-rose-seeds', start: 0, end: 2, position: { x: 47, y: 46 } },
  // From two seconds in to five: pinned to the open bloom.
  { id: 'print', name: 'Red Bloom Print', price: '$28', href: '#red-bloom-print', start: 2, end: 5, position: { x: 47, y: 34 } },
  // Down by the leaves for the middle of the clip.
  { id: 'soil', name: 'Succulent Mix', price: '$12', href: '#succulent-mix', start: 1, end: 4, position: { x: 22, y: 72 } },
  // No position: stacked in the corner for the whole clip.
  { id: 'kit', name: 'Windowsill Garden Kit', price: '$39', href: '#garden-kit', start: 0, end: 5.1 },
];

export default function ShoppableVideoDemo() {
  return (
    <ShoppableVideo
      src={VIDEO}
      products={products}
      autoPlay
      muted
      loop
      preload="auto"
      containerClassName="max-w-2xl"
    />
  );
}
