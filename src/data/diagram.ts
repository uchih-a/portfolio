/**
 * Shared types for the hero's looping diagram engine.
 *
 * Each diagram (the "scaling" shrt diagram on slide 2, the "fabric"
 * retail diagram on slide 3) keeps its own STEPS / FLOWS data module:
 *   src/data/scalingDiagram.ts
 *   src/data/fabricDiagram.ts
 * The reusable engine + wrapper component lives at
 *   src/components/sections/hero/diagrams/HeroDiagram.tsx
 */

/** Packet pill variant, from the source diagram engine. */
export type PacketKind =
  | 'get'
  | 'post'
  | 'sql'
  | 'hit'
  | 'miss'
  | 'id'
  | 'click'
  | 'job'
  | 'bad'
  | 'ans'
  | 'res';

/** One leg of a packet journey: the edge id it travels and its pill. */
export interface DiagramHop {
  edge: string;
  label: string;
  kind: PacketKind;
}

/** One packet journey launched while a step is on screen. */
export interface DiagramFlow {
  hops: DiagramHop[];
  /** Delay before this flow starts (ms), also staggered between flows. */
  gap?: number;
  /** Slower hop duration (1500ms instead of 780ms). */
  slow?: boolean;
  /** The packet dies at the final node instead of arriving. */
  fail?: boolean;
  /** Spawn a reversed result packet when the flow completes. */
  res?: boolean;
  /** Spawn a reversed answer packet when the flow completes. */
  back?: boolean;
  backLabel?: string;
  /** Extra packets fanned out from the final node when the flow completes. */
  split?: DiagramHop[];
  /** Node ids to light up when the flow completes. */
  light?: string[];
  /** Step-11 journeys, alternating sale / question. */
  sale?: boolean;
  /** Extra pill scale. */
  scale?: number;
  /** Skip this flow at a given step (per-step conditional packets). */
  skip?: (step: number) => boolean;
}

/** One autoplay step of a diagram. */
export interface DiagramStep {
  /** 1-based step number. */
  n: number;
  /** Autoplay hold for this step (ms); defaults to the spec's stepMs. */
  ms?: number;
  /** Visible node/edge ids for this step ('ids' visibility mode). */
  ids?: string[];
  /** users count + load bar (scaling diagram). */
  users?: number | null;
  usersLabel?: string;
  load?: number;
  /** single-box copy + core squares (scaling diagram). */
  box?: { name: string; sub: string; cores: number } | null;
  db?: { name: string; sub: string } | null;
  /** data-trust meter (fabric diagram). */
  meter?: number;
  stage?: string;
}

/** DOM helpers handed to per-diagram step callbacks. */
export interface DiagramStepApi {
  /** Set an element's textContent. */
  text(id: string, value: string): void;
  /** Set an attribute on an element. */
  attr(id: string, name: string, value: string): void;
  /** Toggle a class on an element. */
  cls(id: string, className: string, on: boolean): void;
  /** Set a CSS property on an element. */
  style(id: string, prop: string, value: string): void;
  /**
   * Set an edge's visual state: '' normal, 'dim' faded, 'bad' red,
   * 'ok' green (arrowheads follow).
   */
  edgeState(edgeId: string, mode: '' | 'dim' | 'bad' | 'ok'): void;
  /** Engine-managed timer, cancelled with the step's other timers. */
  later(ms: number, fn: () => void): void;
  /** The step currently on screen. */
  currentStep(): number;
  /**
   * Animate a numeric counter: text content from `from` to `to` over
   * `dur` ms, optionally driving a load-bar width 0..1.
   */
  count(opts: {
    textId: string;
    from: number;
    to: number;
    format: (value: number) => string;
    final: string;
    loadId?: string;
    fromLoad?: number;
    toLoad?: number;
    dur?: number;
  }): void;
}

/** Engine + per-diagram configuration, supplied by each data module. */
export interface DiagramSpec {
  viewBox: string;
  /**
   * How visibility is decided per step:
   *  - 'attributes': stage elements carry data-step / data-until /
   *    data-steps attributes (scaling diagram);
   *  - 'ids': each step lists the visible node/edge ids (fabric diagram).
   */
  visibility: 'attributes' | 'ids';
  /** Default autoplay hold per step (ms). */
  stepMs: number;
  /** Hold for the final "whole picture" step (ms) before the reset. */
  finalStepMs: number;
  /** Packet journeys relaunch on this cadence while a step is on screen. */
  flowCycle: number;
  /** id of the stage group inside the SVG. */
  stageId: string;
  /** id of the group appended packets are placed into. */
  packetsId: string;
  steps: DiagramStep[];
  /** Packet journeys for a step; `alt` alternates on the final step. */
  flows: (step: number, alt: boolean) => DiagramFlow[];
  /** Edge id -> node id pulsed when a packet arrives on that edge. */
  edgeToNode: Record<string, string>;
  /** Per-step DOM copy (counters, labels, per-step node states). */
  onStep?: (step: number, api: DiagramStepApi, instant: boolean) => void;
  /** Called when a flow starts (e.g. the fabric sale narration). */
  onFlowStart?: (flow: DiagramFlow, step: number, api: DiagramStepApi) => void;
}
