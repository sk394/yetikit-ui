'use client';

import * as React from 'react';
import { Shuffle } from 'lucide-react';
import { Odometer } from '@/registry/ui/odometer';

const PLANS = [
  { name: 'Starter', monthly: 9, yearly: 90 },
  { name: 'Pro', monthly: 19, yearly: 190 },
  { name: 'Team', monthly: 49, yearly: 490 },
];

const USD = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const;

type Kpis = { revenue: number; users: number; conversion: number; change: number };

const FIRST: Kpis = { revenue: 48213, users: 1284, conversion: 0.0342, change: 0.125 };

function random(): Kpis {
  return {
    revenue: Math.round(8000 + Math.random() * 120000),
    users: Math.round(300 + Math.random() * 9000),
    conversion: Math.random() * 0.08,
    change: Math.random() * 0.5 - 0.2,
  };
}

export default function OdometerDemo() {
  const [kpis, setKpis] = React.useState<Kpis>(FIRST);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-10 py-4">
      {/*
        No JavaScript: the checkbox is the state. When it's checked, :has() sets --odometer-index to 1 and
        every Odometer inside rolls to its second value.
      */}
      <section className="group/pricing flex flex-col items-center gap-5 has-[[data-billing]:checked]:[--odometer-index:1]">
        <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium select-none">
          <span>Monthly</span>
          <input data-billing type="checkbox" className="peer sr-only" />
          <span className="relative h-6 w-11 rounded-full bg-muted transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-background after:shadow after:transition-transform peer-checked:after:translate-x-5" />
          <span>
            Yearly <span className="text-muted-foreground">(2 months free)</span>
          </span>
        </label>

        <div className="grid w-full gap-3 sm:grid-cols-3">
          {PLANS.map((plan) => (
            <div key={plan.name} className="flex flex-col gap-1 rounded-xl border bg-card p-5 text-card-foreground">
              <span className="text-sm font-medium text-muted-foreground">{plan.name}</span>
              <span className="flex items-baseline gap-1">
                <Odometer value={[plan.monthly, plan.yearly]} format={USD} className="text-4xl font-semibold tracking-tight" />
                <span className="text-sm text-muted-foreground group-has-[[data-billing]:checked]/pricing:hidden">/month</span>
                <span className="hidden text-sm text-muted-foreground group-has-[[data-billing]:checked]/pricing:inline">/year</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">This week</h3>
          <button
            type="button"
            onClick={() => setKpis(random())}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium hover:bg-accent"
          >
            <Shuffle className="size-3.5" />
            Shuffle
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Kpi label="Revenue">
            <Odometer value={kpis.revenue} format={USD} stagger={40} rollIn />
          </Kpi>
          <Kpi label="Active users">
            <Odometer value={kpis.users} stagger={40} rollIn />
          </Kpi>
          <Kpi label="Conversion">
            <Odometer value={kpis.conversion} format={{ style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 }} stagger={40} rollIn />
          </Kpi>
          <Kpi label="vs last week">
            <Odometer
              value={kpis.change}
              format={{ style: 'percent', signDisplay: 'exceptZero', minimumFractionDigits: 1, maximumFractionDigits: 1 }}
              stagger={40}
              rollIn
              className={kpis.change >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}
            />
          </Kpi>
        </div>
      </section>
    </div>
  );
}

function Kpi({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border bg-card p-4 text-card-foreground">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-2xl font-semibold tracking-tight">{children}</span>
    </div>
  );
}
