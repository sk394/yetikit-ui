import type { CSSProperties } from 'react';
import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';

// Fumadocs caps the layout at 97rem and centres it. Span the viewport so the sidebar sits on the left edge.
const fullWidth = { '--fd-layout-width': '100vw' } as CSSProperties;

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <DocsLayout tree={source.getPageTree()} {...baseOptions()} containerProps={{ style: fullWidth }}>
      {children}
    </DocsLayout>
  );
}
