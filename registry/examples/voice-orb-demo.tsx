'use client';

import * as React from 'react';
import { Mic, MicOff } from 'lucide-react';
import { VoiceOrb } from '@/registry/ui/voice-orb';

const palettes = [
  { name: 'Sunset', className: '[--orb-1:#f97316] [--orb-2:#facc15] [--orb-3:#ef4444] [--orb-4:#ec4899]' },
  { name: 'Ocean', className: '[--orb-1:#0ea5e9] [--orb-2:#22d3ee] [--orb-3:#1d4ed8] [--orb-4:#a5f3fc]' },
  { name: 'Forest', className: '[--orb-1:#16a34a] [--orb-2:#a3e635] [--orb-3:#0d9488] [--orb-4:#fde047]' },
];

export default function VoiceOrbDemo() {
  const [listening, setListening] = React.useState(true);

  return (
    <div className="flex flex-col items-center gap-10 py-6">
      <div className="flex flex-col items-center gap-5">
        <VoiceOrb active={listening} className="size-40" />
        <button
          type="button"
          onClick={() => setListening((value) => !value)}
          aria-pressed={listening}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:bg-accent"
        >
          {listening ? <Mic className="size-4" /> : <MicOff className="size-4" />}
          {listening ? 'Listening…' : 'Tap to listen'}
        </button>
      </div>

      <div className="flex items-end gap-6">
        {palettes.map((palette) => (
          <div key={palette.name} className="flex flex-col items-center gap-2">
            <VoiceOrb className={`size-16 [--orb-blur:12px] ${palette.className}`} />
            <span className="text-xs text-muted-foreground">{palette.name}</span>
          </div>
        ))}
        <div className="flex flex-col items-center gap-2">
          <VoiceOrb className="size-8 [--orb-blur:6px] [--orb-speed:3s]" />
          <span className="text-xs text-muted-foreground">Small, fast</span>
        </div>
      </div>
    </div>
  );
}
