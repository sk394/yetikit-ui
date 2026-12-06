'use client';

import * as React from 'react';
import { DEFAULT_WIDTHS, imgproxyUrl, OptimizedImage, swapExtension, type ImageFormat } from '@/registry/ui/optimized-image';

const SRC = '/images/sample.jpg';

const MODES = [
  { id: 'all', label: 'All files' },
  { id: 'no-avif', label: 'No AVIF' },
  { id: 'jpg-only', label: 'JPEG only' },
] as const;

type Mode = (typeof MODES)[number]['id'];

function picked(url: string) {
  const ext = url.split(/[?#]/)[0].split('.').pop()?.toLowerCase();
  return ext === 'jpg' || ext === 'jpeg' ? 'JPEG' : ext?.toUpperCase();
}

export default function OptimizedImageDemo() {
  const [mode, setMode] = React.useState<Mode>('all');
  const [loadedFrom, setLoadedFrom] = React.useState<string | null>(null);
  const [baseUrl, setBaseUrl] = React.useState('https://img.example.com');
  const imgRef = React.useRef<HTMLImageElement>(null);

  // The image can finish loading before hydration, before onLoad is listening: read it once on mount too.
  React.useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setLoadedFrom(img.currentSrc);
  }, []);

  // Pretend some sibling files were never generated: point them at a path that 404s.
  const getStaticSrc = ({ src, format }: { src: string; format: ImageFormat }) => {
    if (format === 'jpg') return src;
    const missing = mode === 'jpg-only' || (mode === 'no-avif' && format === 'avif');
    return missing ? `/images/missing.${format}` : swapExtension(src, format);
  };

  const proxy = { baseUrl, sourceBaseUrl: 'https://example.com' };
  const widths = DEFAULT_WIDTHS.slice(2, 5);
  const srcset = (format: ImageFormat) =>
    widths
      .map((w) => `${imgproxyUrl(proxy, SRC, { format, width: w, height: w * 0.625, quality: 75, resize: 'fill' })} ${w}w`)
      .join(',\n      ');

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6 py-4">
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="radiogroup" aria-label="Files on the server" className="inline-flex rounded-full border p-0.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mode === m.id}
                onClick={() => {
                  setMode(m.id);
                  setLoadedFrom(null);
                }}
                className="rounded-full px-3 py-1 text-sm font-medium aria-checked:bg-primary aria-checked:text-primary-foreground"
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Loaded: <span className="font-medium text-foreground">{loadedFrom ? picked(loadedFrom) : '…'}</span>
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border bg-muted">
          <OptimizedImage
            // A new key per mode so the browser chooses again from scratch.
            key={mode}
            ref={imgRef}
            src={SRC}
            alt="A blue gradient labelled with the format of the file that was loaded"
            width={1600}
            height={1000}
            sizes="(min-width: 768px) 672px, 100vw"
            imgproxy={false}
            getStaticSrc={getStaticSrc}
            priority
            className="block w-full"
            onLoad={(event) => setLoadedFrom(event.currentTarget.currentSrc)}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          The browser takes the first format it can decode. If that file is missing, the component drops its
          source and the browser falls through: AVIF → WebP → JPEG.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">imgproxy base URL</span>
          <input
            value={baseUrl}
            onChange={(event) => setBaseUrl(event.target.value)}
            spellCheck={false}
            className="rounded-md border bg-background px-3 py-1.5 font-mono text-sm"
          />
        </label>
        <pre className="max-h-64 overflow-auto rounded-md border bg-muted/50 p-3 text-xs leading-relaxed">
          <code>{`<picture>
  <source type="image/avif" sizes="…"
    srcset="${srcset('avif')}">
  <source type="image/webp" sizes="…"
    srcset="${srcset('webp')}">
  <img src="${imgproxyUrl(proxy, SRC, { format: 'jpg', width: 1600, height: 1000, quality: 75, resize: 'fill' })}"
    width="1600" height="1000" style="aspect-ratio: 1600 / 1000" loading="lazy" decoding="async" …>
</picture>`}</code>
        </pre>
        <p className="text-xs text-muted-foreground">
          The markup the same component renders when imgproxy is configured (widths trimmed to three here).
        </p>
      </section>
    </div>
  );
}
