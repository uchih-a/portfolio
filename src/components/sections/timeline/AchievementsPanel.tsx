import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import AchievementsCode from './AchievementsCode';
import AchievementsSlider from './AchievementsSlider';

type View = 'cards' | 'code';

const VIEWS: { id: View; label: string; glyph?: string }[] = [
  { id: 'cards', label: 'Cards' },
  { id: 'code', label: 'Code', glyph: '</>' },
];

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The achievements area under the timeline: a segmented "Cards / </> Code"
 * toggle (top-right) and the selected view. Cards is the existing two-row
 * slider, unchanged; Code renders the same data as a TypeScript object.
 *
 * The toggle is a real tabs control (role="tablist" + two role="tab"),
 * operable with Arrow / Home / End keys (selection follows focus, roving
 * tabIndex). The choice lives in React state only — nothing is persisted.
 * Switching crossfades the views while the container's height animates to
 * the new view, so nothing below the section jumps. Under
 * prefers-reduced-motion both animations are skipped.
 */
export default function AchievementsPanel() {
  const reduced = useReducedMotion();
  const [view, setView] = useState<View>('cards');
  const [height, setHeight] = useState<number | 'auto'>('auto');
  const baseId = useId();
  const tabRefs = useRef<Partial<Record<View, HTMLButtonElement | null>>>({});

  // Track the current view's height so the container can animate to it.
  useLayoutEffect(() => {
    const node = document.getElementById(`${baseId}-panel-${view}`);
    if (!node) return undefined;
    const measure = () => {
      const next = node.getBoundingClientRect().height;
      if (next > 0) setHeight(Math.ceil(next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [view, baseId]);

  const select = (next: View) => {
    setView(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const index = VIEWS.findIndex((v) => v.id === view);
    const last = VIEWS.length - 1;
    let next: View | null = null;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = VIEWS[Math.min(last, index + 1)].id;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = VIEWS[Math.max(0, index - 1)].id;
        break;
      case 'Home':
        next = VIEWS[0].id;
        break;
      case 'End':
        next = VIEWS[last].id;
        break;
      default:
        return;
    }
    event.preventDefault();
    select(next);
  };

  const duration = reduced ? 0 : 0.35;

  return (
    <div>
      <div className="ach-toolbar">
        <div
          role="tablist"
          aria-label="Achievements view"
          className="ach-tabs"
          onKeyDown={onKeyDown}
        >
          {VIEWS.map((item) => {
            const selected = item.id === view;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${item.id}`}
                tabIndex={selected ? 0 : -1}
                className="ach-tab"
                onClick={() => setView(item.id)}
              >
                {item.glyph && (
                  <span className="ach-tab-glyph" aria-hidden="true">
                    {item.glyph}
                  </span>
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <m.div
        className="ach-views"
        initial={false}
        animate={{ height }}
        transition={{ height: { duration, ease: EASE } }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <m.div
            key={view}
            role="tabpanel"
            id={`${baseId}-panel-${view}`}
            aria-labelledby={`${baseId}-tab-${view}`}
            className="w-full"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration, ease: EASE }}
          >
            {view === 'cards' ? <AchievementsSlider /> : <AchievementsCode />}
          </m.div>
        </AnimatePresence>
      </m.div>
    </div>
  );
}
