import type { MediaKey } from './media';

/** Card grouping for the single data-layer sort (never done in JSX). */
export type AchievementCategory = 'cisco' | 'data' | 'health';

export interface AchievementCard {
  id: string;
  /** Bold name at the bottom of the card. */
  name: string;
  /** Small muted one-line description under the name. */
  description: string;
  /** The explanation text (2-4 lines) in the middle of the card. */
  explanation: string;
  /**
   * Ordering group — certificates render Cisco first, then data, then
   * health (see byCategory below). Absent on the free achievements,
   * which keep their written order.
   */
  category?: AchievementCategory;
  /**
   * Circular logo at the bottom of the card. Optional: an entry whose
   * asset is missing (e.g. Cisco) omits it, and the card renders a
   * neutral icon in the same circle so every footer still aligns.
   */
  logo?: MediaKey;
  /** Unresolved details, surfaced — never fixed silently. */
  todo?: string;
}

export interface AchievementRow {
  id: string;
  /** Row label ("Certificates" / "Achievements"). */
  label: string;
  /** Optional muted footnote under the row. */
  note?: string;
  items: AchievementCard[];
}

/**
 * The two labelled rows of the achievements slider. Explanations and
 * descriptions are written generically from the subject names only —
 * `todo` marks anything whose exact title, issuer or year has not been
 * confirmed. Review the copy before publishing.
 */
const rows: AchievementRow[] = [
  {
    id: 'certificates',
    label: 'Certificates',
    note: 'Five health/data certificates earned through AMPATH (University of Nairobi platform), plus the DHIS2 one and Cisco\u2019s Python Essentials 2.',
    items: [
      {
        id: 'cisco-python-essentials-2',
        category: 'cisco',
        name: 'Python Essentials 2',
        description: 'Cisco Networking Academy',
        explanation:
          'Python programming fundamentals through Cisco Networking Academy \u2014 syntax, data types, control flow and functions.',
        // No Cisco logo asset yet: the card falls back to a neutral icon.
        todo: 'completion date and credential URL not confirmed yet',
      },
      {
        id: 'dqa',
        category: 'health',
        name: 'Data Quality Assessment',
        description: 'Health \u00b7 University of Nairobi platform',
        explanation:
          'Assessing the quality of data collected in health programmes \u2014 completeness, accuracy and timeliness.',
        logo: 'logo-ampath',
      },
      {
        id: 'nascop-hiv',
        category: 'health',
        name: 'NASCOP & HIV',
        description: 'Health \u00b7 University of Nairobi platform',
        explanation:
          'HIV programme data and the NASCOP indicators used to monitor it.',
        logo: 'logo-ampath',
      },
      {
        id: 'pmtct',
        category: 'health',
        name: 'PMTCT',
        description: 'Health \u00b7 University of Nairobi platform',
        explanation:
          'Prevention of mother-to-child transmission of HIV \u2014 the data used to track it.',
        logo: 'logo-ampath',
      },
      {
        id: 'data-validation-1',
        category: 'data',
        name: 'Data Validation (first certificate)',
        description: 'Data-related certificate',
        explanation:
          'Checking that recorded data is correct and consistent before it is used.',
        logo: 'logo-ampath',
        todo: 'exact certificate title not confirmed; issuer not stated',
      },
      {
        id: 'data-validation-2',
        category: 'data',
        name: 'Data Validation (second certificate)',
        description: 'Data-related certificate',
        explanation:
          'A second certificate on validating recorded data before it is used.',
        logo: 'logo-ampath',
        todo: 'exact certificate title not confirmed; issuer not stated',
      },
      {
        id: 'dhis2',
        category: 'data',
        name: 'DHIS2',
        description: 'Data platform certificate',
        explanation:
          'Using DHIS2 end to end \u2014 data collection, verification, visualization and using the platform.',
        logo: 'logo-ampath',
      },
    ],
  },
  {
    id: 'achievements',
    label: 'Achievements',
    items: [
      {
        id: 'traffic-contest',
        name: 'Honorable mention',
        description: 'University contest \u00b7 traffic prediction system',
        explanation:
          'A traffic analysis system that predicts how severe a traffic jam will be, entered in a university contest and awarded an honorable mention.',
        logo: 'logo-must',
        todo: 'year unverified (previously listed as 2024); must say honorable mention, not a win',
      },
      {
        id: 'rugby',
        name: 'Rugby team',
        description: 'Player and assistant captain',
        explanation:
          'Played on the school rugby team and served as its assistant captain.',
        logo: 'logo-kibabii',
      },
      {
        id: 'dorm-prefect',
        name: 'Dorm prefect',
        description: 'Form 2',
        explanation: 'Served as a dorm prefect in Form 2.',
        logo: 'logo-kibabii',
      },
    ],
  },
];

/**
 * The one and only ordering rule for the cards: by category — Cisco,
 * then data, then health — with every category's cards keeping their
 * written order (Array#sort is stable, and untagged cards share the
 * default bucket so they are untouched). Applied here in the data layer
 * so no component ever hard-codes an order.
 */
const CATEGORY_ORDER: Record<AchievementCategory, number> = {
  cisco: 0,
  data: 1,
  health: 2,
};

const byCategory = (items: AchievementCard[]): AchievementCard[] =>
  [...items].sort(
    (a, b) =>
      (CATEGORY_ORDER[a.category ?? 'health'] ?? CATEGORY_ORDER.health) -
      (CATEGORY_ORDER[b.category ?? 'health'] ?? CATEGORY_ORDER.health),
  );

/** The two rows, with the category sort already applied. */
export const achievementRows: AchievementRow[] = rows.map((row) => ({
  ...row,
  items: byCategory(row.items),
}));
