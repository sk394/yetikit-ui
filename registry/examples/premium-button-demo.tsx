'use client';

import * as React from 'react';
import { ArrowRight, Download, Plus, Sparkles, Trash2 } from 'lucide-react';
import { PremiumButton } from '@/registry/ui/premium-button';

const LAYERS = [
  { id: 'hl', label: 'Top highlight', off: { '--btn-hl': 'transparent' } },
  { id: 'lo', label: 'Bottom edge', off: { '--btn-lo': 'transparent' } },
  { id: 'contact', label: 'Contact shadow', off: { '--btn-contact': 'transparent' } },
  { id: 'glow', label: 'Glow', off: { '--btn-glow': 'transparent' } },
  { id: 'gradient', label: 'Gradient', off: { backgroundImage: 'none' } },
] as const;

const TONES = [
  { name: 'Emerald', tone: 'oklch(0.6 0.15 160)' },
  { name: 'Orange', tone: 'oklch(0.68 0.19 45)' },
  { name: 'Rose', tone: 'oklch(0.6 0.22 10)' },
  { name: 'Sky', tone: 'oklch(0.62 0.16 235)' },
];

export default function PremiumButtonDemo() {
  const [on, setOn] = React.useState<Record<string, boolean>>({ hl: true, lo: true, contact: true, glow: true, gradient: true });

  const layerStyle = Object.assign(
    {},
    ...LAYERS.filter((layer) => !on[layer.id]).map((layer) => layer.off),
  ) as React.CSSProperties;

  return (
    <div className="flex w-full max-w-2xl flex-col gap-10 py-6">
      {/* Same colour, same radius. The only difference is light. */}
      <section className="flex flex-col items-center gap-6">
        <div className="flex flex-wrap items-end justify-center gap-10">
          <figure className="flex flex-col items-center gap-3">
            <button
              type="button"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[oklch(0.55_0.22_268)] px-5 text-base font-medium text-white shadow-sm"
            >
              Get started <ArrowRight className="size-4.5" />
            </button>
            <figcaption className="text-xs text-muted-foreground">One shadow</figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-3">
            <PremiumButton variant="brand" size="xl" style={layerStyle}>
              Get started <ArrowRight data-icon="inline-end" />
            </PremiumButton>
            <figcaption className="text-xs text-muted-foreground">Lit from above</figcaption>
          </figure>
        </div>

        <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Lighting layers">
          {LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              aria-pressed={on[layer.id]}
              onClick={() => setOn((current) => ({ ...current, [layer.id]: !current[layer.id] }))}
              className="rounded-full border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent aria-pressed:border-foreground/20 aria-pressed:bg-accent aria-pressed:text-foreground"
            >
              {layer.label}
            </button>
          ))}
        </div>
        <p className="text-center text-xs text-muted-foreground">Turn the layers off one at a time. Press and hold to see the light flip.</p>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Variants</h3>
        <div className="flex flex-wrap items-center gap-3">
          <PremiumButton>Default</PremiumButton>
          <PremiumButton variant="brand">
            <Sparkles data-icon="inline-start" /> Brand
          </PremiumButton>
          <PremiumButton variant="destructive">
            <Trash2 data-icon="inline-start" /> Delete
          </PremiumButton>
          <PremiumButton variant="outline">Outline</PremiumButton>
          <PremiumButton variant="secondary">Secondary</PremiumButton>
          <PremiumButton variant="ghost">Ghost</PremiumButton>
          <PremiumButton variant="link">Link</PremiumButton>
          <PremiumButton variant="brand" disabled>
            Disabled
          </PremiumButton>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Any colour, with tone</h3>
        <div className="flex flex-wrap items-center gap-3">
          {TONES.map(({ name, tone }) => (
            <PremiumButton key={name} tone={tone}>
              {name}
            </PremiumButton>
          ))}
          <PremiumButton tone="oklch(0.88 0.17 95)" toneForeground="oklch(0.3 0.06 80)">
            Amber, dark text
          </PremiumButton>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Sizes</h3>
        <div className="flex flex-wrap items-center gap-3">
          <PremiumButton variant="brand" size="xs">
            Extra small
          </PremiumButton>
          <PremiumButton variant="brand" size="sm">
            Small
          </PremiumButton>
          <PremiumButton variant="brand">Default</PremiumButton>
          <PremiumButton variant="brand" size="lg">
            <Download data-icon="inline-start" /> Large
          </PremiumButton>
          <PremiumButton variant="brand" size="xl">
            Extra large
          </PremiumButton>
          <PremiumButton variant="outline" size="icon" aria-label="Add">
            <Plus />
          </PremiumButton>
          <PremiumButton variant="brand" size="icon-lg" aria-label="Add">
            <Plus />
          </PremiumButton>
        </div>
      </section>

      {/* The glow and highlight read differently on a dark surface: test both. */}
      <section className="dark flex flex-col gap-3 rounded-2xl bg-neutral-950 p-6 text-neutral-50">
        <h3 className="text-sm font-medium">On a dark surface</h3>
        <div className="flex flex-wrap items-center gap-3">
          <PremiumButton>Default</PremiumButton>
          <PremiumButton variant="brand">Brand</PremiumButton>
          <PremiumButton variant="outline">Outline</PremiumButton>
          <PremiumButton variant="secondary">Secondary</PremiumButton>
          <PremiumButton tone="oklch(0.6 0.15 160)">Emerald</PremiumButton>
        </div>
      </section>
    </div>
  );
}
