import {
  siDocker,
  siFastapi,
  siGit,
  siJavascript,
  siNginx,
  siNodedotjs,
  siPandas,
  siPostgresql,
  siPython,
  siR,
  siReact,
  siScrapy,
  siTypescript,
} from 'simple-icons';
import type { SimpleIcon } from 'simple-icons';

/**
 * The only simple-icons icons the marquee uses, imported by name so
 * tree-shaking keeps the bundle small (importing the whole library
 * would pull in 3,000+ icons). skills.ts stores the slug; the map
 * below resolves it. Entries without an icon (SQL, T-SQL, SQL Server,
 * Power BI, Alembic, DHIS2 — simple-icons ships none of them) render
 * as text-only pills of equal visual weight.
 */
const ICONS: Record<string, SimpleIcon> = {
  siPython,
  siTypescript,
  siJavascript,
  siR,
  siFastapi,
  siReact,
  siNodedotjs,
  siScrapy,
  siPandas,
  siPostgresql,
  siDocker,
  siNginx,
  siGit,
};

/** Resolve a skills.ts icon slug to its icon (undefined = text pill). */
export function skillIcon(slug: string | undefined): SimpleIcon | undefined {
  return slug ? ICONS[slug] : undefined;
}
