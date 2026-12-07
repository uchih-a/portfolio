import { createContext, useContext } from 'react';

/** One zoomable image, resolved for the overlay. */
export interface LightboxItem {
  /** Image URL (from media.ts). */
  src: string;
  /** Caption title (also the dialog's label and the tile's alt text). */
  title: string;
  /** Short description under the title. */
  description: string;
  /**
   * How the source tile framed the image ('cover' crop or 'contain' on a
   * blurred backdrop) — the overlay's flight starts from that framing.
   */
  fit?: 'cover' | 'contain';
  /** CSS object-position of the source tile's cover crop. */
  position?: string;
}

/** What a trigger passes to open the lightbox. */
export interface LightboxRequest {
  /** Group id — images in one group navigate with arrows / swipe. */
  group: string;
  /** Index of the opened image inside its group. */
  index: number;
  /** The group's images, in order. */
  items: LightboxItem[];
  /** The clicked thumbnail element (measured for the FLIP). */
  source: HTMLElement;
}

interface LightboxContextValue {
  /** Open the overlay for a request (lazy-loads the chunk on the way). */
  open: (request: LightboxRequest) => void;
}

export const LightboxContext = createContext<LightboxContextValue | null>(null);

/** Access the lightbox opener from a <ZoomImage>. */
export function useLightbox(): LightboxContextValue {
  const value = useContext(LightboxContext);
  if (!value) throw new Error('useLightbox must be used inside <LightboxProvider>');
  return value;
}
