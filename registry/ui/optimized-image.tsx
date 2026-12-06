'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/*
 * A drop-in <img> replacement that renders a <picture> with AVIF → WebP → JPEG sources.
 *
 *   <picture>
 *     <source type="image/avif" srcset="…640w, …1024w, …" sizes="…">
 *     <source type="image/webp" srcset="…640w, …1024w, …" sizes="…">
 *     <img src="….jpg" srcset="…" width height loading="lazy" decoding="async" style="aspect-ratio">
 *   </picture>
 *
 * The browser walks the <source>s top to bottom and takes the first `type` it can decode. That choice is
 * made by format support only, so a missing .avif file would otherwise show a broken image. If a chosen
 * file fails to load, the component drops that source and the browser falls through to the next one.
 *
 * Two modes:
 *
 * - imgproxy: when a base URL is configured (prop, <ImgproxyProvider>, or NEXT_PUBLIC_IMGPROXY_URL), every
 *   candidate is an imgproxy URL that resizes and converts on the fly: …/rs:fill:640:400/q:75/plain/<src>@avif
 * - Static files: without imgproxy, the sources point at sibling files with the extension swapped
 *   (photo.jpg → photo.avif, photo.webp). Pass `getStaticSrc` to match your own file naming.
 *
 * Layout-shift protection: `width` + `height` become attributes and a CSS `aspect-ratio`, so the box is
 * reserved before a byte arrives. `fill` covers a positioned parent instead. An optional blurred
 * placeholder is painted behind the image until it loads.
 */

export type ImageFormat = 'avif' | 'webp' | 'jpg' | 'png';

export type ImgproxyConfig = {
  /** Where imgproxy is served, e.g. `https://img.example.com`. */
  baseUrl: string;
  /**
   * Origin used to make relative sources absolute (`/photos/a.jpg` → `https://example.com/photos/a.jpg`).
   * Without it, relative sources skip imgproxy and use static files.
   */
  sourceBaseUrl?: string;
  /**
   * Returns the signature for a processing path (`/rs:fill:640:400/…`). Defaults to `insecure`, which
   * needs imgproxy without IMGPROXY_KEY/IMGPROXY_SALT. Never put the key in client code: sign on the server.
   */
  sign?: (path: string) => string;
};

export type ImgproxyOptions = {
  width?: number;
  height?: number;
  format: ImageFormat;
  quality?: number;
  resize?: 'fit' | 'fill' | 'fill-down' | 'force' | 'auto';
  /** imgproxy gravity, e.g. `ce`, `sm` (smart), `no`, `fp:0.5:0.3`. */
  gravity?: string;
  /** Gaussian blur sigma. */
  blur?: number;
};

export const DEFAULT_WIDTHS = [320, 480, 640, 768, 1024, 1280, 1536, 1920, 2560];

const MIME: Record<ImageFormat, string> = {
  avif: 'image/avif',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  png: 'image/png',
};

const ImgproxyContext = React.createContext<ImgproxyConfig | null>(null);

/** Configure imgproxy once for every <OptimizedImage> below it. */
export function ImgproxyProvider({ children, ...config }: ImgproxyConfig & { children: React.ReactNode }) {
  const value = React.useMemo(
    () => config,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.baseUrl, config.sourceBaseUrl, config.sign],
  );
  return <ImgproxyContext.Provider value={value}>{children}</ImgproxyContext.Provider>;
}

function envBaseUrl(): string | undefined {
  // Next.js inlines NEXT_PUBLIC_* at build time. Guarded so the component also works outside Next.
  try {
    return process.env.NEXT_PUBLIC_IMGPROXY_URL || undefined;
  } catch {
    return undefined;
  }
}

/** Make `src` absolute for imgproxy, or return null if that isn't possible. */
function absoluteSource(src: string, sourceBaseUrl?: string): string | null {
  if (/^(https?|s3|gs|abs|local):\/\//i.test(src)) return src;
  if (src.startsWith('//')) return `https:${src}`;
  if (!sourceBaseUrl) return null;
  return new URL(src, sourceBaseUrl.endsWith('/') ? sourceBaseUrl : `${sourceBaseUrl}/`).toString();
}

/** Build one imgproxy URL. Exported so you can use it for CSS backgrounds, OG images, etc. */
export function imgproxyUrl(config: ImgproxyConfig, src: string, options: ImgproxyOptions): string {
  const source = absoluteSource(src, config.sourceBaseUrl) ?? src;
  const parts: string[] = [];
  const { width = 0, height = 0, resize = 'fit', gravity, quality, blur } = options;
  if (width || height) parts.push(`rs:${resize}:${Math.round(width)}:${Math.round(height)}`);
  if (gravity) parts.push(`g:${gravity}`);
  if (quality) parts.push(`q:${quality}`);
  if (blur) parts.push(`bl:${blur}`);
  const path = `/${parts.join('/')}${parts.length ? '/' : ''}plain/${encodeURIComponent(source)}@${options.format}`;
  const signature = config.sign ? config.sign(path) : 'insecure';
  return `${config.baseUrl.replace(/\/+$/, '')}/${signature}${path}`;
}

function extensionOf(url: string): string {
  const clean = url.split(/[?#]/)[0];
  const match = /\.([a-z0-9]+)$/i.exec(clean);
  return match ? match[1].toLowerCase() : '';
}

/** Default static naming: swap the extension. `/a/photo.jpg` → `/a/photo.avif`. */
export function swapExtension(src: string, format: ImageFormat): string {
  const [path, rest = ''] = src.split(/(?=[?#])/);
  const next = path.replace(/\.[a-z0-9]+$/i, `.${format}`);
  return (next === path && !/\.[a-z0-9]+$/i.test(path) ? `${path}.${format}` : next) + rest;
}

/** Which format a loaded URL was, from imgproxy's `@ext` or a file extension. */
function formatOfUrl(url: string): ImageFormat | null {
  const at = /@(avif|webp|jpe?g|png)(?:[?#]|$)/i.exec(url);
  const ext = at ? at[1].toLowerCase() : extensionOf(url);
  if (ext === 'avif' || ext === 'webp' || ext === 'png') return ext;
  if (ext === 'jpg' || ext === 'jpeg') return 'jpg';
  return null;
}

export type OptimizedImageProps = Omit<
  React.ComponentProps<'img'>,
  'src' | 'srcSet' | 'width' | 'height' | 'loading' | 'placeholder'
> & {
  src: string;
  alt: string;
  /** Intrinsic or display width in px. With `height`, reserves the box and sets the aspect ratio. */
  width?: number;
  height?: number;
  /** Cover the nearest positioned parent instead of reserving a box. Set `sizes` too. */
  fill?: boolean;
  /**
   * How wide the image renders, e.g. `(min-width: 1024px) 50vw, 100vw`. With it, sources get `w`
   * descriptors across `widths`; without it and with `width`, they get `1x` / `2x`.
   */
  sizes?: string;
  /** Candidate widths for the `w` srcset. */
  widths?: number[];
  /** Formats to offer as <source>s, best first. The fallback <img> is always added. */
  formats?: Exclude<ImageFormat, 'jpg' | 'png'>[];
  /** Format of the <img> fallback through imgproxy. Defaults to png for .png sources, else jpg. */
  fallbackFormat?: 'jpg' | 'png';
  quality?: number;
  /** imgproxy resize type. Defaults to `fill` when both width and height are set, else `fit`. */
  resize?: ImgproxyOptions['resize'];
  gravity?: string;
  /** Load eagerly with high fetch priority. Use for the LCP image (heroes, above the fold). */
  priority?: boolean;
  loading?: 'lazy' | 'eager';
  /** `blur` paints a blurred preview until load: `blurDataURL`, or a tiny imgproxy thumbnail. */
  placeholder?: 'empty' | 'blur';
  blurDataURL?: string;
  /** Per-image imgproxy config, or `false` to never use imgproxy. Overrides the provider and env. */
  imgproxy?: Partial<ImgproxyConfig> | false;
  /** Static mode only: map a source + format (+ width) to a file URL. Default swaps the extension. */
  getStaticSrc?: (args: { src: string; format: ImageFormat; width?: number }) => string;
  /** Skip all rewriting and render a plain <img>. */
  unoptimized?: boolean;
  /** Classes for the <picture> element. `className` goes on the <img>. */
  pictureClassName?: string;
};

type Candidate = { url: string; descriptor?: string };

function toSrcSet(candidates: Candidate[]): string {
  const unique = new Map<string, Candidate>();
  for (const candidate of candidates) if (!unique.has(candidate.url)) unique.set(candidate.url, candidate);
  // One URL for every width means there's nothing to choose between: drop the descriptors.
  if (unique.size === 1) return [...unique.keys()][0];
  return [...unique.values()].map((c) => (c.descriptor ? `${c.url} ${c.descriptor}` : c.url)).join(', ');
}

function OptimizedImage({
  src,
  alt,
  width,
  height,
  fill = false,
  sizes,
  widths = DEFAULT_WIDTHS,
  formats = ['avif', 'webp'],
  fallbackFormat,
  quality = 75,
  resize,
  gravity,
  priority = false,
  loading,
  placeholder = 'empty',
  blurDataURL,
  imgproxy: imgproxyProp,
  getStaticSrc,
  unoptimized = false,
  pictureClassName,
  className,
  style,
  onLoad,
  onError,
  ref,
  ...props
}: OptimizedImageProps) {
  const contextConfig = React.useContext(ImgproxyContext);
  const imgRef = React.useRef<HTMLImageElement | null>(null);
  const setRefs = React.useCallback(
    (node: HTMLImageElement | null) => {
      imgRef.current = node;
      if (typeof ref === 'function') return ref(node);
      if (ref) ref.current = node;
    },
    [ref],
  );
  const [failed, setFailed] = React.useState<ImageFormat[]>([]);
  const [loaded, setLoaded] = React.useState(false);

  // Start over when the image changes.
  const [prevSrc, setPrevSrc] = React.useState(src);
  if (prevSrc !== src) {
    setPrevSrc(src);
    setFailed([]);
    setLoaded(false);
  }

  const ext = extensionOf(src);
  const passthrough = unoptimized || src.startsWith('data:') || src.startsWith('blob:') || ext === 'svg' || ext === 'gif';

  // Resolve imgproxy: prop > provider > env. Relative sources need a sourceBaseUrl to be reachable.
  let proxy: ImgproxyConfig | null = null;
  if (!passthrough && imgproxyProp !== false) {
    const baseUrl = imgproxyProp?.baseUrl ?? contextConfig?.baseUrl ?? envBaseUrl();
    const sourceBaseUrl = imgproxyProp?.sourceBaseUrl ?? contextConfig?.sourceBaseUrl;
    if (baseUrl && absoluteSource(src, sourceBaseUrl)) {
      proxy = { baseUrl, sourceBaseUrl, sign: imgproxyProp?.sign ?? contextConfig?.sign };
    }
  }

  const ratio = width && height ? height / width : undefined;
  const resizeType = resize ?? (ratio ? 'fill' : 'fit');
  const fallback: ImageFormat = proxy ? (fallbackFormat ?? (ext === 'png' ? 'png' : 'jpg')) : ext === 'png' ? 'png' : 'jpg';

  // Width descriptors when we know the rendered size (`sizes`), density descriptors for a fixed width.
  // `fill` and width-less images span their container, so they always choose by width (100vw by default).
  const useWidths = Boolean(sizes) || fill || !width;
  const effectiveSizes = useWidths ? (sizes ?? '100vw') : undefined;
  const steps: { w: number; descriptor: string }[] = useWidths
    ? [...widths].sort((a, b) => a - b).map((w) => ({ w, descriptor: `${w}w` }))
    : width
      ? [
          { w: width, descriptor: '1x' },
          { w: width * 2, descriptor: '2x' },
        ]
      : [];

  const urlFor = (format: ImageFormat, w?: number): string => {
    if (proxy) {
      return imgproxyUrl(proxy, src, {
        format,
        width: w,
        height: w && ratio ? w * ratio : 0,
        quality,
        resize: resizeType,
        gravity,
      });
    }
    if (getStaticSrc) return getStaticSrc({ src, format, width: w });
    // The original file is the fallback, whatever its extension.
    return format === fallback ? src : swapExtension(src, format);
  };

  const srcSetFor = (format: ImageFormat) =>
    toSrcSet(steps.length ? steps.map(({ w, descriptor }) => ({ url: urlFor(format, w), descriptor })) : [{ url: urlFor(format) }]);

  const sources = passthrough ? [] : formats.filter((format) => !failed.includes(format));
  // `src` is only used by browsers that ignore srcset; never let it be the full-size original.
  const fallbackSrc = passthrough ? src : urlFor(fallback, width ?? (proxy ? Math.max(...widths) : undefined));
  const fallbackSrcSet = passthrough ? undefined : srcSetFor(fallback);

  const blurSrc =
    placeholder === 'blur' && !loaded
      ? (blurDataURL ??
        (proxy
          ? imgproxyUrl(proxy, src, {
              format: 'jpg',
              width: 24,
              height: ratio ? 24 * ratio : 0,
              resize: resizeType,
              quality: 40,
              blur: 2,
            })
          : undefined))
      : undefined;

  const formatsKey = formats.join(',');
  const handleFailure = React.useCallback(
    (url: string) => {
      const format = formatOfUrl(url);
      if (format && format !== fallback && formatsKey.split(',').includes(format)) {
        setFailed((current) => (current.includes(format) ? current : [...current, format]));
        return true;
      }
      return false;
    },
    [fallback, formatsKey],
  );

  // An image that settled before hydration fired its load/error event before React was listening.
  React.useEffect(() => {
    const img = imgRef.current;
    if (!img?.complete || !img.currentSrc) return;
    if (img.naturalWidth > 0) setLoaded(true);
    else handleFailure(img.currentSrc);
  }, [handleFailure, src]);

  const reserved: React.CSSProperties = fill
    ? { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }
    : width && height
      ? { aspectRatio: `${width} / ${height}`, height: 'auto' }
      : {};

  const placeholderStyle: React.CSSProperties = blurSrc
    ? {
        backgroundImage: `url("${blurSrc}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }
    : {};

  return (
    <picture
      // Remount after a failure so every browser re-runs source selection from scratch.
      key={failed.join(',')}
      data-slot="optimized-image"
      className={cn(fill ? 'absolute inset-0 block' : 'contents', pictureClassName)}
    >
      {sources.map((format) => (
        <source key={format} type={MIME[format]} srcSet={srcSetFor(format)} sizes={effectiveSizes} />
      ))}
      <img
        ref={setRefs}
        src={fallbackSrc}
        srcSet={fallbackSrcSet === fallbackSrc ? undefined : fallbackSrcSet}
        sizes={effectiveSizes}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        loading={loading ?? (priority ? 'eager' : 'lazy')}
        fetchPriority={priority ? 'high' : props.fetchPriority}
        decoding={props.decoding ?? (priority ? undefined : 'async')}
        className={cn('max-w-full', className)}
        style={{ ...reserved, ...placeholderStyle, ...style }}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        onError={(event) => {
          if (handleFailure(event.currentTarget.currentSrc)) return;
          onError?.(event);
        }}
        {...props}
      />
    </picture>
  );
}

export { OptimizedImage };
