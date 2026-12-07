/**
 * THE single map of every media path used on the site.
 * All media lives in /public/media and must be referenced only through this map.
 *
 * hero-1            hero slide 1 background (fallback while the portrait is absent)
 * hero-portrait     portrait on hero slide 1 — 1024x1024 JPEG of the 3D head on a
 *                   black background (HeroPortrait feathers its edges with a radial
 *                   mask and the slide behind it is matched to the same black)
 * rail-1..3         hero right-rail thumbnails (project screenshots)
 * clouds            decorative cloud layer (hero screen-blended banks)
 * thumb-1..3        nav "work" menu thumbnails (640x400 WebP)
 * landiq-*          LandIQ gallery, demo video and its poster (extracted frame)
 * dw-*              Enterprise Data Warehouse gallery; dw-demo.mp4 intentionally
 *                   absent for now — the main slot renders VideoPlaceholder
 * voxign-*          Voxign gallery; voxign-demo.mp4 intentionally absent for now —
 *                   the main slot renders VideoPlaceholder
 * duka-*            Duka Manager gallery, demo video and its poster (extracted frame)
 * logos/*           organisation logos for the journey timeline + achievements cards
 */
export const MEDIA = {
  'hero-1': '/media/hero-1.svg',
  'hero-portrait': '/media/hero-portrait.jpg',
  'rail-1': '/media/rail-1.svg',
  'rail-2': '/media/rail-2.svg',
  'rail-3': '/media/rail-3.svg',
  clouds: '/media/clouds.svg',
  'thumb-1': '/media/thumb-1.webp',
  'thumb-2': '/media/thumb-2.webp',
  'thumb-3': '/media/thumb-3.webp',
  'landiq-demo': '/media/landiq-demo.mp4',
  'landiq-poster': '/media/landiq-poster.jpg',
  'landiq-1': '/media/landiq-1.png',
  'landiq-2': '/media/landiq-2.png',
  'dw-demo': '/media/dw-demo.mp4',
  'dw-1': '/media/dw-1.png',
  'dw-2': '/media/dw-2.png',
  'voxign-demo': '/media/voxign-demo.mp4',
  'voxign-dashboard': '/media/voxign-dashboard.png',
  'voxign-history': '/media/voxign-history.png',
  'duka-1': '/media/duka-1.png',
  'duka-2': '/media/duka-2.png',
  'duka-3': '/media/duka-3.png',
  'duka-demo': '/media/duka-demo.mp4',
  'duka-poster': '/media/duka-poster.jpg',
  'logo-kibabii': '/media/logos/kibabii.png',
  'logo-must': '/media/logos/must.png',
  'logo-ampath': '/media/logos/ampath.png',
  'logo-mtrh': '/media/logos/mtrh.png',
} as const;

export type MediaKey = keyof typeof MEDIA;

/** Resolve a media key to its public URL. */
export function media(key: MediaKey): string {
  return MEDIA[key];
}

/** Intrinsic pixel size of a raster image. */
export interface ImageDims {
  w: number;
  h: number;
}

/**
 * Intrinsic size of every raster file in MEDIA, for the width/height
 * attributes that reserve the image's box before it loads (no CLS).
 * SVGs are absent on purpose: they already carry width/height/viewBox,
 * so the browser knows their ratio without this map. Video files are
 * absent too — their boxes are sized by CSS.
 */
export const IMAGE_DIMS = {
  'hero-portrait': { w: 1024, h: 1024 },
  'thumb-1': { w: 640, h: 400 },
  'thumb-2': { w: 640, h: 400 },
  'thumb-3': { w: 640, h: 400 },
  'landiq-poster': { w: 1280, h: 800 },
  'landiq-1': { w: 1366, h: 655 },
  'landiq-2': { w: 1522, h: 1632 },
  'dw-1': { w: 1600, h: 725 },
  'dw-2': { w: 1920, h: 1200 },
  'voxign-dashboard': { w: 1170, h: 2532 },
  'voxign-history': { w: 1170, h: 2532 },
  'duka-1': { w: 2880, h: 1800 },
  'duka-2': { w: 2880, h: 1800 },
  'duka-3': { w: 1170, h: 2532 },
  'duka-poster': { w: 1280, h: 800 },
  'logo-kibabii': { w: 419, h: 413 },
  'logo-must': { w: 512, h: 473 },
  'logo-ampath': { w: 640, h: 151 },
  'logo-mtrh': { w: 640, h: 571 },
} as const satisfies Partial<Record<MediaKey, ImageDims>>;

/** Intrinsic size of a raster media key, if one is known. */
export function imageDims(key: MediaKey): ImageDims | undefined {
  return IMAGE_DIMS[key as keyof typeof IMAGE_DIMS];
}
