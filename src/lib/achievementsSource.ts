import type { AchievementRow } from '../data/achievements';
import { media } from '../data/media';
import type { MediaKey } from '../data/media';

/**
 * Turns the achievements data into the TypeScript source shown in the
 * Journey section's "Code" view. The object is generated from
 * `achievementRows` every time — there is never a second copy of the
 * data to keep in sync.
 *
 * Shape (keys come from the row ids):
 *   export const journey = {
 *     certificates: [ { name, issuer, logo, // TODO? } ],
 *     achievements: [ { name, description, logo, // TODO? } ],
 *   };
 */

/** Column name holding the one-line description of a row's items. */
const DESCRIPTION_KEY: Record<string, string> = {
  certificates: 'issuer',
};

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** Single-quoted TypeScript string literal. */
const quote = (value: string): string =>
  `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/** Object key: bare when it is a valid identifier, quoted otherwise. */
const keyOf = (value: string): string => (IDENTIFIER.test(value) ? value : quote(value));

/** File name behind a logo media key, e.g. 'logo-ampath' -> 'ampath.png'. */
const logoFile = (key: MediaKey): string => {
  const path = media(key);
  return path.slice(path.lastIndexOf('/') + 1) || path;
};

/** Property line, only when the value exists. */
const prop = (key: string, value: string | undefined): string[] =>
  value === undefined ? [] : [`      ${keyOf(key)}: ${quote(value)},`];

export function buildAchievementsSource(rows: AchievementRow[]): string {
  const lines: string[] = ['export const journey = {'];

  rows.forEach((row) => {
    const descriptionKey = DESCRIPTION_KEY[row.id] ?? 'description';
    lines.push(`  ${keyOf(row.id)}: [`);
    row.items.forEach((item, i) => {
      const last = i === row.items.length - 1;
      lines.push('    {');
      lines.push(...prop('name', item.name));
      lines.push(...prop(descriptionKey, item.description));
      lines.push(...prop('logo', item.logo ? logoFile(item.logo) : undefined));
      // Unresolved details travel with the data — never fixed silently.
      if (item.todo) lines.push(`      // TODO: ${item.todo}`);
      lines.push(last ? '    }' : '    },');
    });
    lines.push('  ],');
  });

  lines.push('};');
  return lines.join('\n');
}

export type TokenType =
  | 'key'
  | 'string'
  | 'punct'
  | 'comment'
  | 'keyword'
  | 'plain';

export interface Token {
  type: TokenType;
  text: string;
}

const KEYWORDS = new Set([
  'export',
  'const',
  'let',
  'var',
  'type',
  'interface',
  'import',
  'from',
  'as',
  'return',
  'true',
  'false',
  'null',
  'undefined',
]);

const IDENT_START = /[A-Za-z_$]/;
const IDENT_PART = /[\w$]/;
const PUNCT = /[{}[\](),:;]/;
/** Anything that ends a plain run (so tokens never swallow a string/ident). */
const PLAIN_END = /[A-Za-z_$'"/{}[\](),:;]/;

/**
 * Minimal tokenizer for one line of TypeScript: keys (identifier
 * followed by a colon), keywords, string literals, punctuation and
 * `//` comments. Everything else (numbers, operators, whitespace) is
 * plain text. Good enough to colour the generated source; not a parser.
 */
export function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  const push = (type: TokenType, text: string): void => {
    if (text) tokens.push({ type, text });
  };

  let i = 0;
  while (i < line.length) {
    const ch = line[i];

    // Comment: to the end of the line.
    if (ch === '/' && line[i + 1] === '/') {
      push('comment', line.slice(i));
      break;
    }

    // String literal: single or double quoted, backslash escapes.
    if (ch === "'" || ch === '"') {
      let j = i + 1;
      while (j < line.length && line[j] !== ch) {
        if (line[j] === '\\') j += 1;
        j += 1;
      }
      push('string', line.slice(i, Math.min(j + 1, line.length)));
      i = j + 1;
      continue;
    }

    // Identifier: a key when the next non-space is a colon, else keyword/plain.
    if (IDENT_START.test(ch)) {
      let j = i;
      while (j < line.length && IDENT_PART.test(line[j])) j += 1;
      const word = line.slice(i, j);
      let k = j;
      while (k < line.length && line[k] === ' ') k += 1;
      if (line[k] === ':') push('key', word);
      else if (KEYWORDS.has(word)) push('keyword', word);
      else push('plain', word);
      i = j;
      continue;
    }

    // Punctuation.
    if (PUNCT.test(ch)) {
      push('punct', ch);
      i += 1;
      continue;
    }

    // Plain run (whitespace, digits, operators).
    let j = i + 1;
    while (j < line.length && !PLAIN_END.test(line[j])) j += 1;
    push('plain', line.slice(i, j));
    i = j;
  }

  return tokens;
}
