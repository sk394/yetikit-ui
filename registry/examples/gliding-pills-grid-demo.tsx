'use client';

import * as React from 'react';
import {
  Bot,
  Brain,
  Code,
  FileText,
  Globe,
  Image as ImageIcon,
  Mic,
  Music,
  Search,
  Sparkles,
  Table,
  Video,
} from 'lucide-react';
import { GlidingPills, GlidingPillsItem } from '@/registry/ui/gliding-pills';

const tools = [
  { label: 'Chat', icon: Bot },
  { label: 'Reason', icon: Brain },
  { label: 'Code', icon: Code },
  { label: 'Search', icon: Search },
  { label: 'Browse', icon: Globe },
  { label: 'Docs', icon: FileText },
  { label: 'Sheets', icon: Table },
  { label: 'Image', icon: ImageIcon },
  { label: 'Video', icon: Video },
  { label: 'Voice', icon: Mic },
  { label: 'Music', icon: Music },
  { label: 'Agents', icon: Sparkles },
];

export default function GlidingPillsGridDemo() {
  const [tool, setTool] = React.useState('Chat');

  return (
    // Anchoring is two-dimensional: the pill glides diagonally across a grid with the same CSS.
    <GlidingPills
      role="radiogroup"
      aria-label="Tool"
      className="grid w-full max-w-sm grid-cols-3 rounded-xl border p-1 [--pill-radius:var(--radius-lg)] sm:grid-cols-4"
    >
      {tools.map(({ label, icon: Icon }) => (
        <GlidingPillsItem
          key={label}
          role="radio"
          aria-checked={label === tool}
          active={label === tool}
          onClick={() => setTool(label)}
          className="flex-col gap-1.5 py-3 text-xs [&_svg]:size-5"
        >
          <Icon />
          {label}
        </GlidingPillsItem>
      ))}
    </GlidingPills>
  );
}
