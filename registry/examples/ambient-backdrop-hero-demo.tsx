import { AmbientBackdrop } from '@/registry/ui/ambient-backdrop';

// No state, no 'use client': the button speeds the blobs up through CSS alone.
export default function AmbientBackdropHeroDemo() {
  return (
    <AmbientBackdrop
      colors={[
        { color: '#22d3ee80', x: 20, y: 30, size: 40 },
        { color: '#818cf880', x: 80, y: 20 },
        { color: '#f0abfc66', x: 60, y: 90, size: 30 },
      ]}
      duration={14}
      boostDuration={3}
      blur={48}
      className="flex w-full max-w-lg flex-col items-center gap-4 overflow-hidden rounded-3xl border bg-background px-6 py-14 text-center [--ab-rotate:-30deg] [--ab-scale:1.35]"
    >
      <h3 className="text-2xl font-semibold tracking-tight">Meet your new assistant</h3>
      <p className="max-w-sm text-sm text-muted-foreground">
        Same component, different job: a slow, quiet hero. Press and hold the button.
      </p>
      <button
        type="button"
        data-ambient-boost
        className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background active:scale-95 transition-transform"
      >
        Get started
      </button>
    </AmbientBackdrop>
  );
}
