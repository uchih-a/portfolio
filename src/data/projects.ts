import type { MediaKey } from './media';

export type ProjectId = 'landiq' | 'enterprise-data-warehouse' | 'voxign';

export interface ProjectLinks {
  repo: string;
  live: string | null;
}

export interface ProjectVideoMedia {
  type: 'video';
  /**
   * Video path key. For `dw-demo` and `voxign-demo` the file is
   * intentionally absent for now — the main slot renders the
   * VideoPlaceholder panel until the mp4 is dropped into public/media/
   * (no code change needed).
   */
  src: MediaKey;
  /**
   * Poster shown while the video loads, and whenever the video is absent.
   * Optional on purpose: without a poster an absent video renders the
   * placeholder instead of repeating one of the gallery images.
   */
  poster?: MediaKey;
}

export interface ProjectImageMedia {
  type: 'image';
  image: MediaKey;
}

export type ProjectMainMedia = ProjectVideoMedia | ProjectImageMedia;

/** Caption shown in the image lightbox under a zoomable image. */
export interface ImageCaption {
  /** Bold title line. */
  title: string;
  /** One-to-two-line description under the title. */
  description: string;
  /** Unresolved copy — flagged for review; edit freely. */
  todo?: string;
}

/** One gallery image and how it is framed inside its tile. */
export interface ProjectGalleryImage {
  image: MediaKey;
  /** CSS object-position, e.g. 'top' to keep a phone screenshot's header. */
  position?: string;
  /**
   * 'cover' fills the tile (default). 'contain' shows the whole image on a
   * dark backdrop made of the same image, blurred and dimmed.
   */
  fit?: 'cover' | 'contain';
  /** Lightbox caption (and the source of the tile's alt text). */
  caption: ImageCaption;
}

/** Every project shows exactly two gallery images. */
export type ProjectGallery = readonly [ProjectGalleryImage, ProjectGalleryImage];

export interface Project {
  id: ProjectId;
  category: string;
  title: string;
  summary: string;
  note?: string;
  status?: string;
  stack: string[];
  links: ProjectLinks;
  media: {
    main: ProjectMainMedia;
    gallery: ProjectGallery;
  };
  /** Thumbnail used by the nav "work" menu. */
  thumbKey: MediaKey;
}

export const projects: Project[] = [
  {
    id: 'landiq',
    category: 'Software · ML  · Data Analytics',
    title: 'LandIQ — Kenya Land Valuation',
    summary:
      'End-to-end land price estimation platform: Scrapy-collected listings and a neural network trained on 5,796+ listings across 30 counties (R² 0.71), served through a FastAPI backend with JWT auth, PostgreSQL and a React dashboard.',
    note: 'Estimates are based on scraped asking prices, not final sale prices.',
    stack: ['FastAPI', 'PostgreSQL', 'Alembic', 'React', 'Docker', 'Nginx', 'Scrapy'],
    links: {
      repo: 'https://github.com/uchih-a/landiq',
      live: 'https://landiq-one.vercel.app',
    },
    media: {
      // Demo video present; landiq-poster.jpg is a frame extracted from it,
      // shown while the video loads and under prefers-reduced-motion.
      main: { type: 'video', src: 'landiq-demo', poster: 'landiq-poster' },
      gallery: [
        {
          image: 'landiq-1',
          caption: {
            title: 'Market overview',
            description:
              "Kenya land valuation across counties, plotting listing price against distance from Nairobi, with deal signals showing how many listings sit under, near or over the model's estimate.",
            todo: 'review',
          },
        },
        {
          image: 'landiq-2',
          caption: {
            title: 'Available deals',
            description:
              "Listings ranked by best value, each with the asking price, the model's estimate and a verdict.",
            todo: 'review',
          },
        },
      ],
    },
    thumbKey: 'thumb-1',
  },
  {
    id: 'enterprise-data-warehouse',
    category: 'Data Engineering  · Data Analytics',
    title: 'Enterprise Data Warehouse',
    summary:
      'Medallion (Bronze, Silver, Gold) warehouse in SQL Server consolidating ERP and CRM sources, with T-SQL ETL scripts, data quality tests, a documented data catalog and a star-schema reporting layer.',
    stack: ['SQL Server', 'T-SQL', 'Star schema', 'Data catalog'],
    links: {
      repo: 'https://github.com/uchih-a/Enterprise-Data-Warehouse',
      live: null,
    },
    media: {
      // dw-demo.mp4 is not supplied yet: the main slot shows the
      // VideoPlaceholder panel (never a gallery image). Drop the mp4 into
      // public/media/ later — no code change needed.
      main: { type: 'video', src: 'dw-demo' },
      gallery: [
        {
          image: 'dw-1',
          caption: {
            title: 'Architecture',
            description:
              'CRM and ERP files go through ETL (bronze to silver) into a star-schema warehouse that feeds dashboards, a read-only API and ML features.',
            todo: 'review',
          },
        },
        {
          image: 'dw-2',
          caption: {
            title: 'Sales & customer analytics',
            description:
              'Revenue by month and country, top products, category share and customer demographics, built on synthetic sample data.',
            todo: 'review',
          },
        },
      ],
    },
    thumbKey: 'thumb-2',
  },
  {
    id: 'voxign',
    category: 'Computer Vision · Research prototype',
    title: 'Voxign',
    status: 'In progress',
    summary:
      'Research prototype for real-time American Sign Language recognition: MediaPipe hand landmarks captured in the browser are sent to a FastAPI backend where TensorFlow/Keras models predict individual letters (A-Z) and 30-frame word sequences. The React + TypeScript PWA adds JWT authentication with role-based access, inference history stored in PostgreSQL, and offline support.',
    stack: ['TensorFlow/Keras', 'MediaPipe', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Docker'],
    links: {
      repo: 'https://github.com/uchih-a/Voxign',
      live: null,
    },
    media: {
      // voxign-demo.mp4 is not supplied yet — placeholder in the main slot.
      main: { type: 'video', src: 'voxign-demo' },
      gallery: [
        // Phone screenshots (1170x2532). A cover/top crop of the dashboard
        // would cut off its main UI (category cards + CTA sit mid-frame), so
        // it is shown whole on its own blurred, dimmed backdrop. The history
        // screen keeps its header, filter chips and first cards in a top crop.
        {
          image: 'voxign-dashboard',
          position: 'top',
          fit: 'contain',
          caption: {
            title: 'Dashboard',
            description:
              'The sign-language translation home: choose Letters (26 signs) or Words (13 phrases), start recognizing, and review recent activity.',
            todo: 'review',
          },
        },
        {
          image: 'voxign-history',
          position: 'top',
          fit: 'cover',
          caption: {
            title: 'History',
            description:
              'Every recognition session (48 so far), filterable by letters or words, each with the detected sign and its score.',
            todo: 'review',
          },
        },
      ],
    },
    thumbKey: 'thumb-3',
  },
];
