import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { TypeTable } from 'fumadocs-ui/components/type-table';
import type { MDXComponents } from 'mdx/types';
import { ComponentInstall } from '@/components/component-install';
import { ComponentPreview } from '@/components/component-preview';
import { ComponentSource } from '@/components/component-source';
import { ComponentsList } from '@/components/components-list';
import { UnitPicker, UnitsFontSizeLab, UnitsNestingLab, UnitsRule, UnitsWidthLab } from '@/components/learn/css-units';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    // Fumadocs extras
    Steps,
    Step,
    Tabs,
    Tab,
    TypeTable,
    // Registry helpers (see content/docs/adding-components.mdx)
    ComponentPreview,
    ComponentSource,
    ComponentInstall,
    ComponentsList,
    // Learn: CSS units
    UnitsWidthLab,
    UnitsNestingLab,
    UnitsFontSizeLab,
    UnitsRule,
    UnitPicker,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
