import { FABRIC_DIAGRAM } from '../../../../data/fabricDiagram';
import HeroDiagram from './HeroDiagram';

/**
 * The fabric retail diagram — slide 3 ("FULL-STACK PRODUCTS").
 *
 * Static SVG markup transcribed from the source `hero-3.html` diagram
 * (sources, Data Factory, OneLake medallion layers, star schema,
 * consumers, governance strip, packets group), with the explanatory
 * chrome (step card, timeline, action bar, callout band, tooltips)
 * removed and every id prefixed `fb-`. The animation engine
 * (HeroDiagram) drives it from src/data/fabricDiagram.ts.
 */
export default function FabricDiagram({ active }: { active: boolean }) {
  return (
    <HeroDiagram
      spec={FABRIC_DIAGRAM}
      active={active}
      ariaLabel="Diagram: fabric retail data flows from operational systems through Bronze, Silver and Gold to analytics, machine learning and AI"
    >
      <defs>
        {/* shared arrowheads */}
        <marker
          id="fb-arw"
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
          id="fb-arw-dim"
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
          id="fb-arw-bad"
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
          id="fb-arw-ok"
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
        <marker
          id="fb-arw-s"
          viewBox="0 0 12 12"
          refX="10"
          refY="6"
          markerWidth="3"
          markerHeight="3"
          orient="auto-start-reverse"
          markerUnits="strokeWidth"
        >
          <path d="M2 2 L10 6 L2 10 L4.4 6 Z" fill="var(--hdg-edge)" />
        </marker>

        {/* ============ ICON SYMBOLS (100 x 100 space) ============ */}
        <symbol id="fb-ic-users" viewBox="0 0 100 100">
          <circle cx="64" cy="32" r="13" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M42 82 C42 62 52 52 64 52 C76 52 88 62 88 82 Z" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="38" cy="38" r="15" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M10 90 C10 68 23 60 38 60 C53 60 66 68 66 90 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="84" cy="16" r="5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-db" viewBox="0 0 100 100">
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
        <symbol id="fb-ic-receipt" viewBox="0 0 100 100">
          <path d="M26 14 H74 V86 L66 80 L58 86 L50 80 L42 86 L34 80 L26 86 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M36 34 h28 M36 50 h28 M36 66 h16" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <circle cx="66" cy="66" r="5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-box" viewBox="0 0 100 100">
          <path d="M50 14 L86 32 V70 L50 88 L14 70 V32 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M14 32 L50 50 L86 32 M50 50 V88" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="50" cy="50" r="5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-shop" viewBox="0 0 100 100">
          <path d="M16 40 H84 V86 H16 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M12 40 L22 18 H78 L88 40 Z" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <rect x="40" y="58" width="20" height="28" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <circle cx="76" cy="28" r="4.5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-shelf" viewBox="0 0 100 100">
          <rect x="14" y="16" width="72" height="68" rx="6" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M14 50 H86 M50 16 V84" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <rect x="22" y="24" width="20" height="18" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="3" />
          <rect x="58" y="58" width="20" height="18" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="3" />
          <circle cx="76" cy="34" r="4.5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-globe" viewBox="0 0 100 100">
          <circle cx="44" cy="44" r="32" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M12 44 H76 M44 12 V76 M20 24 Q44 38 68 24 M20 64 Q44 50 68 64" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="74" cy="74" r="17" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M67 74 h14" stroke="var(--hdg-ic-accent)" strokeWidth="4" strokeLinecap="round" />
        </symbol>
        <symbol id="fb-ic-pipe" viewBox="0 0 100 100">
          <rect x="8" y="38" width="84" height="26" rx="13" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M22 51 h14 m-5 -6 l6 6 l-6 6 M52 51 h14 m-5 -6 l6 6 l-6 6" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="82" cy="32" r="5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-check" viewBox="0 0 100 100">
          <path d="M50 10 L90 50 L50 90 L10 50 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M33 50 l12 13 l23 -26" fill="none" stroke="var(--hdg-ic-accent)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
        <symbol id="fb-ic-quar" viewBox="0 0 100 100">
          <rect x="10" y="30" width="80" height="54" rx="8" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M10 46 H90" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M50 54 L67 80 H33 Z" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-accent)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M50 62 v8" stroke="var(--hdg-ic-accent)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="75" r="2.6" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-star" viewBox="0 0 100 100">
          <path d="M50 10 L61 37 L90 41 L68 60 L74 89 L50 74 L26 89 L32 60 L10 41 L39 37 Z" fill="var(--hdg-ic-accent)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
        </symbol>
        <symbol id="fb-ic-bi" viewBox="0 0 100 100">
          <rect x="10" y="18" width="80" height="66" rx="9" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <rect x="24" y="54" width="14" height="20" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="3" />
          <rect x="46" y="42" width="14" height="32" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="3" />
          <rect x="68" y="30" width="14" height="44" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="3" />
          <circle cx="76" cy="26" r="4.5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-net" viewBox="0 0 100 100">
          <g stroke="var(--hdg-ic-ink)" strokeWidth="3.4" fill="none">
            <path d="M30 28 L58 42 M30 52 L58 46 M30 76 L58 54 M62 44 L84 34 M62 48 L84 60" />
          </g>
          <g fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4">
            <circle cx="24" cy="26" r="11" />
            <circle cx="24" cy="52" r="11" />
            <circle cx="24" cy="78" r="11" />
            <circle cx="58" cy="46" r="12" />
            <circle cx="84" cy="46" r="11" />
          </g>
          <circle cx="84" cy="46" r="4.5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-pred" viewBox="0 0 100 100">
          <rect x="12" y="16" width="76" height="70" rx="7" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M12 40 H88 M12 63 H88 M50 16 V86" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="3.4" />
          <path d="M20 76 L32 62 L40 68" fill="none" stroke="var(--hdg-ic-accent)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="70" cy="28" r="5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-chat" viewBox="0 0 100 100">
          <path d="M12 30 a10 10 0 0 1 10 -10 H78 a10 10 0 0 1 10 10 V64 a10 10 0 0 1 -10 10 H46 L26 90 V74 H22 a10 10 0 0 1 -10 -10 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M66 20 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill="var(--hdg-ic-accent)" stroke="var(--hdg-ic-ink)" strokeWidth="3" strokeLinejoin="round" />
        </symbol>
        <symbol id="fb-ic-manager" viewBox="0 0 100 100">
          <circle cx="32" cy="42" r="17" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M8 90 C8 66 18 58 32 58 C46 58 56 66 56 90 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M56 12 h30 a7 7 0 0 1 7 7 v16 a7 7 0 0 1 -7 7 h-17 l-9 11 v-11 h-4 a7 7 0 0 1 -7 -7 v-16 a7 7 0 0 1 7 -7 z" fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="74" cy="27" r="4.5" fill="var(--hdg-ic-accent)" />
        </symbol>
        <symbol id="fb-ic-shield" viewBox="0 0 100 100">
          <path d="M50 10 L84 23 V50 C84 73 66 85 50 91 C34 85 16 73 16 50 V23 Z" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M34 50 l12 13 l22 -26" fill="none" stroke="var(--hdg-ic-accent)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
        <symbol id="fb-ic-monitor" viewBox="0 0 100 100">
          <rect x="10" y="16" width="80" height="54" rx="8" fill="var(--hdg-ic-tint)" stroke="var(--hdg-ic-ink)" strokeWidth="4" />
          <path d="M40 70 v14 M60 70 v14 M30 86 h40" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 46 h13 l6 -14 l10 26 l7 -12 h24" fill="none" stroke="var(--hdg-ic-accent)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
        <symbol id="fb-ic-git" viewBox="0 0 100 100">
          <path d="M30 24 V76 M30 44 H62 A14 14 0 0 1 62 70 H46" fill="none" stroke="var(--hdg-ic-ink)" strokeWidth="5" strokeLinecap="round" />
          <g fill="var(--hdg-ic-body)" stroke="var(--hdg-ic-ink)" strokeWidth="4">
            <circle cx="30" cy="18" r="10" />
            <circle cx="30" cy="82" r="10" />
            <circle cx="72" cy="44" r="10" />
          </g>
          <circle cx="30" cy="18" r="4" fill="var(--hdg-ic-accent)" />
        </symbol>
      </defs>

      <g id="fb-stage">
        {/* ================= CONNECTORS ================= */}
        <g id="fb-edges">
          <g className="eg" id="fb-g-e-src-r1">
            <path className="edge" d="M102 100 C118 100 122 130 136 160" />
            <path className="tip-path" d="M102 100 C118 100 122 130 136 160" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-src-r2">
            <path className="edge" d="M102 142 C118 142 122 154 136 172" />
            <path className="tip-path" d="M102 142 C118 142 122 154 136 172" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-src-r3">
            <path className="edge" d="M102 184 C116 182 124 186 136 184" />
            <path className="tip-path" d="M102 184 C116 182 124 186 136 184" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-src-r4">
            <path className="edge" d="M102 226 C118 226 122 212 136 196" />
            <path className="tip-path" d="M102 226 C118 226 122 212 136 196" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-src-r5">
            <path className="edge" d="M102 268 C118 268 122 240 136 208" />
            <path className="tip-path" d="M102 268 C118 268 122 240 136 208" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-src-r6">
            <path className="edge dash" d="M102 310 C118 310 122 258 136 220" />
            <path className="tip-path" d="M102 310 C118 310 122 258 136 220" markerEnd="url(#fb-arw-dim)" />
          </g>
          <g className="eg" id="fb-g-e-fac-bronze">
            <path className="edge" d="M200 190 C216 190 232 190 248 190" />
            <path className="tip-path" d="M200 190 C216 190 232 190 248 190" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-bronze-dia">
            <path className="edge" d="M328 190 H333" />
            <path className="tip-path" d="M328 190 H333" markerEnd="url(#fb-arw-s)" />
          </g>
          <g className="eg" id="fb-g-e-dia-silver">
            <path className="edge" d="M359 190 H364" />
            <path className="tip-path" d="M359 190 H364" markerEnd="url(#fb-arw-s)" />
          </g>
          <g className="eg" id="fb-g-e-silver-gold">
            <path className="edge" d="M444 190 C456 190 468 190 480 190" />
            <path className="tip-path" d="M444 190 C456 190 468 190 480 190" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-dia-quar">
            <path className="edge" d="M346 202 V240 Q346 252 358 252 H378 Q390 252 390 264 V273" />
            <path className="tip-path" d="M346 202 V240 Q346 252 358 252 H378 Q390 252 390 264 V273" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-row-fact">
            <path className="edge" d="M246 200 H358" />
            <path className="tip-path" d="M246 200 H358" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-gold-pbi">
            <path className="edge" d="M560 182 C584 182 584 104 608 100" />
            <path className="tip-path" d="M560 182 C584 182 584 104 608 100" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-gold-ds">
            <path className="edge" d="M560 190 C578 190 592 200 608 200" />
            <path className="tip-path" d="M560 190 C578 190 592 200 608 200" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-gold-da">
            <path className="edge" d="M560 208 C584 208 588 300 608 300" />
            <path className="tip-path" d="M560 208 C584 208 588 300 608 300" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-ds-ml">
            <path className="edge dash" d="M608 232 C594 256 584 284 566 296" />
            <path className="tip-path" d="M608 232 C594 256 584 284 566 296" markerEnd="url(#fb-arw-dim)" />
          </g>
          <g className="eg" id="fb-g-e-ml-gold">
            <path className="edge dash" d="M520 280 V232" />
            <path className="tip-path" d="M520 280 V232" markerEnd="url(#fb-arw-dim)" />
          </g>
          <g className="eg" id="fb-g-e-da-gold">
            <path className="edge dash" d="M608 344 V350 Q608 356 596 356 H476 Q462 356 462 342 V256 Q462 246 474 246 H488 Q498 246 498 232" />
            <path className="tip-path" d="M608 344 V350 Q608 356 596 356 H476 Q462 356 462 342 V256 Q462 246 474 246 H488 Q498 246 498 232" markerEnd="url(#fb-arw-dim)" />
          </g>
          <g className="eg" id="fb-g-e-mgr-da">
            <path className="edge" d="M646 395 V358" />
            <path className="tip-path" d="M646 395 V358" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-fact-date">
            <path className="edge" d="M402 174 V116" />
            <path className="tip-path" d="M402 174 V116" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-fact-cust">
            <path className="edge" d="M358 186 C348 186 342 156 332 150" />
            <path className="tip-path" d="M358 186 C348 186 342 156 332 150" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-fact-prod">
            <path className="edge" d="M358 210 C348 210 342 244 332 252" />
            <path className="tip-path" d="M358 210 C348 210 342 244 332 252" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-fact-store">
            <path className="edge" d="M446 186 C456 186 462 156 472 150" />
            <path className="tip-path" d="M446 186 C456 186 462 156 472 150" markerEnd="url(#fb-arw)" />
          </g>
          <g className="eg" id="fb-g-e-fact-promo">
            <path className="edge" d="M446 210 C456 210 462 244 472 252" />
            <path className="tip-path" d="M446 210 C456 210 462 244 472 252" markerEnd="url(#fb-arw)" />
          </g>
        </g>

        {/* ================= SOURCES ================= */}
        <g id="fb-n-sources" className="n">
          <rect className="src" x="10" y="56" width="92" height="268" rx="10" />
          <path className="src__head" d="M20 56 H92 A10 10 0 0 1 102 66 V80 H10 V66 A10 10 0 0 1 20 56 Z" />
          <path className="src__div" d="M10 80 H102" />
          <text className="src__t" x="18" y="73">SOURCES</text>
          <use href="#fb-ic-receipt" x="16" y="88" width="24" height="24" />
          <text className="src__lbl" x="44" y="104">Sales</text>
          <use href="#fb-ic-users" x="16" y="130" width="24" height="24" />
          <text className="src__lbl" x="44" y="146">Customers</text>
          <use href="#fb-ic-box" x="16" y="172" width="24" height="24" />
          <text className="src__lbl" x="44" y="188">Products</text>
          <use href="#fb-ic-shop" x="16" y="214" width="24" height="24" />
          <text className="src__lbl" x="44" y="230">Stores</text>
          <use href="#fb-ic-shelf" x="16" y="256" width="24" height="24" />
          <text className="src__lbl" x="44" y="272">Inventory</text>
          <use href="#fb-ic-globe" x="16" y="296" width="24" height="24" />
          <text className="src__lbl" x="44" y="305">Rates</text>
          <text className="src__ext" x="44" y="316">(external)</text>
        </g>

        {/* ================= DATA TRUST METER ================= */}
        <g id="fb-n-meter" className="n">
          <text className="mtr__cap" x="10" y="346">DATA TRUST</text>
          <rect className="mtr__track" x="10" y="356" width="92" height="6" rx="3" />
          <rect id="fb-meter-fill" className="mtr__fill" x="10" y="356" width="8" height="6" rx="3" />
          <text id="fb-meter-stage" className="mtr__stage" x="10" y="376">scattered</text>
        </g>

        {/* ================= ONELAKE BAND ================= */}
        <g id="fb-n-band" className="n">
          <rect className="band" x="236" y="36" width="336" height="330" rx="12" />
          <path className="band__head" d="M248 36 H560 A12 12 0 0 1 572 48 V62 H236 V48 A12 12 0 0 1 248 36 Z" />
          <path className="band__rule" d="M236 62 H572" />
          <text className="band__t" x="246" y="53">ONELAKE · one shared storage</text>
        </g>

        {/* ================= MEDALLION LAYERS ================= */}
        <g id="fb-n-bronze" className="n">
          <rect className="lyr-slot" x="248" y="148" width="80" height="84" rx="10" />
          <rect className="lyr-fill lyr-bronze" x="248" y="148" width="80" height="84" rx="10" />
          <use className="lyr-fill" href="#fb-ic-db" x="272" y="154" width="32" height="32" />
          <text className="lyr-name" x="288" y="206">Bronze</text>
          <text className="lyr-sub lyr-fill" x="288" y="220">raw copy</text>
          <text id="fb-bronze-rows" className="lyr-rows lyr-fill" x="288" y="246">50,000 rows</text>
        </g>

        <g id="fb-n-silver" className="n">
          <rect className="lyr-slot" x="364" y="148" width="80" height="84" rx="10" />
          <rect className="lyr-fill lyr-silver" x="364" y="148" width="80" height="84" rx="10" />
          <use className="lyr-fill" href="#fb-ic-db" x="388" y="154" width="32" height="32" />
          <text className="lyr-name" x="404" y="206">Silver</text>
          <text className="lyr-sub lyr-fill" x="404" y="220">clean + valid</text>
        </g>

        <g id="fb-n-gold" className="n">
          <rect className="lyr-slot" x="480" y="148" width="80" height="84" rx="10" />
          <rect className="lyr-fill lyr-gold" x="480" y="148" width="80" height="84" rx="10" />
          <use className="lyr-fill" href="#fb-ic-db" x="504" y="154" width="32" height="32" />
          <text className="lyr-name" x="520" y="206">Gold</text>
          <text className="lyr-sub lyr-fill" x="520" y="220">star schema</text>
          <use className="lyr-fill" href="#fb-ic-star" x="548" y="236" width="14" height="14" />
        </g>

        <g id="fb-n-diamond" className="n">
          <use href="#fb-ic-check" x="332" y="176" width="28" height="28" />
        </g>

        <g id="fb-n-quarantine" className="n">
          <rect className="box box--alt" x="362" y="273" width="84" height="54" rx="10" />
          <use href="#fb-ic-quar" x="368" y="279" width="16" height="16" />
          <text id="fb-q-count" className="counter" x="442" y="291" textAnchor="end">0 bad</text>
          <text className="lbl" x="368" y="308" style={{ fontSize: '10px' }}>Quarantine</text>
          <text className="sub" x="368" y="320" style={{ fontSize: '8px' }}>bad rows kept</text>
        </g>

        <g id="fb-n-mltables" className="n">
          <rect className="box" x="474" y="280" width="92" height="40" rx="8" />
          <use href="#fb-ic-pred" x="480" y="286" width="24" height="24" />
          <text className="lbl" x="506" y="297" style={{ fontSize: '9.5px' }}>ML_ tables</text>
          <text className="sub" x="506" y="310" style={{ fontSize: '8.5px' }}>predictions</text>
        </g>

        <g id="fb-n-factory" className="n">
          <rect className="n__box" x="136" y="155" width="64" height="70" rx="10" />
          <use href="#fb-ic-pipe" x="152" y="163" width="32" height="32" />
          <text className="lbl" x="168" y="241" textAnchor="middle" style={{ fontSize: '11px' }}>Data Factory</text>
          <text className="sub" x="168" y="253" textAnchor="middle" style={{ fontSize: '9.5px' }}>pipelines</text>
        </g>

        <g id="fb-n-runlog" className="n">
          <rect className="box box--alt" x="126" y="272" width="84" height="56" rx="8" />
          <text id="fb-rl-status" className="rl--st" x="133" y="286">idle</text>
          <text id="fb-rl-read" className="rl" x="133" y="298">read 0</text>
          <text id="fb-rl-load" className="rl" x="133" y="309">loaded 0</text>
          <text id="fb-rl-fail" className="rl" x="133" y="320">failed 0</text>
        </g>

        {/* ================= GOLD WAREHOUSE · STAR SCHEMA ================= */}
        <g id="fb-n-star" className="n">
          <text className="star__t" x="246" y="72">GOLD WAREHOUSE · star schema</text>
        </g>
        <g id="fb-n-fact" className="n">
          <rect className="star-box" x="358" y="174" width="88" height="52" rx="8" />
          <text className="star-fact" x="402" y="197">FactSales</text>
          <text className="star-sub" x="402" y="211">one line of a sale</text>
        </g>
        <g id="fb-n-dimdate" className="n">
          <rect className="star-dim" x="360" y="76" width="84" height="40" rx="7" />
          <text className="star-txt" x="402" y="101">DimDate</text>
        </g>
        <g id="fb-n-dimcustomer" className="n">
          <rect className="star-dim" x="248" y="126" width="84" height="40" rx="7" />
          <text className="star-txt" x="290" y="151">DimCustomer</text>
        </g>
        <g id="fb-n-dimproduct" className="n">
          <rect className="star-dim" x="248" y="234" width="84" height="40" rx="7" />
          <text className="star-txt" x="290" y="259">DimProduct</text>
        </g>
        <g id="fb-n-dimstore" className="n">
          <rect className="star-dim" x="472" y="126" width="84" height="40" rx="7" />
          <text className="star-txt" x="514" y="151">DimStore</text>
        </g>
        <g id="fb-n-dimpromotion" className="n">
          <rect className="star-dim" x="472" y="234" width="84" height="40" rx="7" />
          <text className="star-txt" x="514" y="259">DimPromotion</text>
        </g>
        <g id="fb-n-chip" className="n">
          <rect className="chip" x="322" y="291" width="160" height="30" rx="15" />
          <text className="chip-t" x="402" y="310">FactInventory · FactReturns</text>
        </g>

        {/* ================= CONSUMERS ================= */}
        <g id="fb-n-pbi" className="n">
          <rect className="n__box" x="608" y="42" width="76" height="76" rx="12" />
          <use href="#fb-ic-bi" x="626" y="54" width="40" height="40" />
          <text className="cons__name" x="646" y="134">Power BI</text>
          <text className="cons__sub" x="646" y="145">dashboards</text>
        </g>
        <g id="fb-n-ds" className="n">
          <rect className="n__box" x="608" y="162" width="76" height="76" rx="12" />
          <use href="#fb-ic-net" x="626" y="174" width="40" height="40" />
          <text className="cons__name" x="646" y="254">Data Science</text>
          <text className="cons__sub" x="646" y="265">3 models</text>
        </g>
        <g id="fb-n-agent" className="n">
          <rect className="n__box" x="608" y="282" width="76" height="76" rx="12" />
          <use href="#fb-ic-chat" x="626" y="294" width="40" height="40" />
          <text className="cons__name" x="646" y="374">Data Agent</text>
          <text className="cons__sub" x="646" y="385">ask in words</text>
        </g>
        <g id="fb-n-manager" className="n">
          <rect className="n__box" x="608" y="395" width="76" height="50" rx="10" />
          <use href="#fb-ic-manager" x="633" y="399" width="26" height="26" />
          <text className="lbl" x="646" y="440" textAnchor="middle" style={{ fontSize: '10px' }}>Manager</text>
        </g>

        {/* ================= GOVERNANCE + OPS ================= */}
        <g id="fb-n-gov" className="n">
          <rect className="gov" x="12" y="396" width="558" height="44" rx="10" />
          <g id="fb-b-sec" className="gov-g">
            <rect className="gov__b" x="38" y="404" width="144" height="28" rx="14" />
            <use href="#fb-ic-shield" x="46" y="409" width="18" height="18" />
            <text className="gov__t" x="70" y="422">Security</text>
          </g>
          <g id="fb-b-mon" className="gov-g">
            <rect className="gov__b" x="218" y="404" width="144" height="28" rx="14" />
            <use href="#fb-ic-monitor" x="226" y="409" width="18" height="18" />
            <text className="gov__t" x="250" y="422">Monitoring</text>
          </g>
          <g id="fb-b-dep" className="gov-g">
            <rect className="gov__b" x="398" y="404" width="144" height="28" rx="14" />
            <use href="#fb-ic-git" x="406" y="409" width="18" height="18" />
            <text className="gov__t" x="430" y="422">Deploy</text>
          </g>
        </g>
      </g>
      <g id="fb-packets" />
    </HeroDiagram>
  );
}
