import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { m, useScroll } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { timeline } from '../../../data/timeline';
import type { TimelineEntry } from '../../../data/timeline';
import { imageDims, media } from '../../../data/media';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { cn } from '../../../lib/cn';
import FadeIn from '../../ui/FadeIn';
import SectionHeading from '../../ui/SectionHeading';
import AchievementsPanel from './AchievementsPanel';
import './timeline.css';

/** Hide a broken image in place — a missing logo never breaks the layout. */
const hideBrokenImage = (event: SyntheticEvent<HTMLImageElement>): void => {
  event.currentTarget.style.display = 'none';
};

/**
 * The journey section (replaces the old Timeline and the removed
 * /journey page): four minimal timeline entries on top — school,
 * university, the AMPATH attachment, the MTRH attachment — and the
 * achievements area below (the two-row cards slider, or the same data
 * as a TypeScript object behind the Cards / Code toggle).
 *
 * The section is a dark sheet: the page background with the Projects
 * sheet's rounded, slightly overlapping top edge. Inks are light on
 * dark, cards sit on a slightly lifted surface and the organisation
 * logos are lifted off the page by a white drop-shadow (no blend modes).
 *
 * Timeline: a thin vertical spine draws itself with the scroll, a
 * glowing dot marks each entry, and entries alternate sides — the
 * gradient date pill + the entry's logo on one side, the dark card
 * (title, bracket tag, one-line summary, faint logo watermark) on the
 * other. Mobile collapses to a single column with the spine on the
 * left. Under prefers-reduced-motion the spine renders fully drawn and
 * every entrance loses its slide.
 *
 * Below the timeline one toggle reveals the certificates + achievements
 * panel (hidden by default): a real <button> with aria-expanded /
 * aria-controls over a grid 0fr -> 1fr clip, its blocks fading in with
 * a short stagger (see .journey-reveal in timeline.css). Collapsed
 * content is inert so nothing hidden can take focus.
 */
export default function Journey() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);
  const panelId = useId();
  const innerRef = useRef<HTMLDivElement>(null);
  /** True once the panel has been opened (mount has no close to wait for). */
  const openedRef = useRef(false);
  const inertTimer = useRef(0);

  // The collapsed panel is inert so its controls (tabs, arrows, cards)
  // can never take focus while hidden: immediately on mount, and only
  // after the close animation has finished once it has been opened —
  // focus must not jump mid-transition.
  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner || !('inert' in inner)) return undefined;
    if (revealed) {
      openedRef.current = true;
      window.clearTimeout(inertTimer.current);
      inner.inert = false;
      return undefined;
    }
    if (!openedRef.current) {
      inner.inert = true;
      return undefined;
    }
    inertTimer.current = window.setTimeout(() => {
      inner.inert = true;
    }, reduced ? 200 : 400);
    return () => window.clearTimeout(inertTimer.current);
  }, [revealed, reduced]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.75', 'end 0.5'],
  });

  return (
    <section
      id="journey"
      aria-label="My journey"
      ref={sectionRef}
      className="relative z-10 -mt-10 rounded-t-[40px] bg-bg px-5 pb-24 pt-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 sm:pb-28 sm:pt-24 md:-mt-14 md:rounded-t-[60px] md:px-10 md:pb-32 md:pt-28"
    >
      {/* Legacy anchor: the section replaced the old #timeline. */}
      <span id="timeline" aria-hidden="true" />

      <FadeIn y={40}>
        <SectionHeading title="Journey" className="text-center" />
      </FadeIn>

      <div className="mx-auto max-w-6xl">
        <ol className="tl-list" aria-label="Education and attachments timeline">
          <m.div
            aria-hidden="true"
            className="tl-line"
            style={{ scaleY: reduced ? 1 : scrollYProgress }}
          />
          {timeline.map((entry, index) => (
            <TimelineItem key={entry.id} entry={entry} index={index} />
          ))}
        </ol>

        {/* One toggle reveals BOTH certificates and achievements
            (hidden by default): a real button with aria-expanded /
            aria-controls over the grid 0fr -> 1fr clip. */}
        <div className="journey-reveal" data-open={revealed ? 'true' : 'false'}>
          <button
            type="button"
            className="jr-toggle"
            aria-expanded={revealed}
            aria-controls={panelId}
            onClick={() => setRevealed((was) => !was)}
          >
            {revealed ? 'Hide' : 'Show'} certificates &amp; achievements
            <ChevronDown
              className="jr-chevron"
              size={18}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>

          <div className="jr-clip" id={panelId}>
            <div className="jr-inner" ref={innerRef}>
              <AchievementsPanel />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One alternating timeline entry. */
function TimelineItem({
  entry,
  index,
}: {
  entry: TimelineEntry;
  index: number;
}) {
  const logoLeft = index % 2 === 0;
  const fromSide = logoLeft ? -40 : 40;
  const fromOpposite = logoLeft ? 40 : -40;

  return (
    <li
      className={cn(
        'tl-item',
        logoLeft ? 'tl-item--logo-left' : 'tl-item--logo-right',
      )}
    >
      <span className="tl-dot" aria-hidden="true" />

      {/* Pill + logo on one side of the spine. */}
      <FadeIn x={fromSide} y={0} className="tl-side tl-side--logo">
        <img
          className="tl-logo"
          src={media(entry.logo)}
          alt=""
          width={imageDims(entry.logo)?.w}
          height={imageDims(entry.logo)?.h}
          loading="lazy"
          decoding="async"
          onError={hideBrokenImage}
        />
        <span className="tl-pill">{entry.dates}</span>
      </FadeIn>

      {/* Dark card on the other side. */}
      <FadeIn x={fromOpposite} y={0} className="tl-side tl-side--card">
        <article className="tl-card">
          <h3 className="tl-title">
            {entry.title} <span className="tl-tag">[{entry.tag}]</span>
          </h3>
          <p className="tl-summary">{entry.summary}</p>
          <img
            className="tl-mark"
            src={media(entry.logo)}
            alt=""
            width={imageDims(entry.logo)?.w}
            height={imageDims(entry.logo)?.h}
            loading="lazy"
            decoding="async"
            onError={hideBrokenImage}
          />
        </article>
      </FadeIn>
    </li>
  );
}
