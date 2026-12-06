'use client';

import { AnimatedIcon, AnimatedIconButton } from '@/registry/ui/animated-icon';

const VARIANTS = ['ghost', 'outline', 'secondary', 'solid', 'destructive'] as const;
const SIZES = ['sm', 'md', 'lg'] as const;

export default function AnimatedIconStylesDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {VARIANTS.map((variant) => (
          <AnimatedIconButton key={variant} icon="settings" variant={variant} label={`Settings (${variant})`} />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {SIZES.map((size) => (
          <AnimatedIconButton key={size} icon="arrowRight" variant="outline" size={size} iconPosition="end" shape="circle">
            Continue
          </AnimatedIconButton>
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-center gap-6 text-xs text-muted-foreground">
        <figure className="flex flex-col items-center gap-2">
          <AnimatedIcon icon="github" size={40} strokeWidth={1} />
          <figcaption>stroke 1</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-2">
          <AnimatedIcon icon="github" size={40} strokeWidth={3} />
          <figcaption>stroke 3</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-2">
          <AnimatedIcon icon="github" size={40} className="text-emerald-500" />
          <figcaption>text-emerald-500</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-2">
          <AnimatedIcon icon="activity" size={40} speed={0.4} className="text-violet-500" />
          <figcaption>speed 0.4</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-2">
          <AnimatedIcon icon="heart" size={40} active trigger="click-toggle" color="#e11d48" fillColor="#fda4af" />
          <figcaption>fillColor</figcaption>
        </figure>
      </div>
    </div>
  );
}
