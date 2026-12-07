import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { HeroSlide } from '../../../data/hero';
import { media } from '../../../data/media';
import { cn } from '../../../lib/cn';
import FabricDiagram from './diagrams/FabricDiagram';
import ScalingDiagram from './diagrams/ScalingDiagram';
import HeroPortrait from './HeroPortrait';

interface SlideProps {
  slide: HeroSlide;
  isCurrent: boolean;
  slideRef: (el: HTMLDivElement | null) => void;
  photoRef: (el: HTMLDivElement | null) => void;
}

/**
 * One full-bleed slide: photo layer (bleeds 3%, cover, per-slide
 * background-position from the data file), dark top tint, and the
 * giant gradient-faded title whose words rise from masks on load.
 *
 * Layer order inside a slide (lowest first): photo / plain backdrop
 * (.slide-photo, z 0) -> looping diagram (.slide-diagram, z 1, slides
 * 2-3 only) -> top tint (.slide-tint, z 2) -> title (z 3) -> portrait
 * (z 5). The CTAs, rail and quick-facts strip are siblings above the
 * whole slide stack.
 *
 * Data-driven extras (see data/hero.ts):
 *  - `diagram`: the photo background is replaced by a looping diagram
 *    that fills the slide as a full-bleed background layer, under the
 *    title and tint, so it wipes with the slide like any photo would.
 *    The slide root gets `slide--diagram` for the title's legibility
 *    shadow.
 *  - `foreground`: a portrait layered over the headline. While the
 *    portrait loads cleanly the photo layer becomes the plain dark
 *    backdrop matched to the portrait's own background
 *    (`slide-photo--portrait`); if the portrait file is missing the
 *    slide falls back to its mediaKey photo background.
 *
 * Mobile word cap: each line carries `--tcap` — the largest vw size
 * at which the line's longest word still fits 80vw — clamped under
 * 13vw so a 360px viewport can never overflow.
 */
export default function Slide({
  slide,
  isCurrent,
  slideRef,
  photoRef,
}: SlideProps) {
  const single = slide.title.length === 1;
  const [portraitFailed, setPortraitFailed] = useState(false);

  const foregroundActive = slide.foreground !== undefined && !portraitFailed;
  const showPhoto =
    slide.diagram === undefined &&
    slide.mediaKey !== undefined &&
    !(slide.foreground !== undefined && !portraitFailed);

  // Per-line word offsets for the 90ms rise stagger.
  let wordIndex = 0;

  return (
    <div
      ref={slideRef}
      className={cn('slide', slide.diagram && 'slide--diagram')}
      aria-hidden={!isCurrent}
      style={{ zIndex: isCurrent ? 4 : 1 }}
    >
      <div
        ref={photoRef}
        className={cn(
          'slide-photo',
          !showPhoto && 'slide-photo--plain',
          foregroundActive && 'slide-photo--portrait',
        )}
        style={
          showPhoto && slide.mediaKey
            ? {
                backgroundImage: `url("${media(slide.mediaKey)}")`,
                backgroundPosition: slide.photoPosition,
              }
            : undefined
        }
      />
      <div className="slide-tint" />
      {slide.diagram && (
        <div className="slide-diagram">
          {slide.diagram === 'scaling' ? (
            <ScalingDiagram active={isCurrent} />
          ) : (
            <FabricDiagram active={isCurrent} />
          )}
        </div>
      )}
      <div className={`slide-title ${single ? 'ts-1' : 'ts-2'}`}>
        {slide.title.map((line, li) => {
          const words = line.split(' ');
          const maxChars = Math.max(...words.map((w) => w.length));
          // Longest word fits 80vw at 0.72em average glyph width.
          const cap = (80 / (0.72 * maxChars)).toFixed(2);
          const delayBase = wordIndex;
          wordIndex += words.length;
          return (
            <div
              className="hero-line"
              key={li}
              style={{ '--tcap': `${cap}vw` } as CSSProperties}
            >
              {words.map((word, wi) => (
                <span className="hero-word" key={wi}>
                  <span
                    className="hero-word-inner"
                    style={{
                      animationDelay: `${0.25 + (delayBase + wi) * 0.09}s`,
                    }}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </div>
          );
        })}
      </div>
      {slide.foreground && foregroundActive && (
        <HeroPortrait
          portraitKey={slide.foreground.portrait}
          active={isCurrent}
          onFail={() => setPortraitFailed(true)}
        />
      )}
    </div>
  );
}
