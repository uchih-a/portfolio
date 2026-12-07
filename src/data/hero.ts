import type { MediaKey } from './media';

/** Looping diagram engine kind embedded on a hero slide. */
export type HeroDiagramKind = 'scaling' | 'fabric';

export interface HeroSlide {
  /** Display lines of the big slide title. */
  title: string[];
  /** Small caption heading above the caption text. */
  captionHeading: string;
  caption: string;
  /**
   * Background media for the slide. Omitted on diagram slides, where the
   * looping diagram replaces the photo background. On portrait slides it
   * is the fallback background used while/if the portrait fails to load.
   */
  mediaKey?: MediaKey;
  /** background-position for the slide photo (kept in data so real photos
   *  can be dropped in without touching the component). */
  photoPosition: string;
  /** Right-rail thumbnail media key (project screenshots later). */
  thumbKey: MediaKey;
  /**
   * Cut-out portrait layered over the headline (hero slide 1). It points at
   * public/media/hero-portrait.jpg — a 1024px JPEG of the 3D head on a black
   * background — which HeroPortrait.tsx feathers with a radial-gradient mask
   * over a slide backdrop matched to the same black. If the file fails to
   * load the slide falls back to the mediaKey background.
   */
  foreground?: { portrait: MediaKey };
  /**
   * Looping diagram that fills the slide as a full-bleed background layer
   * (under the title, tint, CTAs, rail and quick-facts). The single config
   * line mapping each slide to its diagram — swap the value to change what
   * a slide shows.
   */
  diagram?: HeroDiagramKind;
}

export const hero: HeroSlide[] = [
  {
    title: ["HI, I'M ALEXANDER"],
    captionHeading: 'Data engineer',
    caption: 'Data engineer who builds software, from pipelines to production APIs.',
    mediaKey: 'hero-1',
    photoPosition: 'center 62%',
    thumbKey: 'rail-1',
    foreground: { portrait: 'hero-portrait' },
  },
  {
    title: ['PIPELINES &', 'WAREHOUSES'],
    captionHeading: 'Data engineering',
    caption:
      'Medallion-architecture warehouses and Python pipelines that turn scattered data into clean, reportable tables.',
    photoPosition: 'center 55%',
    thumbKey: 'rail-2',
    diagram: 'scaling',
  },
  {
    title: ['FULL-STACK', 'PRODUCTS'],
    captionHeading: 'Software',
    caption: 'React, FastAPI and Node apps on PostgreSQL, shipped with Docker and real users.',
    photoPosition: 'center 40%',
    thumbKey: 'rail-3',
    diagram: 'fabric',
  },
];
