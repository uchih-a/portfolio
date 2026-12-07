import type { DiagramFlow, DiagramSpec, DiagramStep, DiagramStepApi } from './diagram';

/**
 * Fabric retail diagram data — slide 3 ("FULL-STACK PRODUCTS").
 *
 * Ported from the source `hero-3.html` engine: eleven steps take one
 * record from six operational systems through Data Factory into the
 * Bronze / Silver / Gold layers of OneLake, then out to Power BI, data
 * science and a data agent, with a data-trust meter filling as the
 * platform matures. All ids are prefixed `fb-` so the two diagrams
 * never collide in the same document.
 */

const SRC = ['fb-e-src-r1', 'fb-e-src-r2', 'fb-e-src-r3', 'fb-e-src-r4', 'fb-e-src-r5', 'fb-e-src-r6'];
const LAYERS = ['fb-n-bronze', 'fb-n-silver', 'fb-n-gold'];
const MED = ['fb-e-fac-bronze', 'fb-e-bronze-dia', 'fb-e-dia-silver', 'fb-e-silver-gold', 'fb-e-dia-quar'];
const MED5 = ['fb-n-diamond', 'fb-n-quarantine', ...MED];
const STAR = [
  'fb-n-star', 'fb-n-fact', 'fb-n-dimdate', 'fb-n-dimcustomer', 'fb-n-dimproduct',
  'fb-n-dimstore', 'fb-n-dimpromotion', 'fb-n-chip', 'fb-e-row-fact',
  'fb-e-fact-date', 'fb-e-fact-cust', 'fb-e-fact-prod', 'fb-e-fact-store', 'fb-e-fact-promo',
];
const S1 = ['fb-n-sources', 'fb-n-meter'];
const S2 = [...S1, 'fb-n-band', ...LAYERS];
const S3 = [...S2, 'fb-n-factory', 'fb-n-runlog', ...SRC, 'fb-e-fac-bronze'];
const S5 = [...S3, ...MED5];
const S6 = [...S1, 'fb-n-band', 'fb-n-factory', 'fb-n-runlog', ...SRC, ...STAR];
const S7 = [...S5, 'fb-n-pbi', 'fb-e-gold-pbi'];
const S8 = [...S7, 'fb-n-ds', 'fb-n-mltables', 'fb-e-gold-ds', 'fb-e-ds-ml', 'fb-e-ml-gold'];
const S9 = [...S8, 'fb-n-agent', 'fb-n-manager', 'fb-e-gold-da', 'fb-e-da-gold', 'fb-e-mgr-da'];
const S10 = [...S9, 'fb-n-gov'];

const STEPS: DiagramStep[] = [
  { n: 1, meter: 0.08, stage: 'scattered', ids: S1 },
  { n: 2, meter: 0.18, stage: 'one home', ids: S2 },
  { n: 3, meter: 0.30, stage: 'connected', ids: S3 },
  { n: 4, meter: 0.42, stage: 'raw but safe', ids: S3 },
  { n: 5, meter: 0.56, stage: 'clean', ids: S5 },
  { n: 6, meter: 0.68, stage: 'modelled', ids: S6 },
  { n: 7, meter: 0.78, stage: 'reported', ids: S7 },
  { n: 8, meter: 0.88, stage: 'predictive', ids: S8 },
  { n: 9, meter: 0.95, stage: 'conversational', ids: S9 },
  { n: 10, meter: 0.98, stage: 'governed', ids: S10 },
  { n: 11, meter: 1, stage: 'trusted', ids: S10 },
];

/** The step-11 journeys, alternating sale / question. */
const SALE_FLOW: DiagramFlow = {
  sale: true,
  scale: 1.3,
  hops: [
    { edge: 'fb-e-src-r1', label: 'SALE', kind: 'id' },
    { edge: 'fb-e-fac-bronze', label: 'SALE', kind: 'id' },
    { edge: 'fb-e-bronze-dia', label: 'SALE', kind: 'id' },
    { edge: 'fb-e-dia-silver', label: 'SALE', kind: 'id' },
    { edge: 'fb-e-silver-gold', label: 'SALE', kind: 'id' },
  ],
  split: [
    { edge: 'fb-e-gold-pbi', label: 'ROW', kind: 'id' },
    { edge: 'fb-e-gold-ds', label: 'FEATURE', kind: 'id' },
    { edge: 'fb-e-gold-da', label: 'DEFS', kind: 'id' },
  ],
};

const ASK_FLOW: DiagramFlow = {
  back: true,
  light: ['fb-n-gold', 'fb-n-mltables'],
  hops: [
    { edge: 'fb-e-mgr-da', label: 'QUERY', kind: 'id' },
    { edge: 'fb-e-da-gold', label: 'QUERY', kind: 'id' },
  ],
};

/** Per-step packet journeys (steps 3-10; step 11 alternates). */
const FLOWS: Record<number, DiagramFlow[]> = {
  3: [
    { hops: [{ edge: 'fb-e-src-r1', label: 'SALE', kind: 'id' }] },
    { hops: [{ edge: 'fb-e-src-r2', label: 'CUST', kind: 'id' }], gap: 400 },
    { hops: [{ edge: 'fb-e-src-r3', label: 'SKU', kind: 'id' }], gap: 400 },
    { hops: [{ edge: 'fb-e-src-r4', label: 'STORE', kind: 'id' }], gap: 400 },
    { hops: [{ edge: 'fb-e-src-r5', label: 'STOCK', kind: 'id' }], gap: 400 },
    { hops: [{ edge: 'fb-e-fac-bronze', label: 'BATCH', kind: 'job' }], gap: 700 },
  ],

  4: [
    { hops: [{ edge: 'fb-e-fac-bronze', label: 'BATCH', kind: 'job' }] },
    { hops: [{ edge: 'fb-e-fac-bronze', label: 'BATCH', kind: 'job' }], gap: 700 },
  ],

  5: [
    { hops: [
      { edge: 'fb-e-fac-bronze', label: 'VALID', kind: 'id' },
      { edge: 'fb-e-bronze-dia', label: 'VALID', kind: 'id' },
      { edge: 'fb-e-dia-silver', label: 'VALID', kind: 'id' },
    ] },
    { hops: [
      { edge: 'fb-e-fac-bronze', label: 'VALID', kind: 'id' },
      { edge: 'fb-e-bronze-dia', label: 'VALID', kind: 'id' },
      { edge: 'fb-e-dia-silver', label: 'VALID', kind: 'id' },
    ], gap: 700 },
    { hops: [{ edge: 'fb-e-dia-quar', label: 'INVALID', kind: 'bad' }], gap: 1400 },
    { hops: [
      { edge: 'fb-e-fac-bronze', label: 'VALID', kind: 'id' },
      { edge: 'fb-e-bronze-dia', label: 'VALID', kind: 'id' },
      { edge: 'fb-e-dia-silver', label: 'VALID', kind: 'id' },
    ], gap: 700 },
  ],

  6: [
    { hops: [{ edge: 'fb-e-row-fact', label: 'ROW', kind: 'id' }] },
    { hops: [{ edge: 'fb-e-row-fact', label: 'ROW', kind: 'id' }], gap: 900 },
  ],

  7: [
    { hops: [{ edge: 'fb-e-gold-pbi', label: 'SQL', kind: 'sql' }] },
    { hops: [{ edge: 'fb-e-gold-pbi', label: 'SQL', kind: 'sql' }], gap: 900 },
  ],

  8: [
    { hops: [{ edge: 'fb-e-gold-ds', label: 'FEATURE', kind: 'id' }] },
    { hops: [
      { edge: 'fb-e-ds-ml', label: 'PRED', kind: 'id' },
      { edge: 'fb-e-ml-gold', label: 'PRED', kind: 'id' },
      { edge: 'fb-e-gold-pbi', label: 'PRED', kind: 'id' },
    ], gap: 900 },
    { hops: [{ edge: 'fb-e-gold-ds', label: 'FEATURE', kind: 'id' }], gap: 900 },
  ],

  9: [
    { hops: [
      { edge: 'fb-e-mgr-da', label: 'QUERY', kind: 'id' },
      { edge: 'fb-e-da-gold', label: 'QUERY', kind: 'id' },
    ], back: true },
    { hops: [
      { edge: 'fb-e-mgr-da', label: 'QUERY', kind: 'id' },
      { edge: 'fb-e-da-gold', label: 'QUERY', kind: 'id' },
    ], gap: 1600, back: true },
  ],

  10: [
    { hops: [
      { edge: 'fb-e-fac-bronze', label: 'BATCH', kind: 'job' },
      { edge: 'fb-e-bronze-dia', label: 'BATCH', kind: 'job' },
      { edge: 'fb-e-dia-silver', label: 'BATCH', kind: 'job' },
      { edge: 'fb-e-silver-gold', label: 'BATCH', kind: 'job' },
    ] },
    { hops: [{ edge: 'fb-e-gold-pbi', label: 'SQL', kind: 'sql' }], gap: 900 },
    { hops: [
      { edge: 'fb-e-ds-ml', label: 'PRED', kind: 'id' },
      { edge: 'fb-e-ml-gold', label: 'PRED', kind: 'id' },
      { edge: 'fb-e-gold-pbi', label: 'PRED', kind: 'id' },
    ], gap: 900 },
  ],
};

/** Edge -> node pulsed when a packet completes that edge. */
const EDGE_TO_NODE: Record<string, string> = {
  'fb-e-src-r1': 'fb-n-factory',
  'fb-e-src-r2': 'fb-n-factory',
  'fb-e-src-r3': 'fb-n-factory',
  'fb-e-src-r4': 'fb-n-factory',
  'fb-e-src-r5': 'fb-n-factory',
  'fb-e-src-r6': 'fb-n-factory',
  'fb-e-fac-bronze': 'fb-n-bronze',
  'fb-e-bronze-dia': 'fb-n-diamond',
  'fb-e-dia-silver': 'fb-n-silver',
  'fb-e-silver-gold': 'fb-n-gold',
  'fb-e-dia-quar': 'fb-n-quarantine',
  'fb-e-row-fact': 'fb-n-fact',
  'fb-e-gold-pbi': 'fb-n-pbi',
  'fb-e-gold-ds': 'fb-n-ds',
  'fb-e-gold-da': 'fb-n-agent',
  'fb-e-ds-ml': 'fb-n-mltables',
  'fb-e-ml-gold': 'fb-n-gold',
  'fb-e-da-gold': 'fb-n-gold',
  'fb-e-mgr-da': 'fb-n-agent',
  'fb-e-fact-date': 'fb-n-dimdate',
  'fb-e-fact-cust': 'fb-n-dimcustomer',
  'fb-e-fact-prod': 'fb-n-dimproduct',
  'fb-e-fact-store': 'fb-n-dimstore',
  'fb-e-fact-promo': 'fb-n-dimpromotion',
};

/** Per-step DOM copy: layer fills, governance pulses, trust meter. */
function onStep(step: number, api: DiagramStepApi, instant: boolean): void {
  const st = STEPS[step - 1];

  api.cls('fb-n-bronze', 'filled', step >= 4);
  api.cls('fb-n-silver', 'filled', step >= 5);
  api.cls('fb-n-gold', 'filled', step >= 7);
  api.cls('fb-b-sec', 'pulse', step >= 10);
  api.cls('fb-b-mon', 'pulse', step >= 10);
  api.cls('fb-b-dep', 'pulse', step >= 10);

  api.style('fb-meter-fill', 'width', `${92 * (st.meter ?? 0)}px`);
  api.text('fb-meter-stage', st.stage ?? '');

  // Instant applications (reduced-motion static frame) need no timers.
  void instant;
}

/** Step-11 sale narration: the trust meter walks the layers as it goes. */
function onFlowStart(flow: DiagramFlow, step: number, api: DiagramStepApi): void {
  if (!flow.sale) return;
  const at = (ms: number, stage: string): void => {
    api.later(ms, () => {
      if (api.currentStep() === step) api.text('fb-meter-stage', stage);
    });
  };
  at(1560, 'raw but safe');
  at(3120, 'clean');
  at(3900, 'modelled');
  at(5600, 'trusted');
}

export const FABRIC_DIAGRAM: DiagramSpec = {
  viewBox: '0 30 720 422',
  visibility: 'ids',
  stepMs: 4200,
  finalStepMs: 6000,
  flowCycle: 3400,
  stageId: 'fb-stage',
  packetsId: 'fb-packets',
  steps: STEPS,
  flows: (step, alt) => {
    if (step === 11) return [alt ? ASK_FLOW : SALE_FLOW];
    return FLOWS[step] ?? [];
  },
  edgeToNode: EDGE_TO_NODE,
  onStep,
  onFlowStart,
};
