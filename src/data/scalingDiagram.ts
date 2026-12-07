import type { DiagramFlow, DiagramSpec, DiagramStep, DiagramStepApi } from './diagram';

/**
 * "shrt" scaling diagram data — slide 2 ("PIPELINES & WAREHOUSES").
 *
 * Ported from the source `hero-2.html` engine: ten steps take a URL
 * shortener from one box to shards with standbys, request pills travel
 * the connectors, and the users count + load bar grow before every step.
 * All ids are prefixed `sc-` so the two diagrams never collide in the
 * same document.
 */

/** Compact user-count form (1K, 10K, 50K, ..., 100M). */
const compact = (v: number): string =>
  v >= 1e9
    ? `${trim(v / 1e9)}B`
    : v >= 1e6
      ? `${trim(v / 1e6)}M`
      : v >= 1e3
        ? `${trim(v / 1e3)}K`
        : String(Math.round(v));

const trim = (x: number): string => (Math.round(x * 10) / 10).toString();

const STEPS: DiagramStep[] = [
  { n: 1, users: 1000, usersLabel: '1,000', load: 0.0625,
    box: { name: 'APP + DB', sub: 'one machine · 2 cores', cores: 2 }, db: null },

  { n: 2, users: 10000, usersLabel: '10,000', load: 0.125,
    box: { name: 'APP', sub: '4 cores', cores: 4 },
    db: { name: 'DATABASE', sub: 'its own machine' } },

  { n: 3, users: 50000, usersLabel: '50,000', load: 0.25,
    box: { name: 'APP · BIG BOX', sub: '4 → 32 cores', cores: 32 },
    db: { name: 'DATABASE', sub: 'own machine' } },

  { n: 4, users: 200000, usersLabel: '200,000', load: 0.3958, box: null, db: null },

  { n: 5, users: 1000000, usersLabel: '1,000,000', load: 0.5521, box: null,
    db: { name: 'DATABASE', sub: 'one machine' } },

  { n: 6, users: 3000000, usersLabel: '3,000,000', load: 0.6771, box: null,
    db: { name: 'MAIN DB', sub: 'writes only' } },

  { n: 7, users: 10000000, usersLabel: '10,000,000', load: 0.8021, box: null,
    db: { name: 'DATABASE', sub: 'one machine' } },

  { n: 8, users: 30000000, usersLabel: '30,000,000', load: 0.8958, box: null,
    db: { name: 'DATABASE', sub: 'counts, later' } },

  { n: 9, users: 100000000, usersLabel: '100,000,000', load: 1, box: null, db: null },

  { n: 10, users: null, usersLabel: '30M → 100M', load: 1, box: null, db: null },
];

/** Per-step packet journeys (edges, pill labels, kinds). */
const FLOWS: Record<number, DiagramFlow[]> = {
  1: [{ hops: [
    { edge: 'sc-e-u-app', label: 'GET', kind: 'get' },
  ] }],

  2: [
    { hops: [
      { edge: 'sc-e-u-app', label: 'GET', kind: 'get' },
      { edge: 'sc-e-app-db', label: 'SQL', kind: 'sql' },
    ] },
    { hops: [
      { edge: 'sc-e-u-app', label: 'POST', kind: 'post' },
      { edge: 'sc-e-app-db', label: 'SQL', kind: 'sql' },
    ], gap: 700 },
  ],

  3: [
    { hops: [
      { edge: 'sc-e-u-app', label: 'GET', kind: 'get' },
      { edge: 'sc-e-app-db', label: 'SQL', kind: 'sql' },
    ] },
    { hops: [
      { edge: 'sc-e-u-app', label: 'POST', kind: 'post' },
      { edge: 'sc-e-app-db', label: 'SQL', kind: 'sql' },
    ], gap: 900 },
  ],

  4: [
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a1', label: 'GET', kind: 'get' },
    ] },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'POST', kind: 'post' },
      { edge: 'sc-e-lb-a3', label: 'POST', kind: 'post' },
    ], gap: 700 },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a2', label: 'GET', kind: 'get' },
    ], gap: 900, fail: true, skip: (s) => s !== 4 },
  ],

  5: [
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a1', label: 'GET', kind: 'get' },
      { edge: 'sc-e-a-cache', label: 'HIT', kind: 'hit' },
    ], res: true },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'POST', kind: 'post' },
      { edge: 'sc-e-lb-a3', label: 'POST', kind: 'post' },
      { edge: 'sc-e-a-cache', label: 'MISS', kind: 'miss' },
      { edge: 'sc-e-cache-db', label: 'SQL', kind: 'sql' },
    ], gap: 1000 },
  ],

  6: [
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a1', label: 'GET', kind: 'get' },
      { edge: 'sc-e-a-rc', label: 'HIT', kind: 'hit' },
    ], res: true },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'POST', kind: 'post' },
      { edge: 'sc-e-lb-a3', label: 'POST', kind: 'post' },
      { edge: 'sc-e-a-db', label: 'SQL', kind: 'sql' },
    ], gap: 1000 },
    { hops: [{ edge: 'sc-e-db-rc1', label: 'SQL', kind: 'sql' }], gap: 600 },
  ],

  7: [
    { hops: [{ edge: 'sc-e-key-a1', label: 'ID', kind: 'id' }] },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a1', label: 'GET', kind: 'get' },
      { edge: 'sc-e-a-db', label: 'SQL', kind: 'sql' },
    ], gap: 600 },
    { hops: [{ edge: 'sc-e-key-a3', label: 'ID', kind: 'id' }], gap: 900 },
  ],

  8: [
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a1', label: 'GET', kind: 'get' },
      { edge: 'sc-e-a-queue', label: 'CLICK', kind: 'click' },
    ] },
    { hops: [{ edge: 'sc-e-queue-workers', label: 'CLICK', kind: 'click' }],
      gap: 900, slow: true },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'POST', kind: 'post' },
      { edge: 'sc-e-lb-a3', label: 'POST', kind: 'post' },
      { edge: 'sc-e-db-workers', label: 'SQL', kind: 'sql' },
    ], gap: 1100 },
  ],

  9: [
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a2', label: 'GET', kind: 'get' },
      { edge: 'sc-e-a-s1', label: 'AZ3K9', kind: 'id' },
    ], fail: true, skip: (s) => s !== 9 },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a2', label: 'GET', kind: 'get' },
      { edge: 'sc-e-a-sb1', label: 'AZ3K9', kind: 'id' },
    ], gap: 1300, skip: (s) => s !== 9 },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'POST', kind: 'post' },
      { edge: 'sc-e-lb-a1', label: 'POST', kind: 'post' },
      { edge: 'sc-e-a-s0', label: 'SQL', kind: 'sql' },
    ], gap: 1400 },
  ],

  10: [
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a1', label: 'GET', kind: 'get' },
      { edge: 'sc-e-a-s0', label: 'AZ3K9', kind: 'id' },
    ] },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'POST', kind: 'post' },
      { edge: 'sc-e-lb-a3', label: 'POST', kind: 'post' },
      { edge: 'sc-e-a-key10', label: 'ID', kind: 'id' },
    ], gap: 800 },
    { hops: [
      { edge: 'sc-e-u-lb', label: 'GET', kind: 'get' },
      { edge: 'sc-e-lb-a1', label: 'GET', kind: 'get' },
      { edge: 'sc-e-a-queue10', label: 'CLICK', kind: 'click' },
    ], gap: 900 },
  ],
};

/** Edge -> node pulsed when a packet completes that edge. */
const EDGE_TO_NODE: Record<string, string> = {
  'sc-e-u-app': 'sc-n-box',
  'sc-e-u-lb': 'sc-n-lb',
  'sc-e-lb-a1': 'sc-n-app1',
  'sc-e-lb-a2': 'sc-n-app2',
  'sc-e-lb-a3': 'sc-n-app3',
  'sc-e-app-db': 'sc-n-db',
  'sc-e-a-store': 'sc-n-store',
  'sc-e-a-cache': 'sc-n-cache',
  'sc-e-cache-db': 'sc-n-db',
  'sc-e-a-rc': 'sc-n-rc1',
  'sc-e-a-db': 'sc-n-db',
  'sc-e-db-rc1': 'sc-n-rc1',
  'sc-e-db-rc2': 'sc-n-rc2',
  'sc-e-key-a1': 'sc-n-app1',
  'sc-e-key-a2': 'sc-n-app2',
  'sc-e-key-a3': 'sc-n-app3',
  'sc-e-a-queue': 'sc-n-queue',
  'sc-e-queue-workers': 'sc-n-workers',
  'sc-e-db-workers': 'sc-n-workers',
  'sc-e-a-s0': 'sc-n-shard0',
  'sc-e-a-s1': 'sc-n-shard1',
  'sc-e-a-s2': 'sc-n-shard2',
  'sc-e-a-sb1': 'sc-n-sb1',
  'sc-e-s0-sb0': 'sc-n-sb0',
  'sc-e-s1-sb1': 'sc-n-sb1',
  'sc-e-s2-sb2': 'sc-n-sb2',
  'sc-e-a-queue10': 'sc-n-queue10',
  'sc-e-a-key10': 'sc-n-keysvc10',
};

/** Live users/load values carried between steps (animated counter). */
let curUsers = 1000;
let curLoad = 0.0625;

/** Per-step DOM copy: box/db labels, core squares, failure states. */
function onStep(step: number, api: DiagramStepApi, instant: boolean): void {
  const st = STEPS[step - 1];

  if (st.box) {
    api.text('sc-box-name', st.box.name);
    api.text('sc-box-sub', st.box.sub);
  }
  if (st.db) {
    api.text('sc-db-name', st.db.name);
    api.text('sc-db-sub', st.db.sub);
  }

  // Core squares fill up to the box's core count (staggered at step 3).
  const want = st.box ? st.box.cores : 0;
  for (let i = 0; i < 32; i += 1) {
    const on = i < want;
    if (on && !instant && step === 3) {
      api.later(i * 14, () => api.cls(`sc-core-${i}`, 'on', true));
    } else {
      api.cls(`sc-core-${i}`, 'on', on);
    }
  }

  // Step 9: shard 1's primary failed, its standby was promoted.
  const down = step === 9;
  api.text('sc-shard1-sub', down ? 'primary down' : 'by hash');
  api.text('sc-sb1-sub', down ? 'promoted' : 'ready');
  api.attr('sc-shard1-x', 'opacity', down ? '1' : '0');
  api.attr('sc-sb1-check', 'opacity', down ? '1' : '0');
  api.cls('sc-n-shard1', 'is-bad', down);
  api.cls('sc-n-sb1', 'is-ok', down);

  // Step 4: app 2 is down, the health check pulls it out of rotation.
  const a2 = step === 4;
  api.cls('sc-n-app2', 'is-bad', a2);
  api.attr('sc-app2-x', 'opacity', a2 ? '1' : '0');
  api.edgeState('sc-e-lb-a2', a2 ? 'dim' : '');
  api.edgeState('sc-e-a-s1', down ? 'bad' : '');
  api.edgeState('sc-e-a-sb1', '');

  // Users count + load bar animate toward the step's values.
  const to = st.users ?? 100000000;
  api.count({
    textId: 'sc-users-count',
    from: curUsers,
    to,
    format: compact,
    final: st.users === null ? st.usersLabel ?? '' : compact(to),
    loadId: 'sc-load-fill',
    fromLoad: curLoad,
    toLoad: st.load ?? 0,
    dur: instant ? 0 : 460,
  });
  curUsers = to;
  curLoad = st.load ?? 0;
}

export const SCALING_DIAGRAM: DiagramSpec = {
  viewBox: '0 0 720 460',
  visibility: 'attributes',
  stepMs: 4200,
  finalStepMs: 6000,
  flowCycle: 3400,
  stageId: 'sc-stage',
  packetsId: 'sc-packets',
  steps: STEPS,
  flows: (step) => FLOWS[step] ?? [],
  edgeToNode: EDGE_TO_NODE,
  onStep,
};
