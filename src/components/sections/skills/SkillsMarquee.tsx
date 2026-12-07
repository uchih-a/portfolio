import { useEffect, useRef } from 'react';
import { frameworksTools, languages } from '../../../data/skills';
import type { Skill } from '../../../data/skills';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { skillIcon } from './skillIcons';
import './skills.css';

/** Scroll-link factor (Jack's computeMarqueeOffset uses 0.3). */
const FACTOR = 0.3;
/** Jack's -200px phase offset, kept so row 1 starts mid-tile. */
const PHASE = 200;
/** How many copies of each row make the endless seam (Jack triples). */
const COPIES = 3;

/**
 * The skills marquee between the hero and Projects: two rows of tiles
 * scroll-linked to the page scroll (not a fixed-time CSS loop), moving
 * in opposite directions — row 1 (languages) right as you scroll down,
 * row 2 (frameworks & tools) left.
 *
 * Mechanism (ported from Jack's MarqueeSection + computeMarqueeOffset):
 *   offset = (scrollY - sectionTop + windowHeight) * 0.3
 *   row 1: translate3d(offset - 200px), row 2: translate3d(-(offset - 200px))
 * Jack's tripled arrays can run out on a long scroll, so the raw offset
 * is wrapped with a modulo of ONE measured set width (ResizeObserver on
 * the row's first copy) — the rows loop seamlessly forever and never
 * show an empty edge. Triplicated items provide the wrap-around seam.
 *
 * Performance: the scroll/resize listeners are passive and the update
 * is rAF-throttled; an IntersectionObserver keeps the whole thing
 * switched off while the section is off-screen. Transform only
 * (translate3d) + will-change: transform.
 *
 * Reduced motion: no scroll-linking — both rows render static,
 * centered, at the base offset.
 *
 * A11y: the moving copies are aria-hidden; one visually hidden <ul>
 * lists every skill once for screen readers; the section carries
 * aria-label="Languages and tools".
 */
export default function SkillsMarquee() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const rowA = useRef<HTMLDivElement>(null);
  const rowB = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    let raf = 0;
    let visible = false;
    let setWidthA = 0;
    let setWidthB = 0;

    const measure = () => {
      // One SET = the row's first copy (a third of the tripled content).
      const a = rowA.current?.firstElementChild as HTMLElement | undefined;
      const b = rowB.current?.firstElementChild as HTMLElement | undefined;
      setWidthA = a ? a.getBoundingClientRect().width : 0;
      setWidthB = b ? b.getBoundingClientRect().width : 0;
    };

    const apply = () => {
      raf = 0;
      const el = rowA.current;
      const el2 = rowB.current;
      if (!el || !el2) return;

      const rect = section.getBoundingClientRect();
      // Jack: (scrollY - sectionTop + windowHeight) * 0.3, where
      // sectionTop - scrollY == rect.top, so:
      const raw = (window.innerHeight - rect.top) * FACTOR - PHASE;

      // Wrap with a modulo of one set width so the rows never run out;
      // translate3d stays negative-side for row 1, positive for row 2.
      const modA = setWidthA > 0 ? ((raw % setWidthA) + setWidthA) % setWidthA : raw;
      const modB = setWidthB > 0 ? ((raw % setWidthB) + setWidthB) % setWidthB : raw;
      el.style.transform = `translate3d(${modA - PHASE}px, 0, 0)`;
      el2.style.transform = `translate3d(${PHASE - modB}px, 0, 0)`;
    };

    const onScroll = () => {
      if (!visible || raf) return;
      raf = requestAnimationFrame(apply);
    };

    measure();

    const ro = new ResizeObserver(() => {
      measure();
      apply();
    });
    if (rowA.current) ro.observe(rowA.current);
    if (rowB.current) ro.observe(rowB.current);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) onScroll();
      },
      { rootMargin: '80px' },
    );
    io.observe(section);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    apply();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      aria-label="Languages and tools"
      className="skills"
    >
      <MarqueeRow
        rowRef={rowA}
        items={languages}
        static={reduced}
      />
      <MarqueeRow
        rowRef={rowB}
        items={frameworksTools}
        reverse
        static={reduced}
      />

      {/* Screen readers: every skill once, in reading order. */}
      <ul className="sr-only">
        {[...languages, ...frameworksTools].map((skill) => (
          <li key={skill.name}>{skill.name}</li>
        ))}
      </ul>
    </section>
  );
}

/** One row: a track holding COPIES copies of the set, translated by the scroll link. */
function MarqueeRow({
  rowRef,
  items,
  reverse = false,
  static: staticRow = false,
}: {
  rowRef: React.RefObject<HTMLDivElement>;
  items: Skill[];
  /** Row 2 moves opposite row 1. */
  reverse?: boolean;
  /** Reduced motion: render static and centered. */
  static?: boolean;
}) {
  const copies = Array.from({ length: COPIES }, (_, i) => i);

  return (
    <div
      className={
        staticRow ? 'skills-track skills-track--static' : 'skills-track'
      }
      ref={rowRef}
      aria-hidden={staticRow ? undefined : true}
    >
      {copies.map((copy) => (
        <div className="skills-set" key={copy} data-reverse={reverse || undefined}>
          {items.map((skill) => (
            <SkillTile key={`${copy}-${skill.name}`} skill={skill} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** One tile: brand icon (monochrome ink, brand colour on hover) + name. */
function SkillTile({ skill }: { skill: Skill }) {
  const icon = skillIcon(skill.icon);

  return (
    <li className="skills-tile">
      {icon && (
        <svg
          className="skills-icon"
          viewBox="0 0 24 24"
          role="img"
          aria-hidden="true"
          style={{ '--brand': `#${icon.hex}` } as React.CSSProperties}
        >
          <path d={icon.path} />
        </svg>
      )}
      <span className="skills-name">{skill.name}</span>
    </li>
  );
}
