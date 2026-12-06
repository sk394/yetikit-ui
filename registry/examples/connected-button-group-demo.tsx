'use client';

import * as React from 'react';
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, LayoutGrid, List, Rows3 } from 'lucide-react';
import { ConnectedButtonGroup, ConnectedButtonGroupItem } from '@/registry/ui/connected-button-group';

const ranges = ['Day', 'Week', 'Month', 'Year'];

export default function ConnectedButtonGroupDemo() {
  const [range, setRange] = React.useState('Week');

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <ConnectedButtonGroup aria-label="Date range" value={range} onValueChange={setRange}>
          {ranges.map((item) => (
            <ConnectedButtonGroupItem key={item} value={item}>
              {item}
            </ConnectedButtonGroupItem>
          ))}
        </ConnectedButtonGroup>
        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{range.toLowerCase()}</span> view
        </p>
      </div>

      <ConnectedButtonGroup aria-label="Text alignment" defaultValue="left" size="sm">
        <ConnectedButtonGroupItem value="left" aria-label="Align left">
          <AlignLeft />
        </ConnectedButtonGroupItem>
        <ConnectedButtonGroupItem value="center" aria-label="Align center">
          <AlignCenter />
        </ConnectedButtonGroupItem>
        <ConnectedButtonGroupItem value="right" aria-label="Align right">
          <AlignRight />
        </ConnectedButtonGroupItem>
        <ConnectedButtonGroupItem value="justify" aria-label="Justify">
          <AlignJustify />
        </ConnectedButtonGroupItem>
      </ConnectedButtonGroup>

      <ConnectedButtonGroup aria-label="Layout" defaultValue="grid" size="lg" className="w-full">
        <ConnectedButtonGroupItem value="list">
          <List /> List
        </ConnectedButtonGroupItem>
        <ConnectedButtonGroupItem value="grid">
          <LayoutGrid /> Grid
        </ConnectedButtonGroupItem>
        <ConnectedButtonGroupItem value="rows" disabled>
          <Rows3 /> Rows
        </ConnectedButtonGroupItem>
      </ConnectedButtonGroup>
    </div>
  );
}
