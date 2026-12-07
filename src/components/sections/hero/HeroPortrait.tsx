import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { MediaKey } from '../../../data/media';
import { imageDims, media } from '../../../data/media';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import FadeIn from '../../ui/FadeIn';

/**
 * Portrait layer for hero slide 1, ported from the reference hero's
 * portrait behaviour:
 *  - a portrait anchored to the bottom-centre of the slide, layered
 *    OVER the giant headline so the head overlaps the letters;
 *  - a soft feathered edge: a radial-gradient mask,
 *    `ellipse 54% 54% at 50% 44%, black 80%, transparent 100%`. The
 *    portrait is a JPEG of the 3D head on a black background (not a
 *    transparent cut-out) whose head fills the frame almost top to
 *    bottom, so the ellipse is centred a little above the middle: the
 *    head stays fully opaque while the chest fades out over the bottom
 *    of the image. The slide behind it (`.slide-photo--portrait`) is
 *    the same black as the JPEG's background, so the feathered edges
 *    blend without a visible rectangle;
 *  - a cursor-follow "magnet" (padding 150, strength 3, active
 *    transition .3s ease-out, inactive .6s ease-in-out) that only runs
 *    while its slide is current, on fine pointers only (never on touch)
 *    and never under prefers-reduced-motion;
 *  - a staggered entrance: the headline rises first, then the portrait
 *    fades up ~0.6s later.
 * The portrait file itself is data-driven (media.ts). If it fails to load
 * the parent slide falls back to its photo background via `onFail`.
 */
export default function HeroPortrait({
  portraitKey,
  active,
  onFail,
}: {
  portraitKey: MediaKey;
  /** True only while slide 1 is the current slide. */
  active: boolean;
  /** Called when the portrait file cannot be loaded. */
  onFail: () => void;
}) {
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);

  // Fine-pointer check: the magnet never runs on touch devices.
  const [finePointer] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  );

  const magnetRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState(false);

  // The magnet effect: the portrait drifts toward the cursor while the
  // cursor is within `padding` of its centre, divided by `strength`.
  useEffect(() => {
    if (!active || reduced || !finePointer) return undefined;

    const handleMouseMove = (event: MouseEvent) => {
      const node = magnetRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distX = Math.abs(centerX - event.clientX);
      const distY = Math.abs(centerY - event.clientY);

      if (distX < rect.width / 2 + 150 && distY < rect.height / 2 + 150) {
        setIsActive(true);
        setOffset({
          x: (event.clientX - centerX) / 3,
          y: (event.clientY - centerY) / 3,
        });
      } else {
        setIsActive(false);
        setOffset({ x: 0, y: 0 });
      }
    };

    const handleMouseLeaveWindow = () => {
      setIsActive(false);
      setOffset({ x: 0, y: 0 });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeaveWindow);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeaveWindow);
    };
  }, [active, reduced, finePointer]);

  if (failed) return null;

  // Feathered edge for the black-backed JPEG: the ellipse reaches past
  // the image on every side but the bottom, where the chest fades out.
  const mask =
    'radial-gradient(ellipse 54% 54% at 50% 44%, black 80%, transparent 100%)';

  const magnetStyle: CSSProperties = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
    transition: isActive
      ? 'transform 0.3s ease-out'
      : 'transform 0.6s ease-in-out',
    willChange: 'transform',
  };

  return (
    <div className="slide-portrait" aria-hidden="true">
      <div ref={magnetRef}>
        <FadeIn delay={0.6} y={30} className="slide-portrait-in">
          <div style={magnetStyle}>
            <img
              src={media(portraitKey)}
              alt=""
              width={imageDims(portraitKey)?.w}
              height={imageDims(portraitKey)?.h}
              draggable={false}
              style={{
                maskImage: mask,
                WebkitMaskImage: mask,
              }}
              onError={() => {
                setFailed(true);
                onFail();
              }}
            />
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
