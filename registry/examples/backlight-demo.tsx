'use client';

import * as React from 'react';
import { Backlight } from '@/registry/ui/backlight';

const SUBJECTS = [
  { id: 'video', label: 'Video' },
  { id: 'image', label: 'Image' },
  { id: 'background', label: 'Background' },
  { id: 'element', label: 'Any element' },
] as const;

type Subject = (typeof SUBJECTS)[number]['id'];

const COVERS = ['/images/cover-sunset.jpg', '/images/cover-ocean.jpg', '/images/cover-orchid.jpg'];

const CONTROLS = [
  { key: 'blur', label: 'Blur', min: 0, max: 80, step: 1, unit: 'px' },
  { key: 'saturate', label: 'Saturate', min: 0, max: 10, step: 0.5, unit: '×' },
  { key: 'spread', label: 'Spread', min: 0, max: 40, step: 1, unit: 'px' },
  { key: 'hueRotate', label: 'Hue rotate', min: 0, max: 360, step: 5, unit: '°' },
  { key: 'opacity', label: 'Opacity', min: 0, max: 1, step: 0.05, unit: '' },
] as const;

type Settings = Record<(typeof CONTROLS)[number]['key'], number>;

export default function BacklightDemo() {
  const [subject, setSubject] = React.useState<Subject>('video');
  const [cover, setCover] = React.useState(0);
  const [settings, setSettings] = React.useState<Settings>({ blur: 40, saturate: 3, spread: 8, hueRotate: 0, opacity: 1 });

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5 py-4">
      <div role="radiogroup" aria-label="What to light" className="inline-flex self-center rounded-full border p-0.5">
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={subject === s.id}
            onClick={() => setSubject(s.id)}
            className="rounded-full px-3 py-1 text-sm font-medium aria-checked:bg-primary aria-checked:text-primary-foreground"
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* A dark stage like a theatre-mode player. The glow needs room, so the padding is generous. */}
      <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-2xl bg-neutral-950 px-6 py-14 sm:px-16">
        {subject === 'video' && (
          <Backlight {...settings} className="w-full max-w-md">
            <video
              src="/videos/backlight-sample.webm"
              autoPlay
              muted
              loop
              playsInline
              aria-label="Sample video of drifting colours"
              className="block aspect-video w-full rounded-xl"
            />
          </Backlight>
        )}

        {subject === 'image' && (
          <div className="flex flex-col items-center gap-6">
            <Backlight {...settings}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={COVERS[cover]} alt="Album cover" width={208} height={208} className="block size-52 rounded-lg" />
            </Backlight>
            <CoverPicker cover={cover} setCover={setCover} />
          </div>
        )}

        {subject === 'background' && (
          <div className="flex flex-col items-center gap-6">
            {/* The image technique: one background-image, shared with a blurred ::before. */}
            <Backlight
              src={COVERS[cover]}
              {...settings}
              className="flex aspect-[4/3] w-72 items-end overflow-visible rounded-2xl p-4"
            >
              <span aria-hidden className="absolute inset-0 rounded-[inherit] bg-(image:--backlight-image) bg-cover bg-center" />
              <span className="relative rounded-md bg-black/40 px-2.5 py-1 text-sm font-medium text-white backdrop-blur">
                Now playing
              </span>
            </Backlight>
            <CoverPicker cover={cover} setCover={setCover} />
          </div>
        )}

        {subject === 'element' && (
          // Plain DOM: no image anywhere. The filter lights whatever is painted.
          <Backlight {...settings}>
            <div className="flex h-40 w-72 items-end gap-2 rounded-xl bg-neutral-900 p-4">
              {[
                ['h-[40%]', 'bg-rose-500'],
                ['h-[75%]', 'bg-amber-400'],
                ['h-[55%]', 'bg-emerald-400'],
                ['h-[90%]', 'bg-sky-500'],
                ['h-[65%]', 'bg-violet-500'],
              ].map(([height, color]) => (
                <div key={color} className={`flex-1 rounded-md ${height} ${color}`} />
              ))}
            </div>
          </Backlight>
        )}
      </div>

      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {CONTROLS.map((control) => (
          <label key={control.key} className="flex flex-col gap-1 text-sm">
            <span className="flex justify-between">
              <span className="font-medium">{control.label}</span>
              <span className="text-muted-foreground tabular-nums">
                {settings[control.key]}
                {control.unit}
              </span>
            </span>
            <input
              type="range"
              min={control.min}
              max={control.max}
              step={control.step}
              value={settings[control.key]}
              onChange={(event) => setSettings((current) => ({ ...current, [control.key]: Number(event.target.value) }))}
              className="accent-primary"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

function CoverPicker({ cover, setCover }: { cover: number; setCover: (index: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Cover" className="flex gap-2">
      {COVERS.map((src, index) => (
        <button
          key={src}
          type="button"
          role="radio"
          aria-checked={cover === index}
          aria-label={`Cover ${index + 1}`}
          onClick={() => setCover(index)}
          className="size-8 rounded-md bg-cover ring-offset-2 ring-offset-neutral-950 aria-checked:ring-2 aria-checked:ring-white"
          style={{ backgroundImage: `url(${src})` }}
        />
      ))}
    </div>
  );
}
