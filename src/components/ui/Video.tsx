import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../lib/cn';

interface VideoProps {
  /** Video file URL (usually from media.ts). May 404 — the poster, or the placeholder, is shown instead. */
  src: string;
  /**
   * Poster image URL from media.ts. Optional: when it is omitted and the
   * video cannot load, <VideoPlaceholder> fills the box instead.
   */
  poster?: string;
  /** Description announced to assistive tech (the media element is role="img"). */
  alt: string;
  /**
   * Box classes for the outer wrapper: sizing (aspect ratio / height),
   * radius, border. The video, poster or placeholder fills the box.
   */
  className?: string;
  /** Intersection threshold before play is attempted. */
  playThreshold?: number;
  /** Show native controls (click-to-play when false). */
  controls?: boolean;
}

/** Placeholder backdrop: a faint accent glow over a 28px grid, on the page black. */
const PLACEHOLDER_BG = [
  'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(243, 148, 25, 0.08), transparent 70%)',
  'repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.04) 0 1px, transparent 1px 28px)',
  'repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.04) 0 1px, transparent 1px 28px)',
].join(', ');

/**
 * Dark panel shown in a video slot whose file is not available yet: the
 * same box as the video would occupy, a subtle grid + gradient, a round
 * play icon and the line "Demo video coming soon". Used by <Video> when
 * the file fails to load and no poster is configured, so a missing video
 * never repeats a gallery image.
 */
export function VideoPlaceholder({
  className,
  label = 'Demo video coming soon',
}: {
  className?: string;
  /** Accessible name of the panel. */
  label?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      style={{ backgroundColor: '#0c0c0c', backgroundImage: PLACEHOLDER_BG }}
      className={cn(
        'absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden bg-bg text-center',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-white/5 text-accent shadow-[0_0_0_6px_rgba(243,148,25,0.08)]"
      >
        <Play size={22} fill="currentColor" strokeWidth={1.5} />
      </span>
      <p className="px-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
        Demo video coming soon
      </p>
    </div>
  );
}

/**
 * Silent autoplaying looped video that plays only while its box is on
 * screen (IntersectionObserver) and pauses when it scrolls out. Sizing
 * comes entirely from the consumer via `className` so layout never
 * shifts. Under prefers-reduced-motion — or whenever the video file
 * fails to load (404, bad network) — the poster image is shown instead,
 * silently; without a poster the <VideoPlaceholder> panel takes its
 * place. No audio anywhere: the element is always muted.
 */
export default function Video({
  src,
  poster,
  alt,
  className,
  playThreshold = 0.25,
  controls = false,
}: VideoProps) {
  const reduced = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  // A new source gets a fresh attempt at loading.
  useEffect(() => {
    setFailed(false);
  }, [src]);

  // Play while in view, pause off-screen.
  useEffect(() => {
    if (reduced || failed) return;
    const box = boxRef.current;
    const video = videoRef.current;
    if (!box || !video) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            video.play().catch(() => {
              /* autoplay refused — the fallback stays visible; nothing to fix */
            });
          } else if (!video.paused) {
            video.pause();
          }
        }
      },
      { threshold: playThreshold },
    );
    io.observe(box);
    return () => io.disconnect();
  }, [reduced, failed, src, playThreshold]);

  // Always mounted underneath: the poster frame, or the placeholder panel.
  const fallback = poster ? (
    <img
      src={poster}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="absolute inset-0 h-full w-full object-cover"
    />
  ) : (
    <VideoPlaceholder label={`${alt} — demo video coming soon`} />
  );

  // Reduced motion: never animate — poster (or placeholder) only.
  if (reduced) {
    return (
      <div ref={boxRef} className={cn('relative overflow-hidden bg-bg', className)}>
        {fallback}
      </div>
    );
  }

  return (
    <div ref={boxRef} className={cn('relative overflow-hidden bg-bg', className)}>
      {fallback}
      {!failed && (
        <video
          key={src}
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          preload="metadata"
          controls={controls || undefined}
          role="img"
          aria-label={alt}
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => {
            setFailed(true);
          }}
        />
      )}
    </div>
  );
}
