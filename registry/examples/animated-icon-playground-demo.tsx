'use client';

import * as React from 'react';
import { AnimatedIconButton, type AnimatedIconName, type AnimatedIconTrigger } from '@/registry/ui/animated-icon';
import { AnimatedIconPicker, animatedIconCatalog } from '@/registry/ui/animated-icon-picker';

type Behavior = 'none' | 'toggle' | 'action' | 'confirm';
type Variant = 'ghost' | 'outline' | 'secondary' | 'solid' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

const TRIGGERS: (AnimatedIconTrigger | 'default')[] = [
  'default',
  'hover',
  'hover-replay',
  'hover-loop',
  'click-replay',
  'click-toggle',
  'loop',
  'mount',
  'in-view',
];
const COLORS = ['', '#f43f5e', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6'];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted-foreground">
      {label}
      {children}
    </label>
  );
}

const selectClass =
  'h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function AnimatedIconPlaygroundDemo() {
  const [icon, setIcon] = React.useState<AnimatedIconName>('heart');
  const [trigger, setTrigger] = React.useState<AnimatedIconTrigger | 'default'>('default');
  const [behavior, setBehavior] = React.useState<Behavior>('toggle');
  const [variant, setVariant] = React.useState<Variant>('outline');
  const [size, setSize] = React.useState<Size>('lg');
  const [text, setText] = React.useState('');
  const [color, setColor] = React.useState('#f43f5e');
  const [speed, setSpeed] = React.useState(1);
  const [strokeWidth, setStrokeWidth] = React.useState(0);
  const [badge, setBadge] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const info = animatedIconCatalog.find((item) => item.name === icon);
  const label = info?.title ?? icon;

  const props: Record<string, unknown> = { icon };
  if (!text) props.label = label;
  if (trigger !== 'default') props.trigger = trigger;
  if (variant !== 'ghost') props.variant = variant;
  if (size !== 'md') props.size = size;
  if (behavior === 'toggle') props.toggle = true;
  if (behavior === 'toggle' && color) props.activeColor = color;
  if (behavior !== 'toggle' && color) props.iconProps = { color };
  if (speed !== 1 || strokeWidth) {
    props.iconProps = {
      ...(props.iconProps as object),
      ...(speed !== 1 && { speed }),
      ...(strokeWidth && { strokeWidth }),
    };
  }
  if (behavior === 'confirm') props.confirm = true;
  if (badge) props.badge = 3;

  const code = [
    '<AnimatedIconButton',
    ...Object.entries(props).map(([key, value]) =>
      typeof value === 'string'
        ? `  ${key}="${value}"`
        : value === true
          ? `  ${key}`
          : `  ${key}={${JSON.stringify(value).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ')}}`,
    ),
    ...(behavior === 'action' || behavior === 'confirm' ? ['  onAction={() => save()}'] : []),
    text ? `>\n  ${text}\n</AnimatedIconButton>` : '/>',
  ].join('\n');

  return (
    <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[1fr_22rem]">
      <AnimatedIconPicker value={icon} onValueChange={setIcon} className="max-h-[28rem] overflow-y-auto pr-1 lg:order-2 lg:max-h-[34rem]" />

      <div className="flex flex-col gap-4">
        <div className="grid min-h-40 place-items-center rounded-xl border bg-[radial-gradient(circle,var(--color-border)_1px,transparent_1px)] [background-size:16px_16px]">
          <AnimatedIconButton
            // Remount when the behaviour changes so toggles and timers start fresh.
            key={`${icon}-${behavior}-${trigger}`}
            {...(props as { icon: AnimatedIconName })}
            iconProps={props.iconProps as never}
            onAction={behavior === 'action' || behavior === 'confirm' ? () => wait(1200) : undefined}
          >
            {text || undefined}
          </AnimatedIconButton>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Behaviour">
            <select className={selectClass} value={behavior} onChange={(e) => setBehavior(e.target.value as Behavior)}>
              <option value="none">Plain</option>
              <option value="toggle">Toggle</option>
              <option value="action">Async action</option>
              <option value="confirm">Confirm + action</option>
            </select>
          </Field>
          <Field label="Trigger">
            <select
              className={selectClass}
              value={trigger}
              onChange={(e) => setTrigger(e.target.value as AnimatedIconTrigger | 'default')}
            >
              {TRIGGERS.map((t) => (
                <option key={t} value={t}>
                  {t === 'default' ? `default (${info?.interaction})` : t}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Variant">
            <select className={selectClass} value={variant} onChange={(e) => setVariant(e.target.value as Variant)}>
              {['ghost', 'outline', 'secondary', 'solid', 'destructive'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Size">
            <select className={selectClass} value={size} onChange={(e) => setSize(e.target.value as Size)}>
              <option>sm</option>
              <option>md</option>
              <option>lg</option>
            </select>
          </Field>
          <Field label={`Speed ${speed}×`}>
            <input type="range" min={0.25} max={3} step={0.25} value={speed} onChange={(e) => setSpeed(+e.target.value)} />
          </Field>
          <Field label={`Stroke ${strokeWidth || 'default'}`}>
            <input type="range" min={0} max={4} step={0.5} value={strokeWidth} onChange={(e) => setStrokeWidth(+e.target.value)} />
          </Field>
          <Field label="Text">
            <input
              className={selectClass}
              value={text}
              placeholder="Icon only"
              onChange={(e) => setText(e.target.value)}
            />
          </Field>
          <Field label="Badge">
            <span className="flex h-8 items-center gap-2 text-foreground">
              <input type="checkbox" checked={badge} onChange={(e) => setBadge(e.target.checked)} /> Show
            </span>
          </Field>
        </div>

        <Field label={behavior === 'toggle' ? 'Pressed colour' : 'Colour'}>
          <span className="flex gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c || 'current'}
                type="button"
                aria-label={c || 'Text colour'}
                aria-pressed={color === c}
                onClick={() => setColor(c)}
                className="size-6 rounded-full border ring-offset-2 ring-offset-background aria-pressed:ring-2 aria-pressed:ring-ring"
                style={{ background: c || 'linear-gradient(135deg, var(--foreground) 50%, var(--background) 50%)' }}
              />
            ))}
          </span>
        </Field>

        <div className="relative">
          <pre className="overflow-x-auto rounded-xl border bg-muted/50 p-3 text-[11px] leading-relaxed">
            <code>{code}</code>
          </pre>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }}
            className="absolute top-2 right-2 rounded-md border bg-background px-2 py-0.5 text-[11px] hover:bg-muted"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}
