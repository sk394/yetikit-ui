'use client';

import { Tabs } from '@base-ui/react/tabs';
import { GlidingPills, GlidingPillsItem } from '@/registry/ui/gliding-pills';

const tabs = [
  { value: 'overview', label: 'Overview', body: 'Usage is up 18% this week, mostly from the new batch API.' },
  { value: 'usage', label: 'Usage', body: '4.2M tokens across 3 projects. Most of it is from production.' },
  { value: 'billing', label: 'Billing', body: 'Next invoice on the 1st. You are on the Team plan.' },
  { value: 'members', label: 'Members', body: '12 members, 2 pending invites.' },
];

export default function GlidingPillsTabsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-10">
      {/* Base UI Tabs set data-active on the selected tab, so the pill rests there on its own. */}
      <Tabs.Root defaultValue="overview" className="flex flex-col gap-3">
        <GlidingPills
          variant="solid"
          render={<Tabs.List />}
          className="w-fit self-center rounded-full border bg-muted/50 p-1"
        >
          {tabs.map((tab) => (
            <GlidingPillsItem key={tab.value} render={<Tabs.Tab value={tab.value} />}>
              {tab.label}
            </GlidingPillsItem>
          ))}
        </GlidingPills>
        {tabs.map((tab) => (
          <Tabs.Panel key={tab.value} value={tab.value} className="text-center text-sm text-muted-foreground">
            {tab.body}
          </Tabs.Panel>
        ))}
      </Tabs.Root>

      <Tabs.Root defaultValue="usage" className="flex flex-col gap-3">
        <GlidingPills variant="underline" render={<Tabs.List />} className="border-b">
          {tabs.map((tab) => (
            <GlidingPillsItem key={tab.value} render={<Tabs.Tab value={tab.value} />} className="rounded-none pb-2.5">
              {tab.label}
            </GlidingPillsItem>
          ))}
        </GlidingPills>
        {tabs.map((tab) => (
          <Tabs.Panel key={tab.value} value={tab.value} className="text-sm text-muted-foreground">
            {tab.body}
          </Tabs.Panel>
        ))}
      </Tabs.Root>
    </div>
  );
}
