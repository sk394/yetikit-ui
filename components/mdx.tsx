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
import {
  ColumnsLab,
  FlexOrderLab,
  GridAreasLab,
  GridLanesLab,
  GridSpanLab,
  MasonryProblemLab,
} from '@/components/learn/css-masonry';
import { ClampCalculator, ClampGraphLab, ClampScreenLab } from '@/components/learn/css-clamp';
import {
  CursorBasicsDemo,
  CursorCrosshairDemo,
  CursorDisabledDemo,
  CursorDragDemo,
  CursorGallery,
  CursorHotspotLab,
  CursorLoadingDemo,
  CursorResizeDemo,
  CursorZoomDemo,
} from '@/components/learn/css-cursors';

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
    // Learn: masonry
    MasonryProblemLab,
    GridAreasLab,
    GridSpanLab,
    ColumnsLab,
    FlexOrderLab,
    GridLanesLab,
    // Learn: clamp()
    ClampScreenLab,
    ClampGraphLab,
    ClampCalculator,
    // Learn: cursors
    CursorGallery,
    CursorBasicsDemo,
    CursorLoadingDemo,
    CursorDisabledDemo,
    CursorDragDemo,
    CursorResizeDemo,
    CursorZoomDemo,
    CursorCrosshairDemo,
    CursorHotspotLab,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
