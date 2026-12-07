import { useMemo } from 'react';
import type { RefObject } from 'react';
import { Code, ExternalLink } from 'lucide-react';
import type { Project, ProjectGalleryImage } from '../../../data/projects';
import { imageDims, media } from '../../../data/media';
import { cn } from '../../../lib/cn';
import FadeIn from '../../ui/FadeIn';
import Video from '../../ui/Video';
import { ZoomImage } from '../../ui/lightbox/LightboxProvider';
import type { LightboxItem } from '../../ui/lightbox/lightbox';

interface CardProps {
  project: Project;
  index: number;
}

interface StackingCardProps extends CardProps {
  /** Ref of this card's sticky wrapper (owned by Projects). */
  wrapRef: RefObject<HTMLDivElement>;
  /** Ref of the transformed card body (owned by Projects). */
  cardRef: RefObject<HTMLDivElement>;
}

/** Shared pill class for the Live / Code link buttons. */
const linkButtonClass =
  'inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-ink transition-colors hover:bg-white/10 sm:px-8 sm:text-sm';

/** Every media box (both gallery tiles and the main slot): 1px line + radius. */
const MEDIA_BOX =
  'w-full border border-line rounded-[20px] sm:rounded-[30px] md:rounded-[40px]';
/** Gallery tile heights: a short tile above a taller one. */
const TILE_SHORT = 'h-[clamp(130px,16vw,230px)]';
const TILE_TALL = 'h-[clamp(160px,22vw,340px)]';
/**
 * Main slot height at md+: both tiles plus the 1rem row gap between them,
 * so the two columns always end on the same line (border-box heights,
 * the tile and the main box carry the same 1px border).
 */
const MEDIA_HEIGHT =
  'md:h-[calc(clamp(130px,16vw,230px)_+_clamp(160px,22vw,340px)_+_1rem)]';

/**
 * Sticky-stacking variant (>= 640px): the wrapper is sticky inside the
 * shared cards container, so the following card scrolls over the stuck
 * one. The sticky `top` is measured by the Projects stacking engine
 * (min(headerOffset, viewportHeight - cardHeight - gap), so a card taller
 * than the viewport scrolls fully into view before it pins) and the
 * scale-down/dim is driven by the NEXT card's own scroll progress — see
 * Projects.tsx. Under prefers-reduced-motion the sticky layout is kept
 * but the scale/dim never run.
 */
export function StackingCard({ project, index, wrapRef, cardRef }: StackingCardProps) {
  return (
    <div
      ref={wrapRef}
      className="sticky top-24 min-h-[85vh] md:top-32"
      style={{ paddingTop: index * 28 }}
    >
      <div ref={cardRef} className="will-change-transform">
        <CardBody project={project} index={index} />
      </div>
    </div>
  );
}

/** Plain flow variant (< 640px): no sticky, no scaling, simple FadeIn. */
export function FlowCard({ project, index }: CardProps) {
  return (
    <FadeIn delay={0.05 * index} y={24}>
      <CardBody project={project} index={index} />
    </FadeIn>
  );
}

/**
 * Card content. Media grid at md+: 40% / 60% columns — two stacked
 * gallery tiles on the left (short over tall), the demo video on the
 * right, sized to exactly the tiles' combined height (no gap, no
 * overflow, no stretching). Below md the video comes first and the two
 * tiles sit side by side under it.
 */
function CardBody({ project, index }: CardProps) {
  const number = String(index + 1).padStart(2, '0');
  const headingId = `project-${project.id}-title`;
  const { main, gallery } = project.media;

  const mainMediaClass = cn(
    MEDIA_BOX,
    'order-1 h-[clamp(220px,60vw,420px)] md:order-2',
    MEDIA_HEIGHT,
  );

  // The lightbox group for this project's gallery: both tiles, once.
  const group = `project-${project.id}`;
  const lightboxItems: LightboxItem[] = useMemo(
    () =>
      gallery.map((tile) => ({
        src: media(tile.image),
        title: tile.caption.title,
        description: tile.caption.description,
        fit: tile.fit,
        position: tile.position,
      })),
    [gallery],
  );

  return (
    <article
      id={`project-${project.id}`}
      aria-labelledby={headingId}
      className="border-2 border-ink bg-bg p-4 sm:rounded-[40px] sm:p-6 md:rounded-[50px] md:p-8 lg:rounded-[60px]"
    >
      <header className="flex flex-wrap items-start gap-x-6 gap-y-5">
        <p
          aria-hidden="true"
          className="hero-heading select-none text-[clamp(2.25rem,9vw,140px)] font-black leading-[0.9] sm:text-[clamp(3rem,10vw,140px)]"
        >
          {number}
        </p>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent">
            {project.category}
          </p>
          <h3 id={headingId} className="mt-2 text-xl font-bold sm:text-2xl md:text-3xl">
            {project.title}
          </h3>
          {project.status && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
              {project.status}
            </p>
          )}
        </div>
        <nav
          aria-label={`Links for ${project.title}`}
          className="flex flex-wrap items-center gap-3"
        >
          {project.links.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className={linkButtonClass}
            >
              <ExternalLink size={15} aria-hidden="true" strokeWidth={1.75} />
              Live
            </a>
          )}
          <a
            href={project.links.repo}
            target="_blank"
            rel="noopener noreferrer"
            className={linkButtonClass}
          >
            <Code size={15} aria-hidden="true" strokeWidth={1.75} />
            Code
          </a>
        </nav>
      </header>

      <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
        {project.summary}
      </p>

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technology stack">
        {project.stack.map((item) => (
          <li
            key={item}
            className="rounded-full border border-line px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted"
          >
            {item}
          </li>
        ))}
      </ul>

      {project.note && (
        <p className="mt-4 text-xs italic leading-relaxed text-muted sm:text-sm">
          {project.note}
        </p>
      )}

      <div className="mt-6 grid gap-3 sm:mt-8 sm:gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {/* Two gallery tiles: side by side below md, stacked at md+.
         * Each is a zoom trigger into the project's lightbox group. */}
        <div className="order-2 grid grid-cols-2 content-start gap-3 sm:gap-4 md:order-1 md:grid-cols-1">
          <GalleryTile
            item={gallery[0]}
            group={group}
            index={0}
            items={lightboxItems}
            className={TILE_SHORT}
          />
          <GalleryTile
            item={gallery[1]}
            group={group}
            index={1}
            items={lightboxItems}
            className={TILE_TALL}
          />
        </div>

        {main.type === 'video' ? (
          <Video
            src={media(main.src)}
            poster={main.poster ? media(main.poster) : undefined}
            alt={`${project.title} — demo video`}
            className={mainMediaClass}
          />
        ) : (
          <img
            src={media(main.image)}
            alt={`${project.title} — overview screenshot`}
            className={cn(mainMediaClass, 'object-cover object-left-top')}
            width={imageDims(main.image)?.w}
            height={imageDims(main.image)?.h}
            loading="lazy"
            decoding="async"
          />
        )}
      </div>
    </article>
  );
}

/**
 * One gallery tile, rendered as a <ZoomImage> (the tile IS the zoom
 * button — same box classes, so no layout shift). `cover` (default):
 * the image fills the tile, framed by `position`. `contain`: the whole
 * image sits on a dark backdrop made of the same image, blurred and
 * dimmed — for screenshots whose main UI a crop would cut off (phone
 * screenshots). Alt text comes from the data caption.
 */
function GalleryTile({
  item,
  group,
  index,
  items,
  className,
}: {
  item: ProjectGalleryImage;
  /** The project's lightbox group id. */
  group: string;
  /** This tile's index in the group. */
  index: number;
  /** The whole group, in order. */
  items: LightboxItem[];
  className?: string;
}) {
  return (
    <ZoomImage
      group={group}
      index={index}
      items={items}
      fit={item.fit}
      position={item.position}
      alt={item.caption.title}
      className={cn(MEDIA_BOX, className)}
    />
  );
}
