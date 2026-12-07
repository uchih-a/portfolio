import { Fragment, useLayoutEffect, useMemo, useRef } from 'react';
import { createRef } from 'react';
import { projects } from '../../../data/projects';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import FadeIn from '../../ui/FadeIn';
import SectionHeading from '../../ui/SectionHeading';
import { FlowCard, StackingCard } from './ProjectCard';

/** Sticky-header offset the cards pin under (top-24 / md:top-32). */
const headerOffset = (): number =>
  window.matchMedia('(min-width: 768px)').matches ? 128 : 96;

/** Gap kept below a pinned card so its bottom stays fully in view. */
const BOTTOM_GAP = 24;

/** Dwell space after each pinned card before the next covers it (25-40vh). */
const DWELL_STYLE = { height: 'clamp(160px, 30vh, 420px)' } as const;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

/**
 * Projects section: a dark sheet with rounded top corners pulled up
 * under the hero, a big gradient "Projects" heading and three cards.
 *
 * >= 640px the cards play the sticky-stacking effect:
 *  - every card's wrapper is sticky inside one tall container, so the
 *    following card scrolls over it;
 *  - each card's real height is measured (ResizeObserver) and the sticky
 *    top is set to min(headerOffset, viewportHeight - cardHeight -
 *    bottomGap), so a card taller than the viewport scrolls fully into
 *    view before it pins — the whole card, bottom links and stack tags
 *    included, is on screen before the next card starts covering it;
 *  - a dwell spacer (about 30vh) after each pinned card keeps the card
 *    alone on screen before the next one begins to cover it;
 *  - the pinned card's scale-down/dim starts only once the next card
 *    actually begins to overlap it, tied to the next card's own scroll
 *    position (its layout position — sticky is visual-only, so
 *    offsetTop keeps tracking it linearly), eased, transform/opacity
 *    only: no jumps, no layout shift;
 *  - under prefers-reduced-motion the sticky layout stays but the scale
 *    and dim are skipped entirely.
 *
 * Below 640px sticky stacking is disabled (it clips tall content on
 * small screens) and plain stacked cards fade in instead.
 */
export default function Projects() {
  const canStack = useMediaQuery('(min-width: 640px)');
  const reduced = useReducedMotion();

  const container = useRef<HTMLDivElement>(null);
  const wrapRefList = useMemo(
    () => projects.map(() => createRef<HTMLDivElement>()),
    [],
  );
  const cardRefList = useMemo(
    () => projects.map(() => createRef<HTMLDivElement>()),
    [],
  );

  useLayoutEffect(() => {
    if (!canStack) return undefined;

    const wraps = wrapRefList.map((ref) => ref.current);
    const cards = cardRefList.map((ref) => ref.current);
    const geometry: { top: number; height: number }[] = [];

    /* Measure: real card heights (ResizeObserver) -> sticky tops.
     * A card taller than the viewport gets a lower (or negative) top so
     * it scrolls fully into view before pinning. */
    const measure = () => {
      const vh = window.innerHeight;
      for (let i = 0; i < wraps.length; i += 1) {
        const wrap = wraps[i];
        if (!wrap) continue;
        const height = wrap.offsetHeight;
        // May be negative on purpose: a card taller than the viewport
        // pins lower, so its bottom still lands gap-above the fold and
        // it has scrolled fully past before the next card covers it.
        const top = Math.min(headerOffset(), vh - height - BOTTOM_GAP);
        wrap.style.top = `${top}px`;
        geometry[i] = { top, height };
      }
      apply();
    };

    /* Drive: scale/dim card i from card i+1's own scroll position.
     * Overlap begins when the next card's content top reaches this
     * card's pinned bottom, and completes when the next card pins. */
    const apply = () => {
      const root = container.current;
      if (!root) return;
      const rootPageY = root.getBoundingClientRect().top + window.scrollY;

      // Nothing ever covers the last card: keep it untouched.
      const last = cards[cards.length - 1];
      if (last) {
        last.style.transform = '';
        last.style.opacity = '';
      }

      if (reduced) {
        for (let i = 0; i < cards.length - 1; i += 1) {
          const card = cards[i];
          if (card) {
            card.style.transform = '';
            card.style.opacity = '';
          }
        }
        return;
      }

      for (let i = 0; i < cards.length - 1; i += 1) {
        const card = cards[i];
        const nextWrap = wraps[i + 1];
        const cur = geometry[i];
        const next = geometry[i + 1];
        if (!card || !nextWrap || !cur || !next) continue;

        // The next wrapper's layout position (sticky is visual-only, so
        // offsetTop keeps tracking the flow position linearly).
        const nextTopViewport = rootPageY + nextWrap.offsetTop - window.scrollY;
        const padNext = (i + 1) * 28;

        // Overlap begins: the next card's content reaches this card's
        // pinned bottom (wrapper top + wrapper height, padding included).
        const yOv = cur.top + cur.height - padNext;
        // Overlap completes: the next card pins (its wrapper top freezes).
        const yPin = next.top;

        const t = clamp01((yOv - nextTopViewport) / (yOv - yPin));
        const e = easeOutCubic(t);
        const targetScale = 1 - (cards.length - 1 - i) * 0.03;
        card.style.transform = `scale(${(1 - (1 - targetScale) * e).toFixed(4)})`;
        card.style.opacity = (1 - 0.45 * e).toFixed(3);
      }
    };

    measure();

    const ro = new ResizeObserver(measure);
    wraps.forEach((wrap) => wrap && ro.observe(wrap));
    window.addEventListener('resize', measure);

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        apply();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      ro.disconnect();
      // Leave no inline transforms behind when the mode flips.
      cards.forEach((card) => {
        if (card) {
          card.style.transform = '';
          card.style.opacity = '';
        }
      });
    };
  }, [canStack, reduced, wrapRefList, cardRefList]);

  return (
    <section
      id="projects"
      aria-label="Selected projects"
      className="relative z-10 -mt-10 rounded-t-[40px] bg-bg px-5 pb-24 pt-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 md:-mt-14 md:rounded-t-[60px] md:px-10 md:pt-24"
    >
      <FadeIn y={40}>
        <SectionHeading title="Projects" className="text-center" />
      </FadeIn>

      <div ref={container} className={canStack ? 'relative' : 'space-y-8 sm:space-y-10'}>
        {projects.map((project, index) =>
          canStack ? (
            <Fragment key={project.id}>
              <StackingCard
                project={project}
                index={index}
                wrapRef={wrapRefList[index]}
                cardRef={cardRefList[index]}
              />
              {/* Dwell spacer: keeps the pinned card alone on screen
                  before the next card begins to cover it. */}
              {index < projects.length - 1 && (
                <div aria-hidden="true" style={DWELL_STYLE} />
              )}
            </Fragment>
          ) : (
            <FlowCard key={project.id} project={project} index={index} />
          ),
        )}
      </div>
    </section>
  );
}
