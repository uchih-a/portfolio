import type { MediaKey } from './media';
import type { ImageCaption } from './projects';

export interface Service {
  /** Anchor id on the /services page. */
  id: string;
  index: string;
  title: string;
  description: string;
  href: string;
}

/** One Duka Manager screenshot: media key + lightbox caption. */
export interface DukaScreenshot {
  image: MediaKey;
  caption: ImageCaption;
}

/**
 * The three Duka Manager screenshots shown on /services, in order.
 * Captions carry `todo: 'review'` until the copy is confirmed.
 */
export const dukaScreenshots: DukaScreenshot[] = [
  {
    image: 'duka-1',
    caption: {
      title: 'Dashboard',
      description:
        "The shop's money at a glance: sales, profit, running costs and what customers owe, with a weekly chart of sales against costs.",
      todo: 'review',
    },
  },
  {
    image: 'duka-2',
    caption: {
      title: 'Finance: profit & loss',
      description:
        'A line-by-line breakdown of sales, cost of goods, spoiled stock, running costs and salaries, down to the month’s profit.',
      todo: 'review',
    },
  },
  {
    image: 'duka-3',
    caption: {
      title: 'Point of sale: M-Pesa payment',
      description:
        "Sends a payment request to the customer's phone and waits for confirmation, with a countdown and a cancel option.",
      todo: 'review',
    },
  },
];

export const services: Service[] = [
  {
    id: 'duka-manager',
    index: '01',
    title: 'Duka Manager',
    description:
      'Finance, sales and stock tracking for small shops. Works on any phone, with owner, manager and cashier roles. Already running with 3 businesses.',
    href: '/services#duka-manager',
  },
  {
    id: 'custom',
    index: '02',
    title: 'Custom business apps',
    description:
      'Web apps built around how your business actually works: React, Node or FastAPI, PostgreSQL.',
    href: '/services#custom',
  },
  {
    id: 'pipelines',
    index: '03',
    title: 'Data pipelines & warehousing',
    description: 'Bring scattered sales, finance or ERP data into one clean, reportable place.',
    href: '/services#pipelines',
  },
  {
    id: 'dashboards',
    index: '04',
    title: 'Dashboards & reporting',
    description:
      'Power BI or web dashboards so owners see profit, stock and trends at a glance.',
    href: '/services#dashboards',
  },
];
