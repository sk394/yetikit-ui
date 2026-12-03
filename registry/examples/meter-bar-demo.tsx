'use client';

import * as React from 'react';
import { MeterBar } from '@/registry/ui/meter-bar';

export default function MeterBarDemo() {
  const [used, setUsed] = React.useState(42);

  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor="disk-meter" className="font-medium">
            Storage
          </label>
          <span className="text-muted-foreground tabular-nums">{used} of 100 GB</span>
        </div>
        {/* Lower is better: under 60 is good, 60–85 is okay, above 85 is bad. */}
        <MeterBar id="disk-meter" value={used} low={60} high={85} optimum={0} size="lg" />
        <input
          type="range"
          min={0}
          max={100}
          value={used}
          onChange={(event) => setUsed(Number(event.target.value))}
          aria-label="Used storage"
          className="mt-2 accent-primary"
        />
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Battery (higher is better)</span>
        {[92, 45, 12].map((level) => (
          <div key={level} className="flex items-center gap-3">
            <MeterBar aria-label={`Battery ${level}%`} value={level} low={20} high={60} optimum={100} />
            <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">{level}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
