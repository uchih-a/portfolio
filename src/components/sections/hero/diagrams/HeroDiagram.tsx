import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { DiagramFlow, DiagramHop, DiagramSpec, DiagramStepApi } from '../../../../data/diagram';
import { useReducedMotion } from '../../../../hooks/useReducedMotion';
import './diagram.css';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** easeInOutCubic, the source engine's only easing curve. */
const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

interface PacketHop {
  id: string;
  path: SVGPathElement;
  len: number;
  label: string;
  kind: string;
}

interface Packet {
  el: SVGGElement;
  hops: PacketHop[];
  i: number;
  dir: 1 | -1;
  t: number;
  dur: number;
  dying: boolean;
  done: boolean;
  failAtEnd?: boolean;
  scale: number;
  onDone?: () => void;
}

interface SpawnOptions {
  dir?: 1 | -1;
  dur?: number;
  scale?: number;
  fail?: boolean;
  backLabel?: string;
  backKind?: string;
  onDone?: () => void;
}

interface EdgeIndex {
  g: SVGGElement;
  line: SVGPathElement;
  tip: SVGPathElement;
  len: number;
  drawn: boolean;
  /** The marker the tip path started with (restored on state reset). */
  marker: string;
}

interface CountAnim {
  textEl: Element;
  loadEl: Element | null;
  from: number;
  to: number;
  fromLoad: number;
  toLoad: number;
  t: number;
  dur: number;
  format: (value: number) => string;
  final: string;
}

/**
 * HeroDiagram — the reusable looping-diagram engine ported from the
 * source `hero-2.html` / `hero-3.html` files.
 *
 * It renders whatever static SVG markup its children provide (defs +
 * stage + packet group, all ids prefixed per diagram) and drives it
 * exactly like the source engine, minus every piece of explanatory UI
 * (header, controls, action bar, step card, timeline strip, caption,
 * tooltip, callout + leader line) and minus every input handler:
 *
 *  - steps advance on the file's own timing (stepMs, flowCycle), the
 *    final step holds `finalStepMs`, then the loop resets smoothly to
 *    step 1 and repeats forever;
 *  - edges draw on (stroke-dashoffset over 500ms, dashed edges via a
 *    solid ghost that cross-fades into the dash pattern) and request
 *    pills travel the connectors, pulsing the node they arrive at;
 *  - visibility is per step: either from data-step/data-steps
 *    attributes on the stage elements, or from each step's id list;
 *  - it pauses when its slide is not current (`active`), when the tab
 *    is hidden, or when it is off screen (IntersectionObserver), and
 *    resumes in place;
 *  - under prefers-reduced-motion it renders one static, fully built
 *    final step with the flows' paths highlighted, no packets.
 */
export default function HeroDiagram({
  spec,
  active,
  ariaLabel,
  children,
}: {
  spec: DiagramSpec;
  /** True only while the diagram's slide is the current hero slide. */
  active: boolean;
  /** Accessible name for the diagram (role="img"). */
  ariaLabel: string;
  /** The diagram's SVG contents: defs, stage group, packets group. */
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const engineRef = useRef<Engine | null>(null);

  /* Build the engine once against the static SVG markup. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const engine = buildEngine(root, spec);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [spec]);

  /* Drive start/stop (and the reduced-motion static frame). */
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.reduced = reduced;
    engine.active = active;
    if (reduced) {
      engine.renderStatic();
    } else {
      engine.syncRunning();
    }
  }, [active, reduced]);

  return (
    <div className="hdg" ref={rootRef}>
      <svg
        className="hdg-svg"
        viewBox={spec.viewBox}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={ariaLabel}
      >
        {children}
      </svg>
    </div>
  );
}

/* ==================================================================== *
 * Engine (a faithful port of the source diagram engine, autoplay only)
 * ==================================================================== */

interface Engine {
  reduced: boolean;
  active: boolean;
  syncRunning(): void;
  renderStatic(): void;
  destroy(): void;
}

function buildEngine(root: HTMLElement, spec: DiagramSpec): Engine {
  const stage = root.querySelector<SVGGElement>(`#${spec.stageId}`);
  const packetsG = root.querySelector<SVGGElement>(`#${spec.packetsId}`);
  if (!stage || !packetsG) {
    return {
      reduced: false,
      active: false,
      syncRunning: () => undefined,
      renderStatic: () => undefined,
      destroy: () => undefined,
    };
  }

  const stageEl: SVGGElement = stage;
  const packetsGroup: SVGGElement = packetsG;

  /* Clear anything a previous incarnation left behind (StrictMode). */
  packetsGroup.replaceChildren();
  stageEl.querySelectorAll('.edge-ghost').forEach((el) => el.remove());

  const groups = Array.from(stageEl.querySelectorAll<Element>('.n, .eg'));
  const edges: Record<string, EdgeIndex> = {};
  stageEl.querySelectorAll<SVGGElement>('.eg').forEach((g) => {
    const edgeId = g.id.replace('-g-', '-'); // 'sc-g-e-u-app' -> 'sc-e-u-app'
    const line = g.querySelector<SVGPathElement>('.edge');
    const tip = g.querySelector<SVGPathElement>('.tip-path');
    if (!line || !tip) return;
    edges[edgeId] = {
      g,
      line,
      tip,
      len: 0,
      drawn: false,
      marker: tip.getAttribute('marker-end') ?? '',
    };
  });

  const markerFor = (edgeId: string, name: string): string => {
    const prefix = edgeId.split('-')[0]; // 'sc' | 'fb'
    return `url(#${prefix}-${name})`;
  };

  const byId = (id: string): Element | null => root.querySelector(`#${id}`);

  /* ------------------------- engine state ------------------------- */
  let step = 0;
  let stepClock = 0;
  let flowClock = 0;
  let alt = false;
  let rafId: number | null = null;
  let lastT = 0;
  let inView = true;
  let running = false;
  let reduced = false;
  let active = false;
  let packets: Packet[] = [];
  let flowTimers: number[] = [];
  let laterTimers: number[] = [];
  let drawTimers: number[] = [];
  let visTimer: number | null = null;
  let countAnim: CountAnim | null = null;
  let hotCounts: Record<string, number> = {};
  let onPrev = new Set<Element>();
  let io: IntersectionObserver | null = null;

  /* ---------------------- step DOM helpers ----------------------- */
  const api: DiagramStepApi = {
    text: (id, value) => {
      const el = byId(id);
      if (el) el.textContent = value;
    },
    attr: (id, name, value) => {
      byId(id)?.setAttribute(name, value);
    },
    cls: (id, className, on) => {
      const el = byId(id);
      if (el) el.classList.toggle(className, on);
    },
    style: (id, prop, value) => {
      const el = byId(id) as HTMLElement | null;
      if (el) el.style.setProperty(prop, value);
    },
    edgeState: (edgeId, mode) => setEdgeState(edgeId, mode),
    later: (ms, fn) => {
      /* Kept apart from the flow timers: these belong to the current
       * step's copy/stagger and must survive the flow relaunch that
       * follows applyVisibility (the source engine used raw timeouts). */
      laterTimers.push(window.setTimeout(fn, ms));
    },
    currentStep: () => step,
    count: (opts) => {
      const textEl = byId(opts.textId);
      const loadEl = opts.loadId ? byId(opts.loadId) : null;
      if (!textEl) return;
      const dur = opts.dur ?? 460;
      if (dur === 0 || reduced) {
        textEl.textContent = opts.final;
        (loadEl as HTMLElement | null)?.style.setProperty(
          'width',
          `${96 * (opts.toLoad ?? 0)}px`,
        );
        countAnim = null;
        return;
      }
      countAnim = {
        textEl,
        loadEl,
        from: opts.from,
        to: opts.to,
        fromLoad: opts.fromLoad ?? 0,
        toLoad: opts.toLoad ?? 0,
        t: 0,
        dur,
        format: opts.format,
        final: opts.final,
      };
    },
  };

  /* --------------------- visibility per step --------------------- */
  function stepVisible(el: Element, s: number): boolean {
    const list = el.getAttribute('data-steps');
    if (list) return list.split(',').some((v) => Number(v) === s);
    const a = Number(el.getAttribute('data-step') ?? 1);
    const b = el.hasAttribute('data-until')
      ? Number(el.getAttribute('data-until'))
      : 99;
    return s >= a && s <= b;
  }

  function applyVisibility(s: number, instant = false): void {
    const visIds = new Set(spec.steps[s - 1]?.ids ?? []);
    const onNow = new Set<Element>();
    for (const el of groups) {
      let on: boolean;
      if (spec.visibility === 'ids') {
        const id = el.classList.contains('eg')
          ? el.id.replace('-g-', '-')
          : el.id;
        on = visIds.has(id);
      } else {
        on = stepVisible(el, s);
      }
      if (el.classList.contains('eg')) {
        const edgeId = el.id.replace('-g-', '-');
        if (on && !onPrev.has(el) && !instant && !reduced) drawOn(edgeId);
      }
      if (on) onNow.add(el);
      el.classList.toggle('on', on);
    }
    onPrev = onNow;
    spec.onStep?.(s, api, instant);
  }

  /* ------------------------- edge drawing ------------------------ */
  function drawOn(edgeId: string): void {
    const e = edges[edgeId];
    if (!e || e.drawn) return;
    e.drawn = true;
    if (reduced) return;
    const line = e.line;
    let L = 0;
    try {
      L = line.getTotalLength();
    } catch {
      return;
    }
    e.len = L;
    const dashed = line.classList.contains('dash');
    line.style.transition = 'none';
    line.style.strokeDasharray = `${L} ${L}`;
    line.style.strokeDashoffset = `${L}`;

    if (dashed) {
      /* Dashed edges draw on through a solid ghost that cross-fades
       * into the real dash pattern afterwards. */
      const ghost = line.cloneNode(false) as SVGPathElement;
      ghost.classList.remove('dash');
      ghost.classList.add('edge-ghost');
      ghost.removeAttribute('marker-end');
      ghost.style.opacity = '1';
      line.parentNode?.insertBefore(ghost, line);
      line.style.strokeDasharray = '';
      line.style.strokeDashoffset = '';
      line.style.opacity = '0';
      void line.getBoundingClientRect();
      ghost.style.transition = 'stroke-dashoffset .5s cubic-bezier(.4,0,.2,1)';
      ghost.style.strokeDashoffset = '0';
      drawTimers.push(
        window.setTimeout(() => {
          line.style.transition = 'opacity .18s linear';
          line.style.opacity = '1';
          ghost.style.transition = 'opacity .18s linear';
          ghost.style.opacity = '0';
          drawTimers.push(
            window.setTimeout(() => {
              ghost.remove();
              line.style.transition = '';
              line.style.opacity = '';
            }, 200),
          );
        }, 500),
      );
      return;
    }

    void line.getBoundingClientRect();
    line.style.transition = 'stroke-dashoffset .5s cubic-bezier(.4,0,.2,1)';
    line.style.strokeDashoffset = '0';
    drawTimers.push(
      window.setTimeout(() => {
        line.style.transition = '';
        line.style.strokeDasharray = '';
        line.style.strokeDashoffset = '';
      }, 560),
    );
  }

  function setEdgeState(edgeId: string, mode: '' | 'dim' | 'bad' | 'ok'): void {
    const e = edges[edgeId];
    if (!e) return;
    e.line.classList.toggle('dim', mode === 'dim');
    e.line.classList.toggle('bad', mode === 'bad');
    e.tip.setAttribute(
      'marker-end',
      mode === 'bad'
        ? markerFor(edgeId, 'arw-bad')
        : mode === 'ok'
          ? markerFor(edgeId, 'arw-ok')
          : mode === 'dim'
            ? markerFor(edgeId, 'arw-dim')
            : e.marker,
    );
  }

  /* --------------------------- packets --------------------------- */
  function pillClass(kind: string): string {
    if (kind === 'post') return 'pk--post';
    if (kind === 'id') return 'pk--id';
    if (kind === 'job' || kind === 'click') return 'pk--job';
    if (kind === 'bad') return 'pk--bad';
    if (kind === 'ans') return 'pk--ans';
    if (kind === 'res') return 'pk--res';
    return '';
  }

  function makePacket(label: string, kind: string): SVGGElement {
    const g = document.createElementNS(SVG_NS, 'g');
    let cls = 'pk';
    const pill = pillClass(kind);
    if (pill) cls += ` ${pill}`;
    g.setAttribute('class', cls);
    const w = Math.max(30, label.length * 7 + 16);
    const r = document.createElementNS(SVG_NS, 'rect');
    r.setAttribute('class', 'pk__pill');
    r.setAttribute('x', String(-w / 2));
    r.setAttribute('y', '-9');
    r.setAttribute('width', String(w));
    r.setAttribute('height', '18');
    r.setAttribute('rx', '9');
    g.appendChild(r);
    const t = document.createElementNS(SVG_NS, 'text');
    t.setAttribute('class', 'pk__t');
    t.textContent = label;
    g.appendChild(t);
    g.setAttribute('opacity', '0');
    packetsGroup.appendChild(g);
    return g;
  }

  function setHot(id: string, on: boolean): void {
    const c = hotCounts[id] ?? 0;
    const next = on ? c + 1 : c - 1;
    if (next <= 0) delete hotCounts[id];
    else hotCounts[id] = next;
    refreshHot(id);
  }

  function refreshHot(id: string): void {
    const e = edges[id];
    if (!e) return;
    e.g.classList.toggle('hot', (hotCounts[id] ?? 0) > 0);
  }

  function pulseNode(id: string | undefined): void {
    if (!id) return;
    const el = byId(id);
    if (!el || el.classList.contains('pulse')) return;
    el.classList.add('pulse');
    drawTimers.push(
      window.setTimeout(() => el.classList.remove('pulse'), 360),
    );
  }

  function light(id: string, ms: number): void {
    const el = byId(id);
    if (!el) return;
    el.classList.add('lit');
    drawTimers.push(window.setTimeout(() => el.classList.remove('lit'), ms));
  }

  function spawnPacket(
    hops: DiagramHop[],
    opt: SpawnOptions = {},
  ): Packet | null {
    if (reduced) return null;
    const hs: PacketHop[] = [];
    for (const hop of hops) {
      const e = edges[hop.edge];
      if (!e || !e.g.classList.contains('on')) return null;
      let L = 0;
      try {
        L = e.line.getTotalLength();
      } catch {
        return null;
      }
      hs.push({ id: hop.edge, path: e.line, len: L, label: hop.label, kind: hop.kind });
    }
    const dir: 1 | -1 = opt.dir === -1 ? -1 : 1;
    const back = dir === -1;
    const label = back ? (opt.backLabel ?? '') : hs[0].label;
    const kind = back ? (opt.backKind ?? 'res') : hs[0].kind;
    const el = makePacket(label, kind);
    const p: Packet = {
      el,
      hops: hs,
      i: back ? hs.length - 1 : 0,
      dir,
      t: 0,
      dur: opt.dur ?? 780,
      dying: false,
      done: false,
      scale: opt.scale ?? 1,
      failAtEnd: opt.fail,
      onDone: opt.onDone,
    };
    setHot(hs[p.i].id, true);
    packets.push(p);
    return p;
  }

  function killPackets(): void {
    flowTimers.forEach((t) => window.clearTimeout(t));
    flowTimers = [];
    for (const p of packets) {
      if (p.dying) continue;
      p.dying = true;
      p.hops.forEach((h) => setHot(h.id, false));
      p.el.style.transition = 'opacity .2s linear';
      p.el.style.opacity = '0';
      const el = p.el;
      drawTimers.push(window.setTimeout(() => el.remove(), 220));
    }
    packets = [];
    hotCounts = {};
    for (const e of Object.values(edges)) e.g.classList.remove('hot');
  }

  function launchFlows(s: number): void {
    if (reduced) {
      /* Static highlighted paths instead of motion. */
      for (const f of spec.flows(s, alt)) {
        if (f.skip?.(s)) continue;
        f.hops.forEach((h) => setHot(h.edge, true));
      }
      if (s === spec.steps.length) alt = !alt;
      return;
    }
    let acc = 0;
    for (const f of spec.flows(s, alt)) {
      if (f.skip?.(s)) continue;
      acc += Math.max(400, f.gap ?? 400);
      flowTimers.push(window.setTimeout(() => runFlow(f, s), acc));
    }
    if (s === spec.steps.length) alt = !alt;
  }

  function runFlow(f: DiagramFlow, s: number): void {
    if (s !== step) return;
    spec.onFlowStart?.(f, s, api);
    const p = spawnPacket(f.hops, {
      dur: f.slow ? 1500 : 780,
      scale: f.scale ?? 1,
      fail: !!f.fail,
      onDone: () => {
        if (s !== step) return;
        if (f.split) {
          f.split.forEach((h, i) => {
            flowTimers.push(
              window.setTimeout(() => {
                if (s !== step) return;
                spawnPacket([h], { dur: 700, scale: 1.1 });
              }, i * 180),
            );
          });
          pulseNode(spec.edgeToNode[f.hops[f.hops.length - 1]?.edge]);
        }
        if (f.back) {
          spawnPacket(f.hops.slice(), {
            dir: -1,
            backLabel: f.backLabel ?? 'ANSWER',
            backKind: 'ans',
            dur: 700,
          });
        }
        if (f.res) {
          spawnPacket(f.hops.slice().reverse(), { dir: -1, dur: 640 });
        }
        f.light?.forEach((id) => light(id, 1600));
      },
    });
    if (p && f.fail) p.failAtEnd = true;
  }

  function updatePacket(p: Packet, dt: number): void {
    if (p.dying) return;
    p.t += dt / p.dur;
    while (p.t >= 1) {
      p.t -= 1;
      const cur = p.hops[p.i];
      setHot(cur.id, false);
      pulseNode(spec.edgeToNode[cur.id]);
      if (p.dir === 1) p.i += 1;
      else p.i -= 1;
      if (p.dir === 1 ? p.i >= p.hops.length : p.i < 0) {
        finishPacket(p);
        return;
      }
      setHot(p.hops[p.i].id, true);
    }
    const h = p.hops[p.i];
    const prog = easeInOutCubic(Math.max(0, Math.min(1, p.t)));
    const d = p.dir === 1 ? h.len * prog : h.len * (1 - prog);
    let pt: DOMPoint;
    try {
      pt = h.path.getPointAtLength(Math.max(0, Math.min(h.len, d)));
    } catch {
      finishPacket(p);
      return;
    }
    const k = p.dir === 1 ? p.i + p.t : p.hops.length - 1 - p.i + p.t;
    const ov = k / p.hops.length;
    const op = Math.max(0, Math.min(1, Math.min(ov / 0.1, (1 - ov) / 0.1)));
    const sc = (0.6 + 0.4 * Math.min(1, ov / 0.1)) * p.scale;
    p.el.setAttribute(
      'transform',
      `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) scale(${sc.toFixed(3)})`,
    );
    p.el.style.opacity = op.toFixed(3);
  }

  function finishPacket(p: Packet): void {
    if (p.done) return;
    p.done = true;
    p.hops.forEach((h) => setHot(h.id, false));
    if (p.failAtEnd) {
      /* Dies at the failed node: fade out, no arrival pulse. */
      p.dying = true;
      p.el.style.transition = 'opacity .2s linear';
      p.el.style.opacity = '0';
      const el = p.el;
      drawTimers.push(window.setTimeout(() => el.remove(), 220));
    } else {
      p.el.remove();
    }
    packets = packets.filter((x) => x !== p);
    if (!p.failAtEnd) p.onDone?.();
  }

  function rebuildFlows(s: number): void {
    killPackets();
    if (reduced) {
      launchFlows(s);
      return;
    }
    flowTimers.push(window.setTimeout(() => launchFlows(s), 560));
  }

  /* ------------------------- users counter ------------------------ */
  function tickCount(dt: number): void {
    const a = countAnim;
    if (!a) return;
    a.t += dt;
    const p = Math.min(1, a.t / a.dur);
    const e = easeInOutCubic(p);
    const v = a.from + (a.to - a.from) * e;
    const load = a.fromLoad + (a.toLoad - a.fromLoad) * e;
    a.textEl.textContent = a.format(v);
    (a.loadEl as HTMLElement | null)?.style.setProperty(
      'width',
      `${96 * load}px`,
    );
    if (p >= 1) {
      a.textEl.textContent = a.final;
      (a.loadEl as HTMLElement | null)?.style.setProperty(
        'width',
        `${96 * a.toLoad}px`,
      );
      countAnim = null;
    }
  }

  /* ------------------------- state machine ------------------------ */
  function stepMsFor(s: number): number {
    const st = spec.steps[s - 1];
    if (st?.ms !== undefined) return st.ms;
    return s === spec.steps.length ? spec.finalStepMs : spec.stepMs;
  }

  function setStep(s: number, opts: { instant?: boolean } = {}): void {
    s = Math.max(1, Math.min(spec.steps.length, s));
    if (s === step) return;
    step = s;
    laterTimers.forEach((t) => window.clearTimeout(t));
    laterTimers = [];
    killPackets();
    if (visTimer !== null) {
      window.clearTimeout(visTimer);
      visTimer = null;
    }
    visTimer = window.setTimeout(
      () => {
        visTimer = null;
        applyVisibility(s, opts.instant === true);
        stepClock = 0;
        flowClock = 0;
        rebuildFlows(s);
        ensureLoop();
      },
      opts.instant || reduced ? 0 : 430,
    );
    ensureLoop();
  }

  /* ----------------------------- loop ----------------------------- */
  function ensureLoop(): void {
    if (rafId === null && running && !reduced && !document.hidden && inView) {
      lastT = 0;
      rafId = requestAnimationFrame(loop);
    }
  }

  function stopLoop(): void {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function loop(ts: number): void {
    rafId = null;
    const dt = lastT ? Math.min(64, ts - lastT) : 16;
    lastT = ts;
    tickCount(dt);
    for (let i = packets.length - 1; i >= 0; i -= 1) updatePacket(packets[i], dt);
    stepClock += dt;
    flowClock += dt;
    if (stepClock >= stepMsFor(step)) {
      stepClock = 0;
      /* The last step holds briefly, then the loop resets to step 1. */
      setStep(step >= spec.steps.length ? 1 : step + 1);
    } else if (flowClock >= spec.flowCycle) {
      flowClock = 0;
      launchFlows(step);
    }
    if (running && !reduced && !document.hidden && inView) {
      rafId = requestAnimationFrame(loop);
    }
  }

  /* ----------------------- start / stop --------------------------- */
  function resumeInternal(): void {
    running = true;
    applyVisibility(step);
    launchFlows(step);
    ensureLoop();
  }

  function pauseInternal(): void {
    running = false;
    stopLoop();
    if (visTimer !== null) {
      window.clearTimeout(visTimer);
      visTimer = null;
    }
    laterTimers.forEach((t) => window.clearTimeout(t));
    laterTimers = [];
    killPackets();
  }

  function syncRunning(): void {
    const shouldRun = active && !reduced && !document.hidden && inView;
    if (shouldRun && !running) resumeInternal();
    else if (!shouldRun && running) pauseInternal();
  }

  function renderStatic(): void {
    pauseInternal();
    if (step !== spec.steps.length) {
      step = spec.steps.length;
      onPrev = new Set();
    }
    applyVisibility(step, true);
    launchFlows(step);
  }

  const onVisibility = () => syncRunning();
  document.addEventListener('visibilitychange', onVisibility);

  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        syncRunning();
      },
      { threshold: 0.05 },
    );
    io.observe(root);
  }

  function destroy(): void {
    stopLoop();
    if (visTimer !== null) window.clearTimeout(visTimer);
    flowTimers.forEach((t) => window.clearTimeout(t));
    laterTimers.forEach((t) => window.clearTimeout(t));
    drawTimers.forEach((t) => window.clearTimeout(t));
    flowTimers = [];
    laterTimers = [];
    drawTimers = [];
    packets = [];
    countAnim = null;
    document.removeEventListener('visibilitychange', onVisibility);
    io?.disconnect();
    packetsGroup.replaceChildren();
    stageEl.querySelectorAll('.edge-ghost').forEach((el) => el.remove());
  }

  /* Boot: apply step 1 fully built (the source engine boots instant). */
  setStep(1, { instant: true });

  return {
    get reduced() {
      return reduced;
    },
    set reduced(v: boolean) {
      reduced = v;
    },
    get active() {
      return active;
    },
    set active(v: boolean) {
      active = v;
    },
    syncRunning,
    renderStatic,
    destroy,
  };
}
