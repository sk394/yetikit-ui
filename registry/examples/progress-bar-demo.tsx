'use client';

import * as React from 'react';
import { ProgressBar } from '@/registry/ui/progress-bar';

export default function ProgressBarDemo() {
  const [value, setValue] = React.useState(12);

  // Fake an upload: jump forward a random step every 600ms until done.
  React.useEffect(() => {
    if (value >= 100) return;
    const id = setTimeout(() => setValue((v) => Math.min(100, v + Math.round(5 + Math.random() * 15))), 600);
    return () => clearTimeout(id);
  }, [value]);

  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor="upload-progress" className="font-medium">
            {value < 100 ? 'Uploading report.pdf' : 'Upload complete'}
          </label>
          <span className="text-muted-foreground tabular-nums">{value}%</span>
        </div>
        <ProgressBar id="upload-progress" value={value} />
        <button
          type="button"
          onClick={() => setValue(0)}
          className="self-start text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Restart
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Indeterminate</span>
        <ProgressBar aria-label="Loading" />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Striped</span>
        <ProgressBar aria-label="Syncing" value={64} size="lg" striped />
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Sizes and colours</span>
        <ProgressBar aria-label="Small" value={30} size="sm" />
        <ProgressBar aria-label="Default" value={55} className="text-emerald-500" />
        <ProgressBar aria-label="Large" value={80} size="lg" className="text-destructive" />
      </div>
    </div>
  );
}
