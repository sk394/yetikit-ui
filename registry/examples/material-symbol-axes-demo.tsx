'use client';

import * as React from 'react';
import { MaterialSymbol, MaterialSymbolsFont } from '@/registry/ui/material-symbol';

const axes = [
  { key: 'fill', label: 'FILL', min: 0, max: 1, step: 0.01 },
  { key: 'weight', label: 'wght', min: 100, max: 700, step: 1 },
  { key: 'grade', label: 'GRAD', min: -50, max: 200, step: 1 },
  { key: 'opticalSize', label: 'opsz', min: 20, max: 48, step: 1 },
] as const;

type Axes = Record<(typeof axes)[number]['key'], number>;

export default function MaterialSymbolAxesDemo() {
  const [values, setValues] = React.useState<Axes>({ fill: 0, weight: 400, grade: 0, opticalSize: 48 });

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6 sm:flex-row">
      <MaterialSymbolsFont icons={['favorite', 'bookmark', 'star']} />
      <div className="flex gap-2 text-primary">
        {/* Fill is a fraction here, so drive the variable directly instead of the boolean prop. */}
        {['favorite', 'star'].map((name) => (
          <MaterialSymbol
            key={name}
            name={name}
            className="text-8xl"
            weight={values.weight}
            grade={values.grade}
            opticalSize={values.opticalSize}
            style={{ '--ms-fill': values.fill } as React.CSSProperties}
          />
        ))}
      </div>
      <div className="grid w-full flex-1 gap-3">
        {axes.map((axis) => (
          <label key={axis.key} className="grid grid-cols-[3rem_1fr_3rem] items-center gap-3 text-xs">
            <code className="font-medium">{axis.label}</code>
            <input
              type="range"
              min={axis.min}
              max={axis.max}
              step={axis.step}
              value={values[axis.key]}
              onChange={(event) => setValues((v) => ({ ...v, [axis.key]: Number(event.target.value) }))}
              className="accent-primary"
            />
            <span className="text-end text-muted-foreground tabular-nums">{values[axis.key]}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
