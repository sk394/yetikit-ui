'use client';

import * as React from 'react';
import { Pause, Play } from 'lucide-react';
import { Sprite } from '@/registry/ui/sprite';

// 8 frames of 20×20px per row. Row 0 runs, row 1 waves.
const SHEET = { src: '/sprites/yeti.png', frameWidth: 20, frameHeight: 20, frames: 8 };
const ROWS = ['Run', 'Wave'] as const;

export default function SpriteDemo() {
  const [row, setRow] = React.useState(0);
  const [fps, setFps] = React.useState(10);
  const [playing, setPlaying] = React.useState(true);
  const [xray, setXray] = React.useState(false);
  const [travel, setTravel] = React.useState(false);

  // Remount the sprites and the x-ray window together when anything changes so they stay in step.
  const sync = `${row}-${fps}-${xray}-${travel}`;
  const cycle = (SHEET.frames / fps) * 1000;
  const stripScale = 2;
  const frameW = SHEET.frameWidth * stripScale;

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 py-4">
      {travel ? (
        // The sprite only animates the poses. Moving across the screen is a separate, ordinary animation on a
        // wrapper: it slides from just off the left edge to just off the right, paced to the frame rate.
        <div className="relative h-36 w-full overflow-hidden rounded-md border-b-4 border-sky-200 dark:border-sky-900">
          <div
            key={`t-${sync}`}
            className="absolute bottom-0 motion-reduce:[animation-play-state:paused]"
            style={{
              animation: `sprite-travel ${cycle * 5}ms linear infinite`,
              animationPlayState: playing ? 'running' : 'paused',
            }}
          >
            <Sprite {...SHEET} row={row} fps={fps} scale={6} playing={playing} aria-label={`Yeti, ${ROWS[row]}`} />
          </div>
          <style>{`@keyframes sprite-travel { from { left: 0; translate: -100% 0; } to { left: 100%; translate: 0 0; } }`}</style>
        </div>
      ) : (
        <div className="flex items-end gap-6">
          <Sprite key={`a-${sync}`} {...SHEET} row={row} fps={fps} scale={6} playing={playing} aria-label={`Yeti, ${ROWS[row]}`} />
          <div className="flex flex-col items-center gap-3">
            <Sprite key={`b-${sync}`} {...SHEET} row={row} fps={fps} scale={3} playing={playing} />
            <Sprite key={`c-${sync}`} {...SHEET} row={row} fps={fps} scale={1.5} playing={playing} />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        <div role="radiogroup" aria-label="Animation" className="inline-flex rounded-full border p-0.5">
          {ROWS.map((label, index) => (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={row === index}
              onClick={() => setRow(index)}
              className="rounded-full px-3 py-1 text-sm font-medium aria-checked:bg-primary aria-checked:text-primary-foreground"
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium hover:bg-accent"
        >
          {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          aria-pressed={travel}
          onClick={() => setTravel((value) => !value)}
          className="rounded-full border px-3 py-1 text-sm font-medium hover:bg-accent aria-pressed:bg-accent"
        >
          Run across
        </button>
        <button
          type="button"
          aria-pressed={xray}
          onClick={() => setXray((value) => !value)}
          className="rounded-full border px-3 py-1 text-sm font-medium hover:bg-accent aria-pressed:bg-accent"
        >
          Show the sheet
        </button>
      </div>

      <label className="flex w-full max-w-xs flex-col gap-1 text-sm">
        <span className="flex justify-between">
          <span className="font-medium">Speed</span>
          <span className="text-muted-foreground tabular-nums">
            {fps} fps · {cycle.toFixed(0)}ms per cycle
          </span>
        </span>
        <input
          type="range"
          min={2}
          max={24}
          value={fps}
          onChange={(event) => setFps(Number(event.target.value))}
          className="accent-primary"
        />
      </label>

      {xray && (
        <div className="flex w-full flex-col items-center gap-2">
          {/* The whole row, with a frame-sized window stepping across it in time with the sprite. */}
          <div className="max-w-full overflow-x-auto rounded-md border bg-muted/40 p-2">
            <div
              className="relative bg-no-repeat [image-rendering:pixelated]"
              style={{
                width: frameW * SHEET.frames,
                height: SHEET.frameHeight * stripScale,
                backgroundImage: `url("${SHEET.src}")`,
                backgroundSize: `${frameW * SHEET.frames}px auto`,
                backgroundPositionY: -row * SHEET.frameHeight * stripScale,
              }}
            >
              <div
                key={`w-${sync}`}
                className="absolute inset-y-0 left-0 rounded-sm outline-2 -outline-offset-1 outline-primary motion-reduce:[animation-play-state:paused]"
                style={{
                  width: frameW,
                  animation: `sprite-xray ${cycle}ms steps(${SHEET.frames}) infinite`,
                  animationPlayState: playing ? 'running' : 'paused',
                  ['--strip' as string]: `${frameW * SHEET.frames}px`,
                }}
              />
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            The sprite is a {SHEET.frameWidth}×{SHEET.frameHeight} window. Only the background moves.
          </p>
          <style>{`@keyframes sprite-xray { to { translate: var(--strip) 0; } }`}</style>
        </div>
      )}
    </div>
  );
}
