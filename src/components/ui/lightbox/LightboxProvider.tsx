import {
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cn } from '../../../lib/cn';
import { LightboxContext } from './lightbox';
import type { LightboxItem, LightboxRequest } from './lightbox';
import './zoom.css';

/** The lazy overlay chunk (React.lazy + dynamic import). */
const ImageLightbox = lazy(async () => ({
  default: (await import('./ImageLightbox')).default,
}));

/**
 * One lightbox provider for the whole app (mounted once in Layout).
 * It holds the current request (or null) and lazily loads the overlay
 * component the first time an image is zoomed — the lightbox never
 * enters the initial bundle. Once idle, the chunk is preloaded so the
 * first zoom still flies instantly. The overlay renders through a
 * portal to document.body at z-80, above the fixed navbar (z-40), and
 * therefore never inherits the Projects stacking-scroll transforms.
 */
export function LightboxProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<LightboxRequest | null>(null);
  const preloaded = useRef(false);

  // Idle preload (after first paint, when the browser is free): the
  // chunk downloads in the background so the first zoom doesn't wait.
  useEffect(() => {
    const warm = () => {
      if (preloaded.current) return;
      preloaded.current = true;
      void import('./ImageLightbox');
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(warm, { timeout: 3000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(warm, 2000);
    return () => window.clearTimeout(id);
  }, []);

  const open = useCallback((next: LightboxRequest) => {
    preloaded.current = true;
    setRequest(next);
  }, []);

  const close = useCallback(() => {
    setRequest(null);
  }, []);

  const value = useMemo(() => ({ open }), [open]);

  return (
    <LightboxContext.Provider value={value}>
      {children}
      {request !== null && (
        <Suspense fallback={null}>
          <ImageLightbox request={request} onClose={close} />
        </Suspense>
      )}
    </LightboxContext.Provider>
  );
}

/**
 * A zoomable image: a <button type="button"> carrying the tile's exact
 * box classes (so swapping an <img> for it causes zero layout shift),
 * the picture, and a Maximize2 hint that fades in on hover and keyboard
 * focus. On activation (click or Enter/Space) it hands the overlay its
 * own element (for the FLIP measurement) plus the whole group.
 *
 * The picture fills the box exactly as the plain <img> did:
 *  - `fit="cover"` (default): object-fit cover + optional object-position;
 *  - `fit="contain"`: the whole image on its own blurred, dimmed copy
 *    of itself (phone screenshots whose UI a crop would cut off).
 */
export function ZoomImage({
  group,
  index,
  items,
  fit = 'cover',
  position,
  className,
  alt,
}: {
  /** Group id shared by the navigable set. */
  group: string;
  /** This image's index inside the group. */
  index: number;
  /** The whole group, in order (passed to the overlay on open). */
  items: LightboxItem[];
  /** How the picture fills the tile. */
  fit?: 'cover' | 'contain';
  /** CSS object-position for a cover crop. */
  position?: string;
  /** Box classes: sizing, radius, border — identical to the old <img>. */
  className?: string;
  /** Alt text (usually the caption title). */
  alt: string;
}) {
  const open = useContext(LightboxContext)?.open;
  const btnRef = useRef<HTMLButtonElement>(null);
  const item = items[index];

  const onOpen = () => {
    const source = btnRef.current;
    if (open && source) open({ group, index, items, source });
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className={cn('zoom-trigger', className)}
      aria-label={`View larger: ${item.title}`}
      onClick={onOpen}
    >
      <MaximizeHint />
      {fit === 'contain' && (
        <img
          src={item.src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="zoom-backdrop"
          style={position ? { objectPosition: position } : undefined}
        />
      )}
      <img
        src={item.src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn('zoom-img', fit === 'contain' ? 'zoom-img--contain' : 'zoom-img--cover')}
        style={position ? { objectPosition: position } : undefined}
      />
    </button>
  );
}

/** The Maximize2 hint chip (inline SVG to keep this file bundle-light). */
function MaximizeHint() {
  return (
    <span className="zoom-hint" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="15 3 21 3 21 9" />
        <polyline points="9 21 3 21 3 15" />
        <line x1="21" y1="3" x2="14" y2="10" />
        <line x1="3" y1="21" x2="10" y2="14" />
      </svg>
    </span>
  );
}
