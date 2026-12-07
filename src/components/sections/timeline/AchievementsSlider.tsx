import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, SyntheticEvent } from 'react';
import { Award, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { achievementRows } from '../../../data/achievements';
import type { AchievementCard, AchievementRow } from '../../../data/achievements';
import { media } from '../../../data/media';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import FadeIn from '../../ui/FadeIn';

/** Hide a broken image in place — a missing logo never breaks the layout. */
const hideBrokenImage = (event: SyntheticEvent<HTMLImageElement>): void => {
  event.currentTarget.style.display = 'none';
};

/**
 * Two labelled rows of scroll-snap cards ("Certificates" and
 * "Achievements"), each its own independent slider.
 *
 * Card anatomy (from the Feedback-Slider reference): a large
 * decorative quotation mark, the explanation text, and — pinned to the
 * card's bottom via margin-top:auto so every card's bottom blocks
 * align on the same baseline — a circular logo, the bold name and a
 * small muted one-line description. All cards in a row share equal
 * height (grid stretch).
 *
 * The rows are native scroll-snap tracks (drag/swipe on touch, arrow
 * keys when focused, a peek of the next card) with small round
 * prev/next arrow buttons underneath — disabled at the ends, keyboard
 * accessible, and hidden entirely when everything fits. Roughly one
 * card on mobile, two on tablet, three on desktop.
 */
export default function AchievementsSlider() {
  return (
    <div className="ach">
      {achievementRows.map((row) => (
        <AchievementsRow key={row.id} row={row} />
      ))}
    </div>
  );
}

/** One labelled row: its own independent slider with its own arrows. */
function AchievementsRow({ row }: { row: AchievementRow }) {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLUListElement>(null);

  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [fits, setFits] = useState(false);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    /* Tolerances absorb the track's own horizontal padding, which the
     * snap port offsets by a few pixels at both ends. */
    setFits(max <= 4);
    setAtStart(track.scrollLeft <= 4);
    setAtEnd(track.scrollLeft >= max - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    update();
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    // Re-measure whenever this row's box changes. ResizeObserver fires
    // when the Journey reveal grows its clip (grid 0fr -> 1fr), so the
    // arrows' disabled/hidden state is recomputed the moment the row
    // is uncovered; the track itself is observed for every other resize.
    const ro = new ResizeObserver(update);
    ro.observe(track);
    const clip = track.closest<HTMLElement>('.jr-inner');
    if (clip) ro.observe(clip);
    return () => {
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      ro.disconnect();
    };
  }, [update]);

  const scrollTo = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>('.ac-card');
    const step = card ? card.offsetWidth + 16 : track.clientWidth * 0.8;
    track.scrollBy({ left: dir * step, behavior: reduced ? 'auto' : 'smooth' });
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollTo(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollTo(-1);
    }
  };

  return (
    <div className="ach-row">
      <FadeIn y={24}>
        <h3 className="ac-row-label">{row.label}</h3>
        {row.note && <p className="ac-note">{row.note}</p>}
      </FadeIn>

      <FadeIn y={24} delay={0.08}>
        <ul
          ref={trackRef}
          className="ac-track"
          tabIndex={0}
          aria-label={`${row.label} list`}
          onKeyDown={onKeyDown}
        >
          {row.items.map((item) => (
            <AchievementItem key={item.id} item={item} />
          ))}
        </ul>
      </FadeIn>

      {/* Small round prev/next arrows under the row (hidden when the
          whole row fits). */}
      <div className="ac-arrows" data-hidden={fits ? 'true' : 'false'}>
        <button
          type="button"
          className="ac-arrow"
          aria-label={`Scroll ${row.label.toLowerCase()} left`}
          disabled={atStart}
          onClick={() => scrollTo(-1)}
        >
          <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="ac-arrow"
          aria-label={`Scroll ${row.label.toLowerCase()} right`}
          disabled={atEnd}
          onClick={() => scrollTo(1)}
        >
          <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** One card: quote mark, explanation, bottom-aligned logo + name. */
function AchievementItem({ item }: { item: AchievementCard }) {
  return (
    <li className="ac-card">
      <div className="ac-card-in">
        <Quote className="ac-quote" size={36} strokeWidth={1.5} aria-hidden="true" />
        <p className="ac-text">{item.explanation}</p>
        <div className="ac-foot">
          <span className="ac-logo-circle">
            {item.logo ? (
              <img
                src={media(item.logo)}
                alt=""
                loading="lazy"
                decoding="async"
                onError={hideBrokenImage}
              />
            ) : (
              /* No logo asset for this entry (e.g. Cisco): a neutral
               * mark in the same circle keeps every footer aligned. */
              <Award
                className="ac-logo-fallback"
                size={20}
                strokeWidth={1.6}
                aria-hidden="true"
              />
            )}
          </span>
          <div className="min-w-0">
            <p className="ac-name">{item.name}</p>
            <p className="ac-desc">{item.description}</p>
          </div>
        </div>
      </div>
    </li>
  );
}
