import { useCallback, useEffect, useLayoutEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate, m, useMotionValue } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import type { LightboxRequest } from './lightbox';
import './lightbox.css';

/** iOS-sheet easing used for the open/close flight. */
const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const OPEN_MS = 550;
const CLOSE_MS = 420;
/**
 * Navigation (next/prev) transition: the frame re-boxes to the new
 * image's ratio while the two layers crossfade, all on one curve.
 * 400ms sits inside the 350-450ms band the spec asks for.
 */
const NAV_MS = 400;
const NAV_EASE = 'cubic-bezier(0.28, 0.11, 0.32, 1)';
/** Directional slide of the crossfade: 24-32px band. */
const SLIDE_PX = 28;
/** Reduced motion: opacity-only crossfade, this long. */
const NAV_FADE_MS = 150;
/** Caption animation: starts this far into the open flight. */
const CAPTION_DELAY_FACTOR = 0.55;
/** Final resting radius of the frame (from the tile radius). */
const FINAL_RADIUS = 18;
/** Drag dismissal thresholds (iOS Photos ballparks). */
const DRAG_CLOSE_DISTANCE = 120;
const DRAG_CLOSE_VELOCITY = 0.6; // px/ms
const DRAG_MIN_SCALE = 0.85;
/** Viewport share the final image may take. */
const MAX_W = 0.9;
const MAX_H = 0.9;
/** Vertical gap between image bottom and caption top. */
const CAPTION_GAP = 14;
/** Spring used to settle motion values (drag release). */
const SPRING = { type: 'spring', stiffness: 300, damping: 30 } as const;

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
}

const rectOf = (el: HTMLElement, radius: number): Rect => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height, radius };
};

/** Fit an image's natural ratio into the free viewport area. */
function finalRect(natural: { w: number; h: number }, captionHeight: number): Rect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxW = vw * MAX_W;
  const maxH = (vh - captionHeight - CAPTION_GAP) * MAX_H;
  const ratio = natural.w / natural.h;
  let width = maxW;
  let height = width / ratio;
  if (height > maxH) {
    height = maxH;
    width = height * ratio;
  }
  return {
    left: (vw - width) / 2,
    top: (vh - captionHeight - CAPTION_GAP - height) / 2,
    width,
    height,
    radius: FINAL_RADIUS,
  };
}

/**
 * Freeze a finished WAAPI animation into inline styles and cancel it, so
 * later inline-style writes (React state, setBox) are not overridden by
 * a fill:'both' animation that never lets go. Falls back to a manual
 * apply() on engines without commitStyles().
 */
function settle(anim: Animation, apply?: () => void): void {
  anim.finished
    .then(() => {
      try {
        anim.commitStyles();
      } catch {
        apply?.();
      }
      anim.cancel();
    })
    .catch(() => apply?.());
}

/**
 * The lightbox overlay. Portal-rendered to document.body at z-80 — a
 * child of <body>, so it never inherits the Projects stacking-scroll
 * transforms. All motion except the drag is hand-rolled with the Web
 * Animations API: LazyMotion's domAnimation feature set has no layout
 * animations, and the global feature set must not change. The drag uses
 * framer-motion motion values bound to `m.div` (no `motion.` component,
 * so LazyMotion strict mode is satisfied).
 *
 * Open flight (FLIP): measure the thumbnail rect — getBoundingClientRect
 * on the button element, which already includes any stacking-scroll
 * scale because transforms affect the returned rect. Start the frame
 * exactly there (same radius), then animate left/top/width/height/
 * border-radius to the centered final rect (the image's natural aspect,
 * capped at 90vw x (90vh - caption)), so the cover crop visibly "opens
 * up" into the whole picture. The thumbnail is visibility:hidden for the
 * flight. The image inside the frame is always object-fit: cover — at
 * the start it shows the same crop as the tile (the cover box is
 * geometrically identical), and as the box grows to the natural ratio
 * the crop dissolves into the full image. The caption is measured at its
 * final width BEFORE the flight, so its reserved height — and therefore
 * the final image rect — is exact; the image never jumps.
 *
 * Close flight: re-measure the thumbnail at close time and fly back; if
 * the thumbnail is off-screen, scale+fade instead. If the image was mid-
 * drag, the flight starts from the dragged, scaled position (the motion
 * values are zeroed in the same tick, so there is no jump). Caption
 * fades out first, then the frame flies, then the backdrop.
 *
 * Drag to dismiss (iOS Photos): pointer/touch drag on the figure moves
 * frame + caption together via motion values (transform only); backdrop
 * opacity falls and the frame scales down toward 0.85 as it moves;
 * release past ~120px or with velocity closes with the fly-back,
 * otherwise it springs back. Horizontal drags navigate the group.
 *
 * Arrow keys / on-screen chevrons / horizontal swipe switch images with
 * a 400ms cubic-bezier(0.28, 0.11, 0.32, 1) transition: the frame
 * re-boxes to the new image's aspect ratio while the two layers
 * crossfade with a 28px directional slide (incoming from the leading
 * side, outgoing toward the trailing side; prev mirrored). The current
 * image's natural size — and the neighbours', preloaded — comes from a
 * src-keyed cache, so the frame always hugs the ratio it is actually
 * showing. Latest navigation wins: the running box animations are
 * sampled and cancelled so the new transition continues from the visual
 * state on screen. Drag offset/scale/backdrop reset on every index
 * change. Under prefers-reduced-motion the box swaps at once and only
 * opacity fades.
 *
 * Under prefers-reduced-motion: no flight — a plain 0.18s fade, no
 * drag-scale coupling.
 */
export default function ImageLightbox({
  request,
  onClose,
}: {
  request: LightboxRequest;
  onClose: () => void;
}) {
  const { items, source } = request;
  const reduced = useReducedMotion();
  const captionId = useId();
  const [index, setIndex] = useState(request.index);
  /** Natural size of every image seen so far, keyed by src — the frame
   *  must hug the CURRENT image's ratio, never the previous one's. */
  const [sizes, setSizes] = useState<Map<string, { w: number; h: number }>>(
    () => new Map(),
  );
  /** srcs with a load in flight, so a state update never double-loads. */
  const loadingRef = useRef(new Set<string>());
  /** Index whose layer was visible at rest before the current nav: the
   *  logical crossfade start (React rewrites the layers' inline opacity
   *  to the NEW targets before this effect gets to read anything). */
  const shownRef = useRef(request.index);

  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  /** True once the open flight has started (it must never replay). */
  const openedRef = useRef(false);
  /** Previous index, to derive navigation direction. */
  const prevIndexRef = useRef(request.index);
  /** Live geometry the drag + close need (set on every flight). */
  const geometryRef = useRef<{ final: Rect; captionH: number }>({
    final: { left: 0, top: 0, width: 0, height: 0, radius: FINAL_RADIUS },
    captionH: 0,
  });
  /** Mirror of the backdrop opacity state for the close keyframes. */
  const backdropOpRef = useRef(1);

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragScale = useMotionValue(1);

  // Drag state lives above the flight effect: every index change resets
  // zoom/pan (a new image never inherits the previous one's offset).
  const [dragging, setDragging] = useState(false);
  const [backdropOp, setBackdropOp] = useState(1);
  const dragState = useRef({ active: false, x0: 0, y0: 0, t0: 0, pointer: 0, axis: '' });
  const dragDist = useRef(0);

  /* ---------------- image load ---------------- */

  // Record a decoded image's natural size (4:3 on error, so a broken
  // file still gets a sane frame). Only genuinely new sizes update the
  // state, which re-runs the layout effect with the size it waited for.
  const rememberSize = useCallback((src: string, img: HTMLImageElement) => {
    const w = img.naturalWidth || 4;
    const h = img.naturalHeight || 3;
    setSizes((prev) => {
      const known = prev.get(src);
      if (known && known.w === w && known.h === h) return prev;
      const next = new Map(prev);
      next.set(src, { w, h });
      return next;
    });
  }, []);

  // Load + record one image, unless it is known or already in flight.
  const load = useCallback(
    (src: string) => {
      if (sizes.has(src) || loadingRef.current.has(src)) return;
      loadingRef.current.add(src);
      const img = new Image();
      const done = () => {
        loadingRef.current.delete(src);
        rememberSize(src, img);
      };
      img.onload = done;
      img.onerror = done;
      img.src = src;
    },
    [sizes, rememberSize],
  );

  // The CURRENT image: its ratio is what the frame must hug, so the
  // open flight and every re-box wait for this (cached on re-open).
  useEffect(() => {
    load(items[index].src);
  }, [items, index, load]);

  // Neighbours are preloaded — and their sizes recorded — so arrow
  // navigation never waits on the network to re-box the frame.
  useEffect(() => {
    [index - 1, index + 1].forEach((i) => {
      const item = items[i];
      if (item) load(item.src);
    });
  }, [items, index, load]);

  /* ---------------- scroll lock ---------------- */

  // Lock without layout shift: compensate the scrollbar width, keep the
  // scroll position, restore everything on unmount.
  useEffect(() => {
    const { body, documentElement: html } = document;
    const scrollbar = window.innerWidth - html.clientWidth;
    const scrollY = window.scrollY;
    const scrollX = window.scrollX;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.paddingRight = '';
      window.scrollTo(scrollX, scrollY);
    };
  }, []);

  /* ---------------- close ---------------- */

  const [closing, setClosing] = useState(false);

  useEffect(() => {
    closingRef.current = closing;
  }, [closing]);

  const closeFlight = useCallback(
    (withFly: boolean) => {
      if (closingRef.current) return;
      closingRef.current = true;
      setClosing(true);

      const frame = frameRef.current;
      const backdrop = backdropRef.current;
      const caption = captionRef.current;
      const finish = () => onClose();

      if (!frame || !backdrop || !caption) {
        finish();
        return;
      }

      if (reduced || !withFly) {
        const a = frame.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: reduced ? 180 : 240,
          easing: 'ease-in',
          fill: 'both',
        });
        caption.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 120,
          easing: 'ease-in',
          fill: 'both',
        });
        const b = backdrop.animate(
          [{ opacity: backdropOpRef.current }, { opacity: 0 }],
          { duration: reduced ? 180 : 240, easing: 'ease-in', fill: 'both' },
        );
        Promise.all([a.finished, b.finished]).then(finish).catch(finish);
        return;
      }

      // Caption fades out first …
      caption.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 140,
        easing: 'ease-in',
        fill: 'both',
      });

      // … then the frame flies back into the thumbnail's CURRENT rect.
      // If the image was mid-drag, the flight must start from where it
      // is VISUALLY (dragged + scaled): zero the motion values and bake
      // the drag into the start rect, all in this tick — no jump.
      const dx = dragX.get();
      const dy = dragY.get();
      const sc = dragScale.get();
      dragX.set(0);
      dragY.set(0);
      dragScale.set(1);

      const target = rectOf(source, thumbRadius(source));
      const onScreen =
        target.top < window.innerHeight &&
        target.top + target.height > 0 &&
        target.left < window.innerWidth &&
        target.left + target.width > 0;

      // A nav re-box may still be running: sample the frame's current
      // box first — the close must continue from what is ON SCREEN, not
      // from the destination — then drop every box animation so the
      // close flight owns the box outright.
      const midNav = frame.getAnimations().some(isBoxAnim);
      const final = midNav ? localBox(frame, FINAL_RADIUS) : geometryRef.current.final;
      cancelBoxAnims(frame);
      cancelBoxAnims(caption);
      // Visual rect of `final` under translate(dx, dy) scale(sc) with
      // origin at the viewport centre (the figure's transform-origin).
      const cx0 = window.innerWidth / 2;
      const cy0 = window.innerHeight / 2;
      const fcx = final.left + final.width / 2;
      const fcy = final.top + final.height / 2;
      const from: Rect = {
        left: (fcx - cx0) * sc + cx0 + dx - (final.width * sc) / 2,
        top: (fcy - cy0) * sc + cy0 + dy - (final.height * sc) / 2,
        width: final.width * sc,
        height: final.height * sc,
        radius: FINAL_RADIUS,
      };

      const fly = frame.animate(
        [boxKeyframes(from), onScreen ? boxKeyframes(target) : boxKeyframesShrunk(from)],
        { duration: CLOSE_MS, easing: EASE, fill: 'both' },
      );
      frame.animate(
        [
          { borderRadius: `${from.radius}px` },
          { borderRadius: onScreen ? `${target.radius}px` : '12px' },
        ],
        { duration: CLOSE_MS, easing: EASE, fill: 'both' },
      );
      const fade = backdrop.animate(
        [{ opacity: backdropOpRef.current }, { opacity: 0 }],
        { duration: CLOSE_MS, easing: 'ease-in', fill: 'both' },
      );
      if (!onScreen) {
        frame.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: CLOSE_MS * 0.7,
          easing: 'ease-in',
          fill: 'both',
        });
      }

      // The thumbnail must stay hidden until the flight lands on it;
      // restore it the moment it does (also restored on unmount below).
      source.style.visibility = 'hidden';
      Promise.all([fly.finished, fade.finished])
        .then(() => {
          source.style.visibility = '';
          finish();
        })
        .catch(() => {
          source.style.visibility = '';
          finish();
        });
    },
    [onClose, reduced, source, dragX, dragY, dragScale],
  );

  const startClose = useCallback(() => {
    closeFlight(true);
  }, [closeFlight]);

  /* ---------------- focus trap + page inert ---------------- */

  // The rest of the page becomes inert; focus is trapped inside the
  // dialog and returned to the originating thumbnail on close.
  useEffect(() => {
    const root = rootRef.current;
    const app = document.getElementById('root');
    if (!root) return undefined;

    const restoreFocus = source;
    if (app && 'inert' in app) app.inert = true;

    const focusables = () =>
      Array.from(
        root.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute('disabled'));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        startClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey && (active === first || !root.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    closeBtnRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (app && 'inert' in app) app.inert = false;
      // Un-inert the page BEFORE moving focus back, or the browser
      // refuses to focus an inert element.
      restoreFocus?.focus();
    };
  }, [startClose, source]);

  /* ---------------- navigation ---------------- */

  const navigate = useCallback(
    (dir: number) => {
      if (closingRef.current) return;
      setIndex((cur) => {
        const next = cur + dir;
        if (next < 0 || next >= items.length) return cur;
        return next;
      });
    },
    [items.length],
  );

  // Arrow keys (the trap handles Tab + Escape).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        navigate(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        navigate(-1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate]);

  /* ---------------- open flight + navigation crossfade ---------------- */

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const backdrop = backdropRef.current;
    const caption = captionRef.current;
    if (!frame || !backdrop || !caption) return;

    // The frame hugs the CURRENT image's natural ratio — never the
    // previous one's. Wait until this image's size is known: the loader
    // records it and `sizes` re-runs this effect.
    const size = sizes.get(items[index].src);
    if (!size) return;

    const dir = index - prevIndexRef.current;

    /* ---- first arrival of the image: the shared-element open flight ---- */
    if (!openedRef.current) {
      openedRef.current = true;
      prevIndexRef.current = index;
      shownRef.current = index;

      // Measure the caption at its FINAL width before the flight, so
      // the reserved height — and therefore the final image rect — is
      // exact from the first frame; the image never jumps.
      const vw = window.innerWidth;
      const provisional = finalRect(size, 0);
      caption.style.width = `${Math.min(provisional.width, vw * MAX_W)}px`;
      const captionH = Math.min(caption.offsetHeight, window.innerHeight * 0.28);
      const to = finalRect(size, captionH);
      geometryRef.current = { final: to, captionH };

      const from = rectOf(source, thumbRadius(source));

      setBox(frame, from);
      placeCaption(caption, to);

      // Hide the thumbnail for the flight — the overlay IS it now.
      source.style.visibility = 'hidden';
      const restoreThumb = () => {
        source.style.visibility = '';
      };

      if (reduced) {
        setBox(frame, to);
        settle(
          frame.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 180,
            easing: 'ease-out',
            fill: 'both',
          }),
        );
        settle(
          caption.animate(
            [
              { opacity: 0, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 180, easing: 'ease-out', fill: 'both' },
          ),
        );
        settle(
          backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 180,
            easing: 'ease-out',
            fill: 'both',
          }),
        );
        restoreThumb();
        return () => restoreThumb();
      }

      const flight = frame.animate([boxKeyframes(from), boxKeyframes(to)], {
        duration: OPEN_MS,
        easing: EASE,
        fill: 'both',
      });
      settle(flight);
      // Radius needs its own timeline (border-radius interpolates fine
      // but keeps the shorthand stable when animated separately).
      settle(
        frame.animate(
          [{ borderRadius: `${from.radius}px` }, { borderRadius: `${to.radius}px` }],
          { duration: OPEN_MS, easing: EASE, fill: 'both' },
        ),
      );
      settle(
        backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: OPEN_MS,
          easing: 'ease-out',
          fill: 'both',
        }),
      );
      settle(
        caption.animate(
          [
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 0, transform: 'translateY(8px)', offset: CAPTION_DELAY_FACTOR },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: OPEN_MS, easing: 'ease-out', fill: 'both' },
        ),
      );

      flight.finished.then(restoreThumb).catch(restoreThumb);
      // Safety net: if the tab was hidden mid-flight the animation can
      // stall past its own finish promise; never leave the thumbnail
      // hidden forever.
      window.setTimeout(restoreThumb, OPEN_MS + 400);

      return () => restoreThumb();
    }

    /* ---- navigation: crossfade + re-box, no new FLIP ---- */
    if (dir === 0) return;
    prevIndexRef.current = index;

    // Latest click wins: sample where the frame and caption ARE right
    // now — in the figure's own coordinates, so the drag transform on
    // the figure never leaks into the keyframes — then cancel every
    // running BOX animation so the new transition owns the box from
    // that visual state (no pop, no stale fill). Opacity/transform
    // animations (the open flight's caption fade) keep running.
    const fromBox = localBox(frame, FINAL_RADIUS);
    const fromCaption = localBox(caption, 0);
    cancelBoxAnims(frame);
    cancelBoxAnims(caption);

    // Reset zoom/pan: a new image never inherits the previous one's
    // drag offset, scale or dimmed backdrop.
    dragX.set(0);
    dragY.set(0);
    dragScale.set(1);
    if (backdropOpRef.current !== 1) {
      backdropOpRef.current = 1;
      setBackdropOp(1);
    }
    if (dragState.current.active) {
      dragState.current.active = false;
      setDragging(false);
    }

    // The caption text changed with the image — re-measure its height
    // at the current width, then re-fit the frame to the NEW ratio.
    const { final: prev } = geometryRef.current;
    caption.style.width = `${prev.width}px`;
    const captionH = Math.min(caption.offsetHeight, window.innerHeight * 0.28);
    const to = finalRect(size, captionH);
    geometryRef.current = { final: to, captionH };

    if (reduced) {
      // Reduced motion: the box swaps at once, only opacity fades.
      setBox(frame, to);
      placeCaption(caption, to);
    } else {
      settle(
        frame.animate([boxKeyframes(fromBox), boxKeyframes(to)], {
          duration: NAV_MS,
          easing: NAV_EASE,
          fill: 'both',
        }),
      );
      placeCaption(caption, to);
      settle(
        caption.animate([captionBoxRaw(fromCaption), captionBox(to)], {
          duration: NAV_MS,
          easing: NAV_EASE,
          fill: 'both',
        }),
      );
    }

    // Crossfade: the incoming layer enters from the leading side
    // (+28px for next, -28px for prev → it slides toward rest), the
    // outgoing one leaves toward the trailing side — all on the same
    // 400ms curve as the re-box, so frame and picture move as one.
    // Each layer continues from its current visual state, so a rapid
    // second click takes over cleanly (latest navigation wins).
    const prevShown = shownRef.current;
    frame.querySelectorAll<HTMLImageElement>('.lb-layer').forEach((layer) => {
      const i = Number(layer.dataset.index);
      const active = i === index;
      const running = layer.getAnimations();
      let fromOpacity: number;
      let fromTransform: string;
      if (running.length > 0) {
        // Mid-flight takeover: pick up exactly where it visually is.
        const now = getComputedStyle(layer);
        fromOpacity = Number.parseFloat(now.opacity) || 0;
        fromTransform =
          now.transform && now.transform !== 'none'
            ? now.transform
            : `translateX(${active ? dir * SLIDE_PX : 0}px)`;
        running.forEach((a) => a.cancel());
      } else {
        // React already rewrote the inline opacity to the NEW targets,
        // so the resting truth is logical: the previously shown layer
        // was visible at translateX(0), every other one was hidden.
        const wasShown = i === prevShown;
        fromOpacity = wasShown ? 1 : 0;
        fromTransform = wasShown
          ? 'translateX(0px)'
          : `translateX(${dir * SLIDE_PX}px)`;
      }

      const keyframes: Keyframe[] = reduced
        ? [{ opacity: fromOpacity }, { opacity: active ? 1 : 0 }]
        : [
            { opacity: fromOpacity, transform: fromTransform },
            {
              opacity: active ? 1 : 0,
              transform: `translateX(${active ? 0 : -dir * SLIDE_PX}px)`,
            },
          ];

      settle(
        layer.animate(keyframes, {
          duration: reduced ? NAV_FADE_MS : NAV_MS,
          easing: reduced ? 'ease-out' : NAV_EASE,
          fill: 'both',
        }),
      );
    });
    shownRef.current = index;
  }, [
    index,
    items,
    reduced,
    source,
    sizes,
    dragX,
    dragY,
    dragScale,
    dragState,
    setDragging,
    setBackdropOp,
  ]);

  /* ---------------- drag to dismiss ---------------- */

  // Pointer handlers on the figure (touch-action: none in CSS).
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('button')) return; // arrows/close stay clickable
    if (closingRef.current) return;
    dragState.current = {
      active: true,
      x0: event.clientX,
      y0: event.clientY,
      t0: performance.now(),
      pointer: event.pointerId,
      axis: '',
    };
    dragDist.current = 0;
    setDragging(true);
    figureRef.current?.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const st = dragState.current;
    if (!st.active || event.pointerId !== st.pointer) return;
    const dx = event.clientX - st.x0;
    const dy = event.clientY - st.y0;

    // Lock to whichever axis wins first (swipe navigation vs dismiss).
    if (!st.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      st.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    if (st.axis === 'x') {
      dragX.set(dx);
      dragY.set(0);
      dragScale.set(1);
      dragDist.current = 0;
      if (backdropOpRef.current !== 1) {
        backdropOpRef.current = 1;
        setBackdropOp(1);
      }
      return;
    }

    dragX.set(0);
    dragY.set(dy);
    dragDist.current = Math.abs(dy);
    const progress = Math.min(1, dragDist.current / DRAG_CLOSE_DISTANCE);
    const nextOp = Math.max(0.4, 1 - 0.6 * progress);
    if (Math.abs(nextOp - backdropOpRef.current) > 0.02) {
      backdropOpRef.current = nextOp;
      setBackdropOp(nextOp);
    }
    // The image scales down toward 0.85 as it moves (iOS Photos), except
    // under reduced motion (no drag-scale coupling).
    dragScale.set(reduced ? 1 : 1 - (1 - DRAG_MIN_SCALE) * progress);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const st = dragState.current;
    if (!st.active || event.pointerId !== st.pointer) return;
    st.active = false;
    setDragging(false);
    figureRef.current?.releasePointerCapture?.(st.pointer);

    if (st.axis === 'x') {
      const dx = event.clientX - st.x0;
      const dt = Math.max(1, performance.now() - st.t0);
      const vx = dx / dt;
      if (dx < -40 || vx < -0.5) navigate(1);
      else if (dx > 40 || vx > 0.5) navigate(-1);
      animateBack();
      return;
    }

    const dy = event.clientY - st.y0;
    const dt = Math.max(1, performance.now() - st.t0);
    const vy = dy / dt;
    if (dragDist.current >= DRAG_CLOSE_DISTANCE || Math.abs(vy) >= DRAG_CLOSE_VELOCITY) {
      closeFlight(true);
    } else {
      animateBack();
    }
  };

  const animateBack = () => {
    if (backdropOpRef.current !== 1) {
      backdropOpRef.current = 1;
      setBackdropOp(1);
    }
    animate(dragX, 0, SPRING);
    animate(dragY, 0, SPRING);
    animate(dragScale, 1, SPRING);
  };

  /* ---------------- render ---------------- */

  const current = items[index];
  const multi = items.length > 1;

  return createPortal(
    <div ref={rootRef} className="lb-root">
      <div
        ref={backdropRef}
        className="lb-backdrop"
        style={{ opacity: backdropOp }}
        onClick={startClose}
      />
      <m.div
        ref={figureRef}
        className="lb-figure"
        data-dragging={dragging}
        style={{ x: dragX, y: dragY, scale: dragScale }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          ref={frameRef}
          className="lb-frame"
          role="dialog"
          aria-modal="true"
          aria-labelledby={captionId}
        >
          {items.map((item, i) => (
            <img
              key={item.src}
              src={item.src}
              alt={item.title}
              data-index={i}
              className="lb-layer"
              style={{ opacity: i === index ? 1 : 0 }}
            />
          ))}
        </div>

        <div ref={captionRef} className="lb-caption" style={{ opacity: 0 }}>
          <p className="lb-caption-title" id={captionId}>
            {current.title}
          </p>
          <p className="lb-caption-desc">{current.description}</p>
        </div>

        {multi && (
          <>
            <button
              type="button"
              className="lb-btn lb-arrow--prev"
              aria-label="Previous image"
              onClick={() => navigate(-1)}
            >
              <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="lb-btn lb-arrow--next"
              aria-label="Next image"
              onClick={() => navigate(1)}
            >
              <ChevronRight size={20} strokeWidth={2} aria-hidden="true" />
            </button>
          </>
        )}

        <div className="lb-topbar">
          {multi && (
            <span className="lb-counter">
              {index + 1} / {items.length}
            </span>
          )}
          <button
            ref={closeBtnRef}
            type="button"
            className="lb-btn"
            aria-label="Close"
            onClick={startClose}
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </m.div>
    </div>,
    document.body,
  );
}

/* ---------------- helpers ---------------- */

/** The thumbnail's border radius, read from computed style. */
function thumbRadius(el: HTMLElement): number {
  const value = getComputedStyle(el).borderRadius;
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

function setBox(el: HTMLElement, r: Rect): void {
  el.style.left = `${r.left}px`;
  el.style.top = `${r.top}px`;
  el.style.width = `${r.width}px`;
  el.style.height = `${r.height}px`;
  el.style.borderRadius = `${r.radius}px`;
}

function boxKeyframes(r: Rect): Keyframe {
  return {
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
  };
}

function boxKeyframesShrunk(r: Rect): Keyframe {
  return {
    left: `${r.left + r.width / 2}px`,
    top: `${r.top + r.height / 2}px`,
    width: '0px',
    height: '0px',
  };
}

/** An element's box in the figure's own coordinate space: offset*
 *  ignores the figure's drag transform while reflecting any running box
 *  animation — exactly the space the box keyframes are written in. */
function localBox(el: HTMLElement, radius: number): Rect {
  return {
    left: el.offsetLeft,
    top: el.offsetTop,
    width: el.offsetWidth,
    height: el.offsetHeight,
    radius,
  };
}

/** True for the WAAPI animations that move an element's box. */
function isBoxAnim(a: Animation): boolean {
  const effect = a.effect;
  if (!(effect instanceof KeyframeEffect)) return false;
  try {
    return effect.getKeyframes().some((k) => 'left' in k || 'width' in k);
  } catch {
    return false;
  }
}

/** Cancel only the box animations (left/top/width/height), leaving the
 *  element's opacity/transform animations — the open flight's caption
 *  fade and frame fade-in — running. */
function cancelBoxAnims(el: HTMLElement): void {
  el.getAnimations().forEach((a) => {
    if (isBoxAnim(a)) a.cancel();
  });
}

/** The caption's own box (no gap offset) as a keyframe: where a new
 *  transition picks up from after the running one was cancelled. */
function captionBoxRaw(r: Rect): Keyframe {
  return {
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
  };
}

/** The caption's box: under the frame's bottom edge, as wide as it. */
function captionBox(to: Rect): { left: string; top: string; width: string } {
  return {
    left: `${to.left}px`,
    top: `${to.top + to.height + CAPTION_GAP}px`,
    width: `${to.width}px`,
  };
}

/** Position the caption under the final frame rect. */
function placeCaption(caption: HTMLElement, to: Rect): void {
  const box = captionBox(to);
  caption.style.left = box.left;
  caption.style.top = box.top;
  caption.style.width = box.width;
}
