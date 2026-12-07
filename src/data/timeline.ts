import type { MediaKey } from './media';

export interface TimelineEntry {
  id: string;
  /** Entry title (bold). */
  title: string;
  /** Small tag in brackets next to the title (the location or org). */
  tag: string;
  /** One-line summary held by the soft card. */
  summary: string;
  /** Date pill text. */
  dates: string;
  /** The entry's organisation logo (transparent PNG from media.ts). */
  logo: MediaKey;
}

/**
 * The four journey stops, oldest first — school, university, the
 * AMPATH attachment, the MTRH attachment. Achievements and certificates
 * no longer live here: they moved to src/data/achievements.ts.
 */
export const timeline: TimelineEntry[] = [
  {
    id: 'school',
    title: "St. Mary's Kibabii Boys High School",
    tag: 'Bungoma',
    summary: 'Four years at a national school, starting in Form 1 in 2018.',
    dates: 'Jan 2018 – 1 Apr 2022',
    logo: 'logo-kibabii',
  },
  {
    id: 'university',
    title: 'BSc Data Science',
    tag: 'MUST',
    summary:
      'Four years of data science at Meru University of Science and Technology, from machine learning to data warehousing.',
    dates: '27 Aug 2022 – 23 Aug 2026',
    logo: 'logo-must',
  },
  {
    id: 'ampath',
    title: 'M&E Attachee, USAID AMPATH Uzima',
    tag: 'Eldoret',
    summary:
      'Monitoring & evaluation, data validation and DHIS2 data collection, verification and visualization against Ministry of Health indicators.',
    dates: '22 May – 31 Aug 2025',
    logo: 'logo-ampath',
  },
  {
    id: 'mtrh',
    title: 'Attachment, Moi Teaching & Referral Hospital',
    tag: 'Eldoret',
    summary:
      'Rotated through Cancer Registry (data collection, ~2 weeks), Statistics & Research, then the Programmers department (longest stay), where I built automated report systems.',
    dates: '24 May – 1 Sep 2026',
    logo: 'logo-mtrh',
  },
];
