import { SCALING_DIAGRAM } from '../../../../data/scalingDiagram';
import HeroDiagram from './HeroDiagram';

/**
 * The "shrt" scaling diagram — slide 2 ("PIPELINES & WAREHOUSES").
 *
 * Static SVG markup transcribed from the source `hero-2.html` diagram
 * (nodes, connectors, packets group), with the explanatory chrome
 * (step card, timeline, callout band, tooltips) removed and every id
 * prefixed `sc-`. The animation engine (HeroDiagram) drives it from
 * src/data/scalingDiagram.ts.
 */
export default function ScalingDiagram({ active }: { active: boolean }) {
  return (
    <HeroDiagram
      spec={SCALING_DIAGRAM}
      active={active}
      ariaLabel="Diagram: a URL shortener grows from one box to shards with standbys in nine steps"
    >
      <defs>
        {/* shared arrowheads */}
        <marker
          id="sc-arw"
          viewBox="0 0 12 12"
          refX="10"
          refY="6"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
          markerUnits="strokeWidth"
        >
          <path d="M2 2 L10 6 L2 10 L4.4 6 Z" fill="var(--hdg-edge)" />
        </marker>
        <marker
          id="sc-arw-dim"
          viewBox="0 0 12 12"
          refX="10"
          refY="6"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
          markerUnits="strokeWidth"
        >
          <path d="M2 2 L10 6 L2 10 L4.4 6 Z" fill="rgba(79,157,255,.55)" />
        </marker>
        <marker
          id="sc-arw-bad"
          viewBox="0 0 12 12"
          refX="10"
          refY="6"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
          markerUnits="strokeWidth"
        >
          <path d="M2 2 L10 6 L2 10 L4.4 6 Z" fill="var(--hdg-bad)" />
        </marker>
        <marker
          id="sc-arw-ok"
          viewBox="0 0 12 12"
          refX="10"
          refY="6"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
          markerUnits="strokeWidth"
        >
          <path d="M2 2 L10 6 L2 10 L4.4 6 Z" fill="var(--hdg-ok)" />
        </marker>

        {/* ============ ICON SYMBOLS (100 x 100 space) ============ */}
        <symbol id="sc-ic-users" viewBox="0 0 100 100">
          <circle cx="64" cy="32" r="13" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M42 82 C42 62 52 52 64 52 C76 52 88 62 88 82 Z" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="38" cy="38" r="15" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M10 90 C10 68 23 60 38 60 C53 60 66 68 66 90 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="84" cy="16" r="5" fill="var(--hdg-ic-accent)" />
        </symbol>

        <symbol id="sc-ic-server" viewBox="0 0 100 100">
          <g stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round">
            <rect x="16" y="14" width="68" height="23" rx="5" fill="var(--hdg-ic-body)" />
            <rect x="16" y="40" width="68" height="23" rx="5" fill="var(--hdg-ic-body)" />
            <rect x="16" y="66" width="68" height="23" rx="5" fill="var(--hdg-ic-body)" />
          </g>
          <g fill="var(--hdg-ic-tint)">
            <rect x="24" y="21" width="11" height="9" rx="2.5" />
            <rect x="24" y="47" width="11" height="9" rx="2.5" />
            <rect x="24" y="73" width="11" height="9" rx="2.5" />
            <rect x="42" y="21" width="24" height="9" rx="2.5" />
            <rect x="42" y="47" width="24" height="9" rx="2.5" />
            <rect x="42" y="73" width="24" height="9" rx="2.5" />
          </g>
          <circle cx="74" cy="25" r="4" fill="var(--hdg-ic-accent)" />
        </symbol>

        <symbol id="sc-ic-lb" viewBox="0 0 100 100">
          <path d="M12 20 L20 12 H90 V82 L82 90 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M12 20 L20 12 H90 L82 20 Z" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <rect x="12" y="20" width="70" height="70" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <g fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 52 H36 M46 48 L64 32 M48 52 H70 M46 56 L64 72" />
            <path d="M58 27 L69 29 L66 39 M66 46 L76 52 L66 58 M58 77 L69 75 L66 65" />
          </g>
          <circle cx="42" cy="52" r="8" fill="var(--hdg-ic-accent)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
        </symbol>

        <symbol id="sc-ic-db" viewBox="0 0 100 100">
          <g stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round">
            <path d="M20 60 V80 A30 9 0 0 0 80 80 V60" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="60" rx="30" ry="9" fill="var(--hdg-ic-body)" />
            <path d="M20 40 V60 A30 9 0 0 0 80 60 V40" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="40" rx="30" ry="9" fill="var(--hdg-ic-body)" />
            <path d="M20 20 V40 A30 9 0 0 0 80 40 V20" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="20" rx="30" ry="9" fill="var(--hdg-ic-body)" />
          </g>
          <path d="M27 47 q5 3.5 12 4 M27 67 q5 3.5 12 4" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="3.4" strokeLinecap="round" opacity="0.75" />
          <circle cx="66" cy="17" r="4.5" fill="var(--hdg-ic-accent)" />
        </symbol>

        <symbol id="sc-ic-db-copy" viewBox="0 0 100 100">
          <g stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" opacity="0.85">
            <path d="M20 60 V80 A30 9 0 0 0 80 80 V60" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="60" rx="30" ry="9" fill="var(--hdg-ic-body)" />
            <path d="M20 40 V60 A30 9 0 0 0 80 60 V40" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="40" rx="30" ry="9" fill="var(--hdg-ic-body)" />
            <path d="M20 20 V40 A30 9 0 0 0 80 40 V20" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="20" rx="30" ry="9" fill="var(--hdg-ic-body)" />
          </g>
          <g fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="3.4" strokeLinejoin="round">
            <rect x="56" y="60" width="26" height="26" rx="5" />
            <rect x="64" y="52" width="26" height="26" rx="5" />
          </g>
          <path d="M70 65 h12 M70 71 h12" stroke="var(--hdg-ic-accent)" strokeWidth="3.4" strokeLinecap="round" />
        </symbol>

        <symbol id="sc-ic-cache" viewBox="0 0 100 100">
          <g stroke="var(--hdg-ic-ink)" strokeWidth="3.4" strokeLinecap="round">
            <path d="M32 12 V24 M32 76 V88 M12 32 H24 M12 68 H24" />
            <path d="M46 12 V24 M46 76 V88 M12 46 H24 M88 46 H76" />
            <path d="M60 12 V24 M60 76 V88 M12 60 H24 M88 60 H76" />
            <path d="M74 12 V24 M74 76 V88 M12 74 H24 M88 74 H76" />
          </g>
          <rect x="22" y="22" width="56" height="56" rx="9" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <rect x="29" y="29" width="42" height="42" rx="6" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="2.4" opacity="0.55" />
          <path d="M56 30 L38 55 H50 L45 72 L64 46 H52 Z" fill="var(--hdg-ic-accent)" stroke="var(--hdg-ic-ink)" strokeWidth="3.4" strokeLinejoin="round" />
        </symbol>

        <symbol id="sc-ic-queue" viewBox="0 0 100 100">
          <rect x="6" y="34" width="88" height="34" rx="17" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <g fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="3" strokeLinejoin="round">
            <rect x="13" y="42" width="17" height="18" rx="3" />
            <rect x="34" y="42" width="17" height="18" rx="3" />
            <rect x="55" y="42" width="17" height="18" rx="3" />
            <rect x="76" y="42" width="12" height="18" rx="3" />
          </g>
          <g fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
            <path d="M13 44 l8.5 6 l8.5 -6" />
            <path d="M34 44 l8.5 6 l8.5 -6" />
            <path d="M55 44 l8.5 6 l8.5 -6" />
            <path d="M76 44 l6 4 l6 -4" />
          </g>
          <circle cx="86" cy="30" r="4.5" fill="var(--hdg-ic-accent)" />
        </symbol>

        <symbol id="sc-ic-workers" viewBox="0 0 100 100">
          <g stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinecap="round">
            <path d="M58 40 H69 M52.1 54.1 L59.9 61.9 M38 60 V71 M23.9 54.1 L16.1 61.9 M18 40 H7 M23.9 25.9 L16.1 18.1 M38 20 V9 M52.1 25.9 L59.9 18.1" />
            <path d="M88 72 H97 M83.9 82.1 L90.3 88.3 M74 86 V95 M64.1 82.1 L57.7 88.3 M60 72 H51 M64.1 61.9 L57.7 65.7 M74 58 V49 M83.9 61.9 L90.3 65.7" />
          </g>
          <circle cx="38" cy="40" r="21" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <circle cx="38" cy="40" r="9" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="3.4" />
          <circle cx="38" cy="40" r="4" fill="var(--hdg-ic-accent)" />
          <circle cx="74" cy="72" r="15" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <circle cx="74" cy="72" r="5.5" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="3.4" />
        </symbol>

        <symbol id="sc-ic-key" viewBox="0 0 100 100">
          <g fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="30" cy="50" r="19" />
            <path d="M49 50 H88" />
            <path d="M74 50 V68 M85 50 V63" />
          </g>
          <circle cx="30" cy="50" r="9" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <circle cx="30" cy="50" r="4.5" fill="var(--hdg-ic-accent)" />
        </symbol>

        <symbol id="sc-ic-shard" viewBox="0 0 100 100">
          <g stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round">
            <path d="M20 60 V80 A30 9 0 0 0 80 80 V60" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="60" rx="30" ry="9" fill="var(--hdg-ic-body)" />
            <path d="M20 40 V60 A30 9 0 0 0 80 60 V40" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="40" rx="30" ry="9" fill="var(--hdg-ic-body)" />
            <path d="M20 20 V40 A30 9 0 0 0 80 40 V20" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="20" rx="30" ry="9" fill="var(--hdg-ic-body)" />
          </g>
          <path d="M50 12 V89" stroke="var(--hdg-ic-ink)" strokeWidth="3.4" strokeDasharray="6 5" strokeLinecap="round" opacity="0.9" />
          <circle cx="67" cy="17" r="4.5" fill="var(--hdg-ic-accent)" />
        </symbol>

        <symbol id="sc-ic-standby" viewBox="0 0 100 100">
          <g stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" strokeDasharray="7 6">
            <path d="M20 60 V80 A30 9 0 0 0 80 80 V60" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="60" rx="30" ry="9" fill="var(--hdg-ic-body)" />
            <path d="M20 40 V60 A30 9 0 0 0 80 60 V40" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="40" rx="30" ry="9" fill="var(--hdg-ic-body)" />
            <path d="M20 20 V40 A30 9 0 0 0 80 40 V20" fill="var(--hdg-ic-tint)" />
            <ellipse cx="50" cy="20" rx="30" ry="9" fill="var(--hdg-ic-body)" />
          </g>
          <path d="M76 82 a13 13 0 1 0 -6 -13" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinecap="round" />
          <path d="M76 64 v13 h-13 z" fill="var(--hdg-ic-accent)" stroke="var(--hdg-ic-ink)" strokeWidth="3" strokeLinejoin="round" />
        </symbol>
      </defs>

      <g id="sc-stage">
        {/* ================= CONNECTORS ================= */}
        <g id="sc-edges">
          <g className="eg" data-steps="1,2,3" id="sc-g-e-u-app">
            <path className="edge" d="M118 150 C170 150 198 208 250 208" />
            <path className="tip-path" d="M118 150 C170 150 198 208 250 208" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="4,5,6,7,8,9,10" id="sc-g-e-u-lb">
            <path className="edge" d="M118 150 H156" />
            <path className="tip-path" d="M118 150 H156" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="4,5,6,7,8,9,10" id="sc-g-e-lb-a1">
            <path className="edge" d="M196 150 C232 150 232 137 256 137" />
            <path className="tip-path" d="M196 150 C232 150 232 137 256 137" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="4,5,6,7,8,9,10" id="sc-g-e-lb-a2">
            <path className="edge" d="M196 150 C232 150 232 215 256 215" />
            <path className="tip-path" d="M196 150 C232 150 232 215 256 215" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="4,5,6,7,8,9,10" id="sc-g-e-lb-a3">
            <path className="edge" d="M196 150 C232 150 232 293 256 293" />
            <path className="tip-path" d="M196 150 C232 150 232 293 256 293" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="2,3" id="sc-g-e-app-db">
            <path className="edge" d="M410 208 C426 208 428 214 444 214" />
            <path className="tip-path" d="M410 208 C426 208 428 214 444 214" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="4" id="sc-g-e-a-store">
            <path className="edge" d="M326 320 C326 336 330 348 330 364" />
            <path className="tip-path" d="M326 320 C326 336 330 348 330 364" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="5" id="sc-g-e-a-cache">
            <path className="edge" d="M326 320 C326 336 330 348 330 364" />
            <path className="tip-path" d="M326 320 C326 336 330 348 330 364" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="5" id="sc-g-e-cache-db">
            <path className="edge" d="M350 384 H424 Q434 384 434 374 V224 Q434 214 444 214" />
            <path className="tip-path" d="M350 384 H424 Q434 384 434 374 V224 Q434 214 444 214" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="6" id="sc-g-e-a-rc">
            <path className="edge" d="M396 137 C418 137 422 118 444 118" />
            <path className="tip-path" d="M396 137 C418 137 422 118 444 118" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="6,7" id="sc-g-e-a-db">
            <path className="edge" d="M396 215 C414 215 426 214 444 214" />
            <path className="tip-path" d="M396 215 C414 215 426 214 444 214" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="6" id="sc-g-e-db-rc1">
            <path className="edge dash" d="M462 196 V136" />
            <path className="tip-path" d="M462 196 V136" markerEnd="url(#sc-arw-dim)" />
          </g>
          <g className="eg" data-steps="6" id="sc-g-e-db-rc2">
            <path className="edge dash" d="M476 196 C500 150 560 150 608 136" />
            <path className="tip-path" d="M476 196 C500 150 560 150 608 136" markerEnd="url(#sc-arw-dim)" />
          </g>
          <g className="eg" data-steps="7" id="sc-g-e-key-a1">
            <path className="edge" d="M350 374 H240 Q230 374 230 364 V147 Q230 137 240 137 H256" />
            <path className="tip-path" d="M350 374 H240 Q230 374 230 364 V147 Q230 137 240 137 H256" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="7" id="sc-g-e-key-a2">
            <path className="edge" d="M350 374 H240 Q230 374 230 364 V225 Q230 215 240 215 H256" />
            <path className="tip-path" d="M350 374 H240 Q230 374 230 364 V225 Q230 215 240 215 H256" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="7" id="sc-g-e-key-a3">
            <path className="edge" d="M350 374 H240 Q230 374 230 364 V303 Q230 293 240 293 H256" />
            <path className="tip-path" d="M350 374 H240 Q230 374 230 364 V303 Q230 293 240 293 H256" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="8" id="sc-g-e-a-queue">
            <path className="edge" d="M326 320 C326 336 330 348 330 364" />
            <path className="tip-path" d="M326 320 C326 336 330 348 330 364" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="8" id="sc-g-e-queue-workers">
            <path className="edge dash" d="M350 384 H540" />
            <path className="tip-path" d="M350 384 H540" markerEnd="url(#sc-arw-dim)" />
          </g>
          <g className="eg" data-steps="8" id="sc-g-e-db-workers">
            <path className="edge" d="M462 232 C462 300 560 300 560 364" />
            <path className="tip-path" d="M462 232 C462 300 560 300 560 364" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="9,10" id="sc-g-e-a-s0">
            <path className="edge" d="M396 137 C418 137 422 118 444 118" />
            <path className="tip-path" d="M396 137 C418 137 422 118 444 118" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="9,10" id="sc-g-e-a-s1">
            <path className="edge" d="M396 215 C418 215 422 206 444 206" />
            <path className="tip-path" d="M396 215 C418 215 422 206 444 206" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="9,10" id="sc-g-e-a-s2">
            <path className="edge" d="M396 293 C418 293 422 294 444 294" />
            <path className="tip-path" d="M396 293 C418 293 422 294 444 294" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="9" id="sc-g-e-a-sb1">
            <path className="edge" d="M396 215 H414 Q424 215 424 225 V340 Q424 350 434 350 H568 Q578 350 578 340 V216 Q578 206 588 206 H590" />
            <path className="tip-path" d="M396 215 H414 Q424 215 424 225 V340 Q424 350 434 350 H568 Q578 350 578 340 V216 Q578 206 588 206 H590" markerEnd="url(#sc-arw-ok)" />
          </g>
          <g className="eg" data-steps="9,10" id="sc-g-e-s0-sb0">
            <path className="edge dash" d="M462 136 V150 Q462 160 472 160 H598 Q608 160 608 150 V136" />
            <path className="tip-path" d="M462 136 V150 Q462 160 472 160 H598 Q608 160 608 150 V136" markerEnd="url(#sc-arw-dim)" />
          </g>
          <g className="eg" data-steps="9,10" id="sc-g-e-s1-sb1">
            <path className="edge dash" d="M462 224 V238 Q462 248 472 248 H598 Q608 248 608 238 V224" />
            <path className="tip-path" d="M462 224 V238 Q462 248 472 248 H598 Q608 248 608 238 V224" markerEnd="url(#sc-arw-dim)" />
          </g>
          <g className="eg" data-steps="9,10" id="sc-g-e-s2-sb2">
            <path className="edge dash" d="M462 312 V320 Q462 330 472 330 H598 Q608 330 608 320 V312" />
            <path className="tip-path" d="M462 312 V320 Q462 330 472 330 H598 Q608 330 608 320 V312" markerEnd="url(#sc-arw-dim)" />
          </g>
          <g className="eg" data-steps="10" id="sc-g-e-a-queue10">
            <path className="edge" d="M300 320 C300 340 240 340 240 364" />
            <path className="tip-path" d="M300 320 C300 340 240 340 240 364" markerEnd="url(#sc-arw)" />
          </g>
          <g className="eg" data-steps="10" id="sc-g-e-a-key10">
            <path className="edge" d="M352 320 C352 344 560 340 560 364" />
            <path className="tip-path" d="M352 320 C352 344 560 340 560 364" markerEnd="url(#sc-arw)" />
          </g>
        </g>

        {/* ================= Z1 · USERS ================= */}
        <g id="sc-n-users" className="n" data-step="1">
          <use href="#sc-ic-users" x="42" y="128" width="44" height="44" />
          <text className="n__cap" x="64" y="198" textAnchor="middle">USERS</text>
          <text
            id="sc-users-count"
            className="n__name"
            x="64"
            y="224"
            textAnchor="middle"
            style={{ fontSize: '20px' }}
          >
            1K
          </text>
          <rect x="16" y="238" width="96" height="6" rx="3" fill="rgba(255,255,255,.08)" />
          <rect id="sc-load-fill" x="16" y="238" width="6" height="6" rx="3" fill="var(--hdg-accent)" />
        </g>

        {/* ================= Z2 · LOAD BALANCER ================= */}
        <g id="sc-n-lb" className="n" data-step="4">
          <use href="#sc-ic-lb" x="156" y="130" width="40" height="40" />
          <text className="n__name" x="176" y="198" textAnchor="middle" style={{ fontSize: '10px' }}>
            LOAD BALANCER
          </text>
          <text className="n__sub" x="176" y="214" textAnchor="middle">health checks</text>
        </g>

        {/* ================= Z3 · SINGLE APP BOX (steps 1-3) ================= */}
        <g id="sc-n-ceiling" className="n" data-step="3" data-until="3">
          <rect className="ceiling" x="234" y="100" width="192" height="216" rx="12" />
          <text x="330" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--hdg-accent)">
            CEILING: the biggest box you can buy
          </text>
        </g>

        <g id="sc-n-box" className="n" data-step="1" data-until="3">
          <rect className="n__box" x="250" y="116" width="160" height="184" rx="10" />
          <use href="#sc-ic-server" x="308" y="142" width="44" height="44" />
          <text id="sc-box-name" className="n__name" x="330" y="214" textAnchor="middle">
            APP + DB
          </text>
          <text id="sc-box-sub" className="n__sub" x="330" y="230" textAnchor="middle">
            one machine · 2 cores
          </text>
          {/* Core-square grid: 8 x 4 of 8px squares, 3px gaps. */}
          <g id="sc-cores">
            {Array.from({ length: 32 }, (_, i) => (
              <rect
                key={i}
                id={`sc-core-${i}`}
                className="core"
                x={287.5 + (i % 8) * 11}
                y={244 + Math.floor(i / 8) * 11}
                width="8"
                height="8"
                rx="1.5"
              />
            ))}
          </g>
        </g>

        {/* ================= Z3 · APP TIER (steps 4-10) ================= */}
        <g id="sc-n-tier" className="n" data-step="4">
          <rect className="tier" x="240" y="66" width="180" height="274" rx="12" />
          <path className="tier__band" d="M240 94 H420" />
          <text className="tier__label" x="330" y="84" textAnchor="middle">APP TIER · STATELESS</text>
        </g>

        <g id="sc-n-app1" className="n" data-step="4">
          <rect className="n__box" x="256" y="110" width="140" height="54" rx="8" />
          <use href="#sc-ic-server" x="264" y="120" width="34" height="34" />
          <text className="n__name" x="306" y="133">APP 1</text>
          <text className="n__sub" x="306" y="149">keeps nothing</text>
        </g>

        <g id="sc-n-app2" className="n" data-step="4">
          <rect className="n__box" x="256" y="188" width="140" height="54" rx="8" />
          <use href="#sc-ic-server" x="264" y="198" width="34" height="34" />
          <text className="n__name" x="306" y="211">APP 2</text>
          <text className="n__sub" x="306" y="227">keeps nothing</text>
          <text id="sc-app2-x" className="badge-x" x="390" y="206" textAnchor="end" opacity="0">×</text>
        </g>

        <g id="sc-n-app3" className="n" data-step="4">
          <rect className="n__box" x="256" y="266" width="140" height="54" rx="8" />
          <use href="#sc-ic-server" x="264" y="276" width="34" height="34" />
          <text className="n__name" x="306" y="289">APP 3</text>
          <text className="n__sub" x="306" y="305">keeps nothing</text>
        </g>

        {/* ================= Z4 · DATA COLUMN ================= */}
        <g id="sc-n-db" className="n" data-steps="2,3,5,6,7,8">
          <use href="#sc-ic-db" x="444" y="196" width="36" height="36" />
          <text id="sc-db-name" className="n__name" x="496" y="212">DATABASE</text>
          <text id="sc-db-sub" className="n__sub" x="496" y="228">own machine</text>
        </g>

        <g id="sc-n-rc1" className="n" data-step="6" data-until="6">
          <use href="#sc-ic-db-copy" x="444" y="100" width="36" height="36" />
          <text className="n__name" x="496" y="116">READ COPY</text>
          <text className="n__sub" x="496" y="132">reads</text>
        </g>

        <g id="sc-n-rc2" className="n" data-step="6" data-until="6">
          <use href="#sc-ic-db-copy" x="590" y="100" width="36" height="36" />
          <text className="n__name" x="642" y="116">READ COPY</text>
          <text className="n__sub" x="642" y="132">reads</text>
        </g>

        <text className="n n__sub" data-step="6" data-until="6" x="520" y="180" fontSize="9">
          a moment behind
        </text>

        <g id="sc-n-shard0" className="n" data-step="9">
          <use href="#sc-ic-shard" x="444" y="100" width="36" height="36" />
          <text className="n__name" x="496" y="116">SHARD 0</text>
          <text className="n__sub" x="496" y="132">by hash</text>
        </g>
        <g id="sc-n-sb0" className="n" data-step="9">
          <use href="#sc-ic-standby" x="590" y="100" width="36" height="36" />
          <text className="n__name" x="642" y="116">STANDBY</text>
          <text className="n__sub" x="642" y="132">ready</text>
        </g>

        <g id="sc-n-shard1" className="n" data-step="9">
          <use href="#sc-ic-shard" x="444" y="188" width="36" height="36" />
          <text className="n__name" x="496" y="204">SHARD 1</text>
          <text id="sc-shard1-sub" className="n__sub" x="496" y="220">by hash</text>
          <text id="sc-shard1-x" className="badge-x" x="474" y="204" textAnchor="end" opacity="0" style={{ fontSize: '14px' }}>
            ×
          </text>
        </g>
        <g id="sc-n-sb1" className="n" data-step="9">
          <use href="#sc-ic-standby" x="590" y="188" width="36" height="36" />
          <text className="n__name" x="642" y="204">STANDBY</text>
          <text id="sc-sb1-sub" className="n__sub" x="642" y="220">ready</text>
          <text
            id="sc-sb1-check"
            className="state-dot"
            x="620"
            y="204"
            textAnchor="end"
            opacity="0"
            fill="var(--hdg-ok)"
            style={{ fontSize: '13px' }}
          >
            ✓
          </text>
        </g>

        <g id="sc-n-shard2" className="n" data-step="9">
          <use href="#sc-ic-shard" x="444" y="276" width="36" height="36" />
          <text className="n__name" x="496" y="292">SHARD 2</text>
          <text className="n__sub" x="496" y="308">by hash</text>
        </g>
        <g id="sc-n-sb2" className="n" data-step="9">
          <use href="#sc-ic-standby" x="590" y="276" width="36" height="36" />
          <text className="n__name" x="642" y="292">STANDBY</text>
          <text className="n__sub" x="642" y="308">ready</text>
        </g>

        {/* ================= Z5 · BOTTOM SERVICES ROW ================= */}
        <g id="sc-n-store" className="n" data-step="4" data-until="4">
          <use href="#sc-ic-cache" x="310" y="364" width="40" height="40" />
          <text className="n__name" x="330" y="428" textAnchor="middle">SHARED STORE</text>
          <text className="n__sub" x="330" y="442" textAnchor="middle">logins</text>
        </g>

        <g id="sc-n-cache" className="n" data-step="5" data-until="5">
          <use href="#sc-ic-cache" x="310" y="364" width="40" height="40" />
          <text className="n__name" x="330" y="428" textAnchor="middle">CACHE</text>
          <text className="n__sub" x="330" y="442" textAnchor="middle">hot links · key: code</text>
        </g>

        <g id="sc-n-keysvc" className="n" data-step="7" data-until="7">
          <use href="#sc-ic-key" x="310" y="364" width="40" height="40" />
          <text className="n__name" x="330" y="428" textAnchor="middle">KEY SERVICE</text>
          <text className="n__sub" x="330" y="442" textAnchor="middle">unique id ranges · base62</text>
        </g>

        <g id="sc-n-queue" className="n" data-step="8" data-until="8">
          <use href="#sc-ic-queue" x="310" y="364" width="40" height="40" />
          <text className="n__name" x="330" y="428" textAnchor="middle">QUEUE</text>
          <text className="n__sub" x="330" y="442" textAnchor="middle">clicks wait here</text>
        </g>

        <g id="sc-n-workers" className="n" data-step="8" data-until="8">
          <use href="#sc-ic-workers" x="540" y="364" width="40" height="40" />
          <text className="n__name" x="560" y="428" textAnchor="middle">WORKERS</text>
          <text className="n__sub" x="560" y="442" textAnchor="middle">count analytics</text>
        </g>

        <g id="sc-n-queue10" className="n" data-step="10">
          <use href="#sc-ic-queue" x="220" y="364" width="40" height="40" />
          <text className="n__name" x="240" y="428" textAnchor="middle" style={{ fontSize: '11px' }}>QUEUE</text>
        </g>
        <g id="sc-n-workers10" className="n" data-step="10">
          <use href="#sc-ic-workers" x="380" y="364" width="40" height="40" />
          <text className="n__name" x="400" y="428" textAnchor="middle" style={{ fontSize: '11px' }}>WORKERS</text>
        </g>
        <g id="sc-n-keysvc10" className="n" data-step="10">
          <use href="#sc-ic-key" x="540" y="364" width="40" height="40" />
          <text className="n__name" x="560" y="428" textAnchor="middle" style={{ fontSize: '11px' }}>KEY SVC</text>
        </g>
      </g>
      <g id="sc-packets" />
    </HeroDiagram>
  );
}
