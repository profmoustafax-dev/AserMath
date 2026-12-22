import React from 'react';
import type { ArchetypeId, PrereqId } from '../../engine/math/types';

export type WhiteboardTargetId = ArchetypeId | PrereqId;

export interface WhiteboardEntry {
  titleEn: string;
  subtitleEn: string;
  height?: number;
  render: () => React.ReactNode;
}

const F_MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
const F_SANS = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const C = {
  red: '#EF4444',
  redFill: 'rgba(239, 68, 68, 0.14)',
  cyan: '#38BDF8',
  cyanFill: 'rgba(56, 189, 248, 0.13)',
  emerald: '#10B981',
  emeraldFill: 'rgba(16, 185, 129, 0.14)',
  amber: '#F59E0B',
  amberFill: 'rgba(245, 158, 11, 0.14)',
  text: '#F8FAFC',
  muted: '#94A3B8',
  panel: '#111C31',
  border: '#334155',
};

/**
 * Shared SVG Whiteboard Primitives — clean 358px mobile coordinate system
 */
const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  stroke: string;
  fill?: string;
  dashed?: boolean;
  rx?: number;
}> = ({ x, y, w, h, stroke, fill = C.panel, dashed = false, rx = 8 }) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx={rx}
    fill={fill}
    stroke={stroke}
    strokeWidth={1.8}
    strokeDasharray={dashed ? '5 3' : undefined}
  />
);

const Badge: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  text: string;
  color: string;
  fill: string;
  fontSize?: number;
}> = ({ x, y, w, h = 22, text, color, fill, fontSize = 12 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={5} fill={fill} stroke={color} strokeWidth={1.2} />
    <text
      x={x + w / 2}
      y={y + h / 2 + 4}
      textAnchor="middle"
      fill={color}
      fontSize={fontSize}
      fontWeight={700}
      fontFamily={F_SANS}
    >
      {text}
    </text>
  </g>
);

const Arrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: 'cyan' | 'red' | 'emerald' | 'amber';
  dashed?: boolean;
}> = ({ x1, y1, x2, y2, color, dashed }) => (
  <line
    x1={x1}
    y1={y1}
    x2={x2}
    y2={y2}
    stroke={C[color]}
    strokeWidth={2.2}
    strokeDasharray={dashed ? '4 3' : undefined}
    markerEnd={`url(#wb-arrow-${color})`}
  />
);

const CurveArrow: React.FC<{
  d: string;
  color: 'cyan' | 'red' | 'emerald' | 'amber';
}> = ({ d, color }) => (
  <path
    d={d}
    fill="none"
    stroke={C[color]}
    strokeWidth={2.2}
    markerEnd={`url(#wb-arrow-${color})`}
  />
);

/**
 * 35 Color-Coded Annotated English Visual Whiteboards:
 * - ALL 17 Prep 3 Math Archetypes (M01–M17)
 * - ALL 18 Corequisite Tool Unlock Nodes (N1–N5, E1, F1–F3, R1, D1–D2, G1–G4, S1–S2)
 */
export const WHITEBOARD_ENTRIES: Record<WhiteboardTargetId, WhiteboardEntry> = {
  // =========================================================================
  // ARCHETYPES M01–M17
  // =========================================================================

  M11: {
    titleEn: 'Q11 · Domain & Unknown Constant',
    subtitleEn: 'Denominator = 0 → Undefined! Substitute excluded x',
    height: 274,
    render: () => (
      <g>
        {/* Top given badge */}
        <Box x={14} y={10} w={174} h={34} stroke={C.cyan} fill={C.cyanFill} />
        <text x={101} y={32} textAnchor="middle" fill={C.cyan} fontSize={13} fontWeight={700} fontFamily={F_SANS}>
          Domain = ℝ \ {'{6}'}
        </text>
        <Badge x={200} y={15} w={144} h={24} text="Trap: Never use top!" color={C.amber} fill={C.amberFill} fontSize={11} />

        {/* Fraction f(x) */}
        <text x={20} y={104} fill={C.text} fontSize={16.5} fontWeight={700} fontFamily={F_MONO}>
          f(x) =
        </text>

        {/* Numerator */}
        <text x={148} y={84} textAnchor="middle" fill={C.muted} fontSize={15.5} fontWeight={600} fontFamily={F_MONO}>
          x + 6
        </text>
        <Arrow x1={232} y1={78} x2={184} y2={78} color="cyan" dashed />
        <text x={238} y={82} fill={C.muted} fontSize={12} fontWeight={600} fontFamily={F_SANS}>
          Numerator
        </text>

        {/* Fraction bar */}
        <line x1={84} y1={96} x2={212} y2={96} stroke={C.text} strokeWidth={2.2} />

        {/* RED FORBIDDEN BOX around Denominator */}
        <Box x={84} y={104} w={130} h={34} stroke={C.red} fill={C.redFill} rx={7} />
        <text x={149} y={126} textAnchor="middle" fill="#FCA5A5" fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          x² − ax + 36
        </text>

        {/* Red arrow & badge for Denominator = 0 */}
        <Arrow x1={238} y1={120} x2={217} y2={120} color="red" />
        <text x={243} y={117} fill={C.red} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Denominator
        </text>
        <text x={243} y={133} fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          = 0 → Undefined!
        </text>

        {/* Cyan curved arrow from Domain = R \ {6} into red box */}
        <CurveArrow d="M 70 44 C 44 72, 48 118, 80 121" color="cyan" />
        <Badge x={8} y={145} w={134} h={22} text="Substitute x = 6" color={C.cyan} fill={C.cyanFill} fontSize={11.5} />

        {/* Emerald final verified solve box (2 centered lines with generous side padding) */}
        <Arrow x1={149} y1={138} x2={149} y2={176} color="emerald" />
        <Box x={14} y={180} w={330} h={82} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={201} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Set Denominator = 0 at x = 6:
        </text>
        <text x={179} y={226} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          (6)² − a(6) + 36 = 0
        </text>
        <text x={179} y={249} textAnchor="middle" fill={C.emerald} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          72 = 6a  →  a = 12 ✓
        </text>
      </g>
    ),
  },

  M15: {
    titleEn: 'Q15 · Standard Deviation σ (3 Marks)',
    subtitleEn: 'Mean x̄ → Deviations → Square ALL (+) → σ = √(Σ/n)',
    height: 284,
    render: () => (
      <g>
        {/* Step 1: Mean Header */}
        <Box x={12} y={8} w={334} h={34} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={30} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          <tspan fill={C.cyan} fontFamily={F_SANS}>1. Mean: </tspan>
          x̄ = (11+9+7+5+3) / 5 = 7
        </text>

        {/* 3-Column Table */}
        <Box x={12} y={52} w={218} h={118} stroke={C.border} fill={C.panel} />
        <line x1={12} y1={78} x2={230} y2={78} stroke={C.border} strokeWidth={1.4} />
        <line x1={62} y1={52} x2={62} y2={170} stroke={C.border} strokeWidth={1.2} />
        <line x1={142} y1={52} x2={142} y2={170} stroke={C.border} strokeWidth={1.2} />

        <text x={37} y={70} textAnchor="middle" fill={C.cyan} fontSize={13} fontWeight={700} fontFamily={F_MONO}>x</text>
        <text x={102} y={70} textAnchor="middle" fill={C.cyan} fontSize={13} fontWeight={700} fontFamily={F_MONO}>x − x̄</text>
        <text x={186} y={70} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>(x − x̄)²</text>

        {/* Sample rows */}
        <text x={37} y={98} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>11</text>
        <text x={102} y={98} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>+4</text>
        <text x={186} y={98} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>16</text>

        <text x={37} y={120} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>7</text>
        <text x={102} y={120} textAnchor="middle" fill={C.muted} fontSize={13} fontFamily={F_MONO}>0</text>
        <text x={186} y={120} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>0</text>

        {/* Highlight negative deviation row */}
        <rect x={14} y={127} width={214} height={22} rx={4} fill={C.amberFill} stroke={C.amber} strokeWidth={1.1} />
        <text x={37} y={142} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>3</text>
        <text x={102} y={142} textAnchor="middle" fill={C.amber} fontSize={13} fontWeight={700} fontFamily={F_MONO}>−4</text>
        <text x={186} y={142} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>+16 ✓</text>

        <text x={102} y={164} textAnchor="middle" fill={C.muted} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Total Σ =</text>
        <text x={186} y={164} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>40</text>

        {/* Right Amber Trap Callout */}
        <Box x={242} y={54} w={104} h={114} stroke={C.amber} fill={C.amberFill} />
        <text x={294} y={76} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          SIGN TRAP!
        </text>
        <text x={294} y={100} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          (−4)² = +16
        </text>
        <text x={294} y={122} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          NOT −16 ✗
        </text>
        <text x={294} y={145} textAnchor="middle" fill={C.text} fontSize={11} fontFamily={F_SANS}>
          Every square
        </text>
        <text x={294} y={160} textAnchor="middle" fill={C.text} fontSize={11} fontFamily={F_SANS}>
          is positive (+)
        </text>
        <Arrow x1={242} y1={138} x2={228} y2={138} color="amber" />

        {/* Step 3: Final Formula Box — 2 clean centered lines with >= 50px side padding */}
        <Arrow x1={186} y1={172} x2={186} y2={188} color="emerald" />
        <Box x={12} y={192} w={334} h={82} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={213} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Final Formula (Don&apos;t forget the √ root!):
        </text>
        <text x={179} y={237} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          σ = √( Σ(x − x̄)² / n )
        </text>
        <text x={179} y={260} textAnchor="middle" fill={C.emerald} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          = √(40 / 5) = √8 ≈ 2.83 ✓
        </text>
      </g>
    ),
  },

  M13: {
    titleEn: 'Q13 · Rational Division & Domain (3 Marks)',
    subtitleEn: 'Factor → Pre-Cancel Domain (3 places!) → Flip & Cancel',
    height: 298,
    render: () => (
      <g>
        {/* Top factored fraction */}
        <text x={16} y={22} fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Step 1: Factor ALL 4 parts FIRST
        </text>
        {/* Left fraction */}
        <text x={82} y={52} textAnchor="middle" fill={C.text} fontSize={12.5} fontFamily={F_MONO}>(x−2)(x+2)</text>
        <line x1={24} y1={60} x2={140} y2={60} stroke={C.text} strokeWidth={1.8} />
        <Box x={22} y={66} w={120} h={26} stroke={C.red} fill={C.redFill} rx={5} />
        <text x={82} y={83} textAnchor="middle" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_MONO}>(x+1)(x−2)</text>

        {/* Division sign */}
        <text x={164} y={66} textAnchor="middle" fill={C.amber} fontSize={22} fontWeight={700} fontFamily={F_MONO}>÷</text>

        {/* Right fraction — BOTH top & bottom boxed in RED! */}
        <Box x={186} y={30} w={156} h={26} stroke={C.red} fill={C.redFill} rx={5} />
        <text x={264} y={47} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>(x+2)(x+3) ← N2!</text>
        <line x1={190} y1={60} x2={338} y2={60} stroke={C.text} strokeWidth={1.8} />
        <Box x={186} y={66} w={156} h={26} stroke={C.red} fill={C.redFill} rx={5} />
        <text x={264} y={83} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>(x−1)(x+3) ← D2</text>

        {/* Red Domain Callout */}
        <Arrow x1={82} y1={92} x2={82} y2={110} color="red" />
        <Arrow x1={264} y1={92} x2={264} y2={110} color="red" />
        <Box x={14} y={114} w={330} h={68} stroke={C.red} fill={C.redFill} />
        <text x={179} y={133} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Step 2: Pre-Cancel Domain (All 3 Red Boxes!)
        </text>
        <text x={179} y={153} textAnchor="middle" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          ℝ \ ( Z(D1) ∪ Z(D2) ∪ Z(N2) )
        </text>
        <text x={179} y={173} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          Domain = ℝ \ {'{−3, −2, −1, 1, 2}'}
        </text>

        {/* Step 3: Flip & Cancel */}
        <Arrow x1={179} y1={182} x2={179} y2={198} color="cyan" />
        <Box x={14} y={202} w={330} h={86} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={221} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Step 3: Flip 2nd fraction (÷ → ×) &amp; Cancel
        </text>
        <text x={179} y={242} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          Cancel (x−2), (x+2), (x+3)
        </text>
        <text x={179} y={263} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          → f(x) = (x − 1) / (x + 1) ✓
        </text>
        <text x={179} y={280} textAnchor="middle" fill={C.amber} fontSize={11} fontWeight={600} fontFamily={F_SANS}>
          Trap: Never cancel before writing Domain!
        </text>
      </g>
    ),
  },

  M16: {
    titleEn: 'Q16 · Bowtie Similarity Proof (3 Marks)',
    subtitleEn: 'AB ∥ DC → Z-Angles + X-Angles → AA Similarity → Ratio',
    height: 262,
    render: () => (
      <g>
        {/* Bowtie Geometry Diagram */}
        <Box x={12} y={8} w={196} h={146} stroke={C.border} fill={C.panel} />
        {/* Parallel segments AB and DC */}
        <line x1={38} y1={28} x2={52} y2={132} stroke={C.cyan} strokeWidth={2.6} />
        <line x1={182} y1={42} x2={172} y2={116} stroke={C.cyan} strokeWidth={2.6} />
        {/* Transversals AC and BD crossing at E */}
        <line x1={38} y1={28} x2={172} y2={116} stroke={C.text} strokeWidth={1.8} />
        <line x1={52} y1={132} x2={182} y2={42} stroke={C.text} strokeWidth={1.8} />

        {/* Parallel arrow ticks */}
        <polygon points="44,78 40,86 48,86" fill={C.cyan} />
        <polygon points="177,76 173,84 181,84" fill={C.cyan} />

        {/* Angle highlights: Z-angles (amber) & X-angles (emerald) */}
        <circle cx={47} cy={38} r={7} fill={C.amberFill} stroke={C.amber} strokeWidth={1.6} />
        <circle cx={162} cy={106} r={7} fill={C.amberFill} stroke={C.amber} strokeWidth={1.6} />
        <circle cx={106} cy={78} r={7} fill={C.emeraldFill} stroke={C.emerald} strokeWidth={1.6} />
        <circle cx={128} cy={78} r={7} fill={C.emeraldFill} stroke={C.emerald} strokeWidth={1.6} />

        {/* Vertex Labels */}
        <text x={24} y={26} fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_SANS}>A</text>
        <text x={36} y={145} fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_SANS}>B</text>
        <text x={115} y={64} fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_SANS}>E</text>
        <text x={186} y={38} fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_SANS}>D</text>
        <text x={178} y={132} fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_SANS}>C</text>

        <text x={20} y={86} fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>6</text>
        <text x={186} y={84} fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>4</text>
        <text x={78} y={48} fill={C.muted} fontSize={11.5} fontFamily={F_MONO}>7.5</text>

        {/* Right Side: Proof Steps */}
        <Box x={216} y={8} w={130} h={68} stroke={C.amber} fill={C.amberFill} />
        <text x={224} y={26} fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>1. Alternate (Z):</text>
        <text x={224} y={44} fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>∠BAE = ∠DCE</text>
        <text x={224} y={62} fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>(since AB ∥ DC)</text>

        <Box x={216} y={84} w={130} h={70} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={224} y={102} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>2. Vertical (X):</text>
        <text x={224} y={120} fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>∠AEB = ∠CED</text>
        <text x={224} y={140} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>→ AA Similarity ✓</text>

        {/* Bottom Vertex Order & Proportion */}
        <Box x={12} y={162} w={334} h={92} stroke={C.cyan} fill={C.panel} />
        <text x={22} y={183} fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Vertex Order: △ABE ∼ △CDE
        </text>
        <Badge x={236} y={168} w={102} h={20} text="NOT △DCE!" color={C.red} fill={C.redFill} fontSize={11} />
        <text x={179} y={211} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          AB / CD = AE / CE  →  6 / 4 = 7.5 / EC
        </text>
        <text x={179} y={238} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          EC = (4 × 7.5) / 6 = 5 cm ✓
        </text>
      </g>
    ),
  },

  M17: {
    titleEn: 'Q17 · Quadratic Graph & Vertex (3 Marks)',
    subtitleEn: 'Vertex (h, k) flips inner sign → Axis x = h → Min / Max',
    height: 260,
    render: () => (
      <g>
        {/* Left: Mini Parabola Graph */}
        <Box x={12} y={8} w={172} h={168} stroke={C.border} fill={C.panel} />
        {/* Axes */}
        <line x1={24} y1={134} x2={172} y2={134} stroke="#64748B" strokeWidth={1.3} />
        <line x1={132} y1={20} x2={132} y2={164} stroke="#64748B" strokeWidth={1.3} />
        <text x={165} y={128} fill={C.muted} fontSize={11} fontFamily={F_MONO}>x</text>
        <text x={138} y={28} fill={C.muted} fontSize={11} fontFamily={F_MONO}>y</text>

        {/* Axis of Symmetry dashed cyan line at x = -3 (svg x=80) */}
        <line x1={80} y1={22} x2={80} y2={162} stroke={C.cyan} strokeWidth={1.8} strokeDasharray="4 3" />
        <text x={80} y={20} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>
          Axis: x = −3
        </text>

        {/* Parabola opening upward */}
        <path d="M 38 36 Q 80 256 122 36" fill="none" stroke={C.emerald} strokeWidth={2.6} />
        {/* Vertex dot at (80, 146) */}
        <circle cx={80} cy={146} r={5.5} fill={C.emerald} stroke="#0B1220" strokeWidth={2} />
        <text x={80} y={168} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          Vertex (−3, −1)
        </text>

        {/* Right: Equation breakdown */}
        <Box x={192} y={8} w={154} h={52} stroke={C.cyan} fill={C.cyanFill} />
        <text x={269} y={27} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Vertex Form
        </text>
        <text x={269} y={48} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          f(x) = (x+3)² − 1
        </text>

        {/* Red / Amber Sign Flip Alert */}
        <Box x={192} y={68} w={154} h={54} stroke={C.red} fill={C.redFill} />
        <text x={269} y={87} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          FLIP INSIDE SIGN!
        </text>
        <text x={269} y={108} textAnchor="middle" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          (x + 3) → h = −3
        </text>

        {/* Standard form fallback */}
        <Box x={192} y={130} w={154} h={46} stroke={C.amber} fill={C.amberFill} />
        <text x={269} y={148} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          If Standard Form:
        </text>
        <text x={269} y={166} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          h = −b / 2a
        </text>

        {/* Bottom Summary */}
        <Box x={12} y={184} w={334} h={68} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={204} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Opens Up (+x²) → Minimum Value = k = −1
        </text>
        <text x={179} y={224} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_SANS}>
          Opens Down (−x²) → Maximum Value = k
        </text>
        <text x={179} y={243} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Table check: symmetric y-values around x = h ✓
        </text>
      </g>
    ),
  },

  M10: {
    titleEn: 'Q10 · Exponential Equation (2 Marks)',
    subtitleEn: 'Match Base → Equate Exponents → Solve Linear',
    height: 262,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={44} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={37} textAnchor="middle" fill={C.text} fontSize={17} fontWeight={700} fontFamily={F_MONO}>
          5^(2x − 1)  =  125
        </text>

        <Arrow x1={242} y1={54} x2={242} y2={82} color="cyan" />
        <Badge x={176} y={58} w={156} h={22} text="Rewrite 125 = 5³" color={C.cyan} fill={C.cyanFill} fontSize={12} />

        {/* Same base highlight */}
        <Box x={14} y={88} w={330} h={46} stroke={C.border} fill={C.panel} />
        <Box x={64} y={96} w={26} h={30} stroke={C.emerald} fill={C.emeraldFill} rx={5} />
        <text x={77} y={117} textAnchor="middle" fill={C.emerald} fontSize={17} fontWeight={700} fontFamily={F_MONO}>5</text>
        <text x={128} y={110} textAnchor="middle" fill={C.cyan} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>2x − 1</text>
        <text x={176} y={117} textAnchor="middle" fill={C.text} fontSize={16} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Box x={200} y={96} w={26} h={30} stroke={C.emerald} fill={C.emeraldFill} rx={5} />
        <text x={213} y={117} textAnchor="middle" fill={C.emerald} fontSize={17} fontWeight={700} fontFamily={F_MONO}>5</text>
        <text x={238} y={110} textAnchor="middle" fill={C.cyan} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>3</text>
        <text x={294} y={116} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>Same Base!</text>

        {/* Trap bar (2 clean centered lines) */}
        <Box x={14} y={142} w={330} h={44} stroke={C.red} fill={C.redFill} />
        <text x={179} y={160} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Trap: 125 = 5³ (NOT 5 × 25!)
        </text>
        <text x={179} y={178} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>
          Remember:  a⁰ = 1   &amp;   1/aⁿ = a⁻ⁿ
        </text>

        {/* Final step */}
        <Arrow x1={179} y1={186} x2={179} y2={202} color="emerald" />
        <Box x={14} y={206} w={330} h={46} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={234} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          2x − 1 = 3 → 2x = 4 → S.S. = {'{2}'} ✓
        </text>
      </g>
    ),
  },

  M12: {
    titleEn: 'Q12 · Straight Line Equation (2 Marks)',
    subtitleEn: 'Slope m = (y₂−y₁)/(x₂−x₁) → Plug 1 Point → Find c',
    height: 248,
    render: () => (
      <g>
        <Box x={14} y={8} w={330} h={34} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={30} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          Given Points:  A(3, 7)  and  B(2, 5)
        </text>

        {/* Step 1: Slope */}
        <Box x={14} y={52} w={212} h={58} stroke={C.cyan} fill={C.panel} />
        <text x={120} y={71} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>1. Slope (Rise / Run):</text>
        <text x={120} y={95} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          m = (7 − 5) / (3 − 2) = 2
        </text>

        {/* Red trap */}
        <Box x={234} y={52} w={110} h={58} stroke={C.red} fill={C.redFill} />
        <text x={289} y={72} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          DO NOT FLIP!
        </text>
        <text x={289} y={94} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>
          Δy on TOP!
        </text>

        {/* Step 2: Plug point */}
        <Arrow x1={120} y1={110} x2={120} y2={128} color="cyan" />
        <Box x={14} y={132} w={330} h={48} stroke={C.amber} fill={C.amberFill} />
        <text x={179} y={151} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          2. Plug (2, 5) into y = mx + c  (x = 2, y = 5):
        </text>
        <text x={179} y={171} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          5 = 2(2) + c  →  5 = 4 + c  →  c = 1
        </text>

        {/* Step 3: Equation */}
        <Arrow x1={179} y1={180} x2={179} y2={196} color="emerald" />
        <Box x={14} y={200} w={330} h={42} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={226} textAnchor="middle" fill={C.emerald} fontSize={14.5} fontWeight={700} fontFamily={F_MONO}>
          Final Equation:  y = 2x + 1 ✓
        </text>
      </g>
    ),
  },

  M14: {
    titleEn: 'Q14 · Right-Triangle Trigonometry (3 Marks)',
    subtitleEn: 'Label Opposite, Adjacent, Hypotenuse → Pick SOH·CAH·TOA',
    height: 256,
    render: () => (
      <g>
        {/* Right Triangle Diagram */}
        <Box x={12} y={8} w={196} h={150} stroke={C.border} fill={C.panel} />
        <polygon points="32,134 186,134 186,32" fill="rgba(56,189,248,0.08)" stroke={C.text} strokeWidth={2} />
        {/* Right angle box */}
        <polyline points="172,134 172,120 186,120" fill="none" stroke={C.emerald} strokeWidth={2} />
        {/* Angle 60° arc */}
        <path d="M 60 134 A 28 28 0 0 0 54 118" fill="none" stroke={C.cyan} strokeWidth={2.2} />
        <text x={66} y={126} fill={C.cyan} fontSize={13} fontWeight={700} fontFamily={F_MONO}>60°</text>

        {/* Side Labels */}
        <text x={136} y={88} fill={C.amber} fontSize={11} fontWeight={700} fontFamily={F_SANS}>Opposite</text>
        <text x={142} y={102} fill={C.text} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>20√3</text>
        <text x={72} y={68} fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>Hypotenuse = x</text>
        <text x={110} y={150} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>Adjacent</text>

        {/* SOH CAH TOA Reference */}
        <Box x={216} y={8} w={130} h={150} stroke={C.cyan} fill={C.cyanFill} />
        <text x={281} y={28} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          TRIG KEYS
        </text>
        <text x={281} y={50} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>sin = Opp/Hyp</text>
        <text x={281} y={70} textAnchor="middle" fill={C.text} fontSize={11.5} fontFamily={F_MONO}>cos = Adj/Hyp</text>
        <text x={281} y={90} textAnchor="middle" fill={C.text} fontSize={11.5} fontFamily={F_MONO}>tan = Opp/Adj</text>
        <line x1={226} y1={102} x2={336} y2={102} stroke={C.border} strokeWidth={1} />
        <text x={281} y={120} textAnchor="middle" fill={C.amber} fontSize={11} fontWeight={700} fontFamily={F_MONO}>sin 30° = 1/2</text>
        <text x={281} y={136} textAnchor="middle" fill={C.amber} fontSize={11} fontWeight={700} fontFamily={F_MONO}>sin 60° = √3/2</text>
        <text x={281} y={152} textAnchor="middle" fill={C.amber} fontSize={11} fontWeight={700} fontFamily={F_MONO}>tan 45° = 1</text>

        {/* Final Solve */}
        <Box x={12} y={168} w={334} h={78} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={189} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Given Opposite &amp; want Hypotenuse → use sin 60°:
        </text>
        <text x={179} y={213} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          sin 60° = (20√3) / x = √3 / 2
        </text>
        <text x={179} y={235} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          Cross-multiply → x = 40 cm ✓
        </text>
      </g>
    ),
  },

  M01: {
    titleEn: 'Q1 · Laws of Exponents (MCQ)',
    subtitleEn: 'Power of a Power → Multiply · Divide → Subtract',
    height: 236,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={46} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={39} textAnchor="middle" fill={C.text} fontSize={16} fontWeight={700} fontFamily={F_MONO}>
          (x³)⁵ / (x⁸)²  =  x¹⁵ / x¹⁶
        </text>

        <Box x={14} y={66} w={160} h={66} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={86} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Power of Power</text>
        <text x={94} y={106} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>(xᵐ)ⁿ = xᵐ·ⁿ</text>
        <text x={94} y={124} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>MULTIPLY powers</text>

        <Box x={184} y={66} w={160} h={66} stroke={C.red} fill={C.redFill} />
        <text x={264} y={86} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>CLASSIC TRAP!</text>
        <text x={264} y={106} textAnchor="middle" fill="#FCA5A5" fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>(x³)⁵ ≠ x⁸ ✗</text>
        <text x={264} y={124} textAnchor="middle" fill={C.amber} fontSize={11.5} fontFamily={F_SANS}>Don&apos;t add 3+5!</text>

        <Box x={14} y={144} w={330} h={80} stroke={C.emerald} fill={C.panel} />
        <text x={179} y={166} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Divide same base → Subtract powers (top − bottom):
        </text>
        <text x={179} y={190} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          x¹⁵ / x¹⁶ = x^(15−16) = x⁻¹ = 1/x ✓
        </text>
        <text x={179} y={213} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={600} fontFamily={F_SANS}>
          Negative power flips down:  a⁻ⁿ = 1 / aⁿ
        </text>
      </g>
    ),
  },

  M02: {
    titleEn: 'Q2 · Quadratic Vertex & Y-Intercept (MCQ)',
    subtitleEn: 'Vertex x-coord h = −b/(2a) · Y-Intercept: put x = 0',
    height: 238,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={42} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={36} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          f(x) = 2x² − 8x + 7  (a=2, b=−8, c=7)
        </text>

        <Box x={14} y={62} w={196} h={74} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={112} y={82} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>1. Vertex x-coordinate:</text>
        <text x={112} y={104} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>h = −b / (2a)</text>
        <text x={112} y={125} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>= −(−8)/(2·2) = 2 ✓</text>

        <Box x={218} y={62} w={126} h={74} stroke={C.red} fill={C.redFill} />
        <text x={281} y={84} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>SIGN TRAP!</text>
        <text x={281} y={105} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>−(−8) = +8</text>
        <text x={281} y={125} textAnchor="middle" fill={C.amber} fontSize={11} fontFamily={F_SANS}>Keep minus in −b</text>

        <Box x={14} y={146} w={330} h={80} stroke={C.cyan} fill={C.panel} />
        <text x={179} y={168} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          2. Y-Axis Intersection (Always plug x = 0!):
        </text>
        <text x={179} y={192} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          f(0) = c  →  Point (0, c) = (0, 7) ✓
        </text>
        <text x={179} y={214} textAnchor="middle" fill={C.amber} fontSize={11.5} fontFamily={F_SANS}>
          Trap: Y-intercept is (0, c), NEVER (c, 0)!
        </text>
      </g>
    ),
  },

  M03: {
    titleEn: 'Q3 · Dilation Scale Factor k (MCQ)',
    subtitleEn: 'Center O(0,0): k = Image / Original (NEW ÷ OLD)',
    height: 248,
    render: () => (
      <g>
        <Box x={14} y={10} w={144} h={46} stroke={C.muted} fill={C.panel} />
        <text x={86} y={28} textAnchor="middle" fill={C.muted} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>ORIGINAL (OLD)</text>
        <text x={86} y={48} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>A(6, −2)</text>

        <Arrow x1={160} y1={33} x2={198} y2={33} color="cyan" />
        <text x={179} y={25} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_MONO}>× k</text>

        <Box x={202} y={10} w={142} h={46} stroke={C.cyan} fill={C.cyanFill} />
        <text x={273} y={28} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>IMAGE (NEW)</text>
        <text x={273} y={48} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>B(3, −1)</text>

        {/* Formula (2 centered lines safely inside w=204 box) */}
        <Box x={14} y={68} w={204} h={78} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={116} y={88} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Scale Factor Formula:</text>
        <text x={116} y={110} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          k = Image / Original
        </text>
        <text x={116} y={133} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          = 3 / 6 = 1/2 ✓
        </text>

        <Box x={226} y={68} w={118} h={78} stroke={C.red} fill={C.redFill} />
        <text x={285} y={96} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>INVERT TRAP!</text>
        <text x={285} y={120} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>NOT 6 / 3 ✗</text>

        <Box x={14} y={158} w={330} h={78} stroke={C.amber} fill={C.panel} />
        <text x={179} y={180} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Reduction vs Enlargement:</text>
        <text x={179} y={203} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_MONO}>0 &lt; k &lt; 1 → Reduction (50% = 1/2)</text>
        <text x={179} y={224} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_MONO}>k &gt; 1 → Enlargement (2, 120%)</text>
      </g>
    ),
  },

  M04: {
    titleEn: 'Q4 · Similar Polygons & Perimeters (MCQ)',
    subtitleEn: 'Perimeter Ratio = k (Linear) · Area Ratio = k² (Squared)',
    height: 236,
    render: () => (
      <g>
        {/* Two similar polygons */}
        <Box x={14} y={10} w={152} h={92} stroke={C.cyan} fill={C.panel} />
        <polygon points="36,84 114,84 52,32" fill={C.cyanFill} stroke={C.cyan} strokeWidth={2} />
        <text x={98} y={48} fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>Side = 6</text>
        <text x={98} y={66} fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Big △</text>

        <Box x={192} y={10} w={152} h={92} stroke={C.emerald} fill={C.panel} />
        <polygon points="220,84 268,84 230,52" fill={C.emeraldFill} stroke={C.emerald} strokeWidth={2} />
        <text x={286} y={54} fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>3, 4, 5</text>
        <text x={286} y={72} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>P = 12</text>

        <text x={179} y={62} textAnchor="middle" fill={C.amber} fontSize={20} fontWeight={700} fontFamily={F_MONO}>∼</text>

        {/* Linear vs Area Comparison */}
        <Box x={14} y={114} w={162} h={110} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={95} y={136} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_SANS}>PERIMETER = k</text>
        <text x={95} y={160} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>k = 6 / 3 = 2</text>
        <text x={95} y={184} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>P(big) = 2 × 12</text>
        <text x={95} y={208} textAnchor="middle" fill={C.emerald} fontSize={14} fontWeight={700} fontFamily={F_MONO}>= 24 cm ✓</text>

        <Box x={184} y={114} w={160} h={110} stroke={C.red} fill={C.redFill} />
        <text x={264} y={136} textAnchor="middle" fill={C.red} fontSize={13} fontWeight={700} fontFamily={F_SANS}>AREA = k²</text>
        <text x={264} y={160} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>Trap Check!</text>
        <text x={264} y={184} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_SANS}>Never square k</text>
        <text x={264} y={204} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_SANS}>for Perimeters!</text>
      </g>
    ),
  },

  M05: {
    titleEn: 'Q5 · Exponential Substitution (MCQ)',
    subtitleEn: 'Rewrite Big Base as Power of Small Base → Substitute',
    height: 230,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={42} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={36} textAnchor="middle" fill={C.text} fontSize={15} fontWeight={700} fontFamily={F_MONO}>
          Given: 3ʸ = 2   →   Find: 9ʸ
        </text>

        <Arrow x1={179} y1={52} x2={179} y2={76} color="cyan" />

        <Box x={14} y={80} w={330} h={58} stroke={C.border} fill={C.panel} />
        <text x={179} y={102} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Step 1: Replace 9 with 3², then swap exponents:
        </text>
        <text x={179} y={126} textAnchor="middle" fill={C.text} fontSize={14.5} fontWeight={700} fontFamily={F_MONO}>
          9ʸ = (3²)ʸ = (3ʸ)²
        </text>

        <Box x={14} y={148} w={194} h={70} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={111} y={170} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Step 2: Plug 3ʸ = 2:</text>
        <text x={111} y={198} textAnchor="middle" fill={C.text} fontSize={15.5} fontWeight={700} fontFamily={F_MONO}>(2)² = 4 ✓</text>

        <Box x={216} y={148} w={128} h={70} stroke={C.red} fill={C.redFill} />
        <text x={280} y={170} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>TRAP!</text>
        <text x={280} y={192} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>NOT 3 × 2 ✗</text>
        <text x={280} y={209} textAnchor="middle" fill={C.amber} fontSize={11} fontFamily={F_SANS}>Power, not ×!</text>
      </g>
    ),
  },

  M06: {
    titleEn: 'Q6 · Set of Zeroes of a Fraction (MCQ)',
    subtitleEn: 'Z(f) = Zeroes of Numerator MINUS Zeroes of Denominator',
    height: 244,
    render: () => (
      <g>
        {/* Example Fraction */}
        <Box x={14} y={10} w={162} h={74} stroke={C.border} fill={C.panel} />
        <text x={95} y={36} textAnchor="middle" fill={C.emerald} fontSize={15} fontWeight={700} fontFamily={F_MONO}>x − 3</text>
        <line x1={42} y1={46} x2={148} y2={46} stroke={C.text} strokeWidth={1.8} />
        <Box x={32} y={52} w={126} h={24} stroke={C.red} fill={C.redFill} rx={4} />
        <text x={95} y={68} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>(x−3)(x+3)</text>

        {/* Arrows to right explanation */}
        <Arrow x1={176} y1={32} x2={198} y2={32} color="emerald" />
        <text x={204} y={36} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Top = 0 → {'{3}'}</text>

        <Arrow x1={176} y1={64} x2={198} y2={64} color="red" />
        <text x={204} y={68} fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>Bottom = 0 → {'{3, −3}'}</text>

        {/* Formula box */}
        <Box x={14} y={96} w={330} h={64} stroke={C.amber} fill={C.amberFill} />
        <text x={179} y={118} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Rule: Z(f) = Z(Numerator) \ Z(Denominator)
        </text>
        <text x={179} y={142} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          {'{3}'} \ {'{3, −3}'} = ∅  (Empty Set!) ✓
        </text>

        <Box x={14} y={170} w={330} h={62} stroke={C.cyan} fill={C.panel} />
        <text x={179} y={192} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Constant &amp; No-Root Shortcuts:
        </text>
        <text x={179} y={216} textAnchor="middle" fill={C.text} fontSize={11.5} fontFamily={F_MONO}>
          f(x) = 3 or x²+4 → Never 0 → Z(f) = ∅
        </text>
      </g>
    ),
  },

  M07: {
    titleEn: 'Q7 · Trig Identities & Complementary Angles',
    subtitleEn: 'sin A = cos B (acute) → A + B = 90° · tan θ = sin θ / cos θ',
    height: 236,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={68} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={32} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Rule 1 · Complementary Acute Angles:
        </text>
        <text x={179} y={56} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          sin A = cos B  ⇒  A + B = 90° ✓
        </text>

        <Box x={14} y={88} w={330} h={64} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={108} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Example: sin 40° = cos y  (y acute)
        </text>
        <text x={179} y={132} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          40° + y = 90°  →  y = 50° ✓
        </text>

        <Box x={14} y={162} w={180} h={62} stroke={C.amber} fill={C.panel} />
        <text x={104} y={184} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Rule 2 · Tangent:</text>
        <text x={104} y={208} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>tan θ = sin θ / cos θ</text>

        <Box x={202} y={162} w={142} h={62} stroke={C.red} fill={C.redFill} />
        <text x={273} y={184} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>TRAP!</text>
        <text x={273} y={206} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>Don&apos;t set A = B!</text>
      </g>
    ),
  },

  M08: {
    titleEn: 'Q8 · Parallel vs Perpendicular Slopes (MCQ)',
    subtitleEn: 'ax + by + c = 0 → m = −a/b · Parallel: m₁=m₂ · Perp: −1/m',
    height: 258,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={46} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={29} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Standard Form Slope Shortcut:
        </text>
        <text x={179} y={48} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          ax + by + c = 0  →  m = −a / b
        </text>

        <Box x={14} y={66} w={160} h={92} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={88} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>PARALLEL (∥)</text>
        <text x={94} y={114} textAnchor="middle" fill={C.text} fontSize={14.5} fontWeight={700} fontFamily={F_MONO}>m₁ = m₂</text>
        <text x={94} y={138} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>Exact same slope</text>

        <Box x={184} y={66} w={160} h={92} stroke={C.amber} fill={C.amberFill} />
        <text x={264} y={88} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>PERPENDICULAR (⊥)</text>
        <text x={264} y={112} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>m₁ · m₂ = −1</text>
        <text x={264} y={133} textAnchor="middle" fill={C.text} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>FLIP &amp; NEGATE!</text>
        <text x={264} y={150} textAnchor="middle" fill={C.amber} fontSize={11.5} fontFamily={F_MONO}>3/4 → −4/3</text>

        <Box x={14} y={168} w={330} h={78} stroke={C.red} fill={C.redFill} />
        <text x={179} y={189} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Inclination &amp; Vertical Line Lock:
        </text>
        <text x={179} y={212} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          m = tan θ   (tan 45° = 1)
        </text>
        <text x={179} y={234} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          Line ⊥ x-axis  →  Undefined!
        </text>
      </g>
    ),
  },

  M09: {
    titleEn: 'Q9 · Range, Stem-and-Leaf & IQR (MCQ)',
    subtitleEn: 'Range = Max − Min (Read Stem + Leaf!) · IQR = Q₃ − Q₁',
    height: 244,
    render: () => (
      <g>
        {/* Mini Stem-and-Leaf */}
        <Box x={14} y={10} w={146} h={108} stroke={C.cyan} fill={C.panel} />
        <text x={44} y={30} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Stem</text>
        <text x={110} y={30} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Leaves</text>
        <line x1={68} y1={16} x2={68} y2={112} stroke={C.cyan} strokeWidth={1.6} />
        <line x1={20} y1={36} x2={154} y2={36} stroke={C.border} strokeWidth={1.2} />

        <text x={44} y={56} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>1</text>
        <text x={106} y={56} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>3  6  7</text>
        <text x={44} y={78} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>2</text>
        <text x={106} y={78} textAnchor="middle" fill={C.muted} fontSize={13} fontFamily={F_MONO}>0  5  8</text>
        <text x={44} y={100} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>3</text>
        <text x={106} y={100} textAnchor="middle" fill={C.amber} fontSize={13} fontWeight={700} fontFamily={F_MONO}>1  2</text>

        {/* Right: Range calc */}
        <Box x={170} y={10} w={174} h={108} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={257} y={32} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Key: 2|8 means 28</text>
        <text x={257} y={56} textAnchor="middle" fill={C.amber} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>Max = 32 (3|2)</text>
        <text x={257} y={78} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>Min = 13 (1|3)</text>
        <text x={257} y={103} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>Range = 32−13 = 19 ✓</text>

        {/* Bottom IQR */}
        <Box x={14} y={128} w={330} h={104} stroke={C.amber} fill={C.panel} />
        <text x={179} y={150} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Interquartile Range (IQR):
        </text>
        <text x={179} y={175} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          IQR = Q₃ − Q₁  ⇒  Q₃ = Q₁ + IQR
        </text>
        <text x={179} y={200} textAnchor="middle" fill={C.emerald} fontSize={12} fontFamily={F_MONO}>
          Example: Q₁=29, IQR=8.5 → Q₃ = 37.5 ✓
        </text>
        <text x={179} y={221} textAnchor="middle" fill={C.red} fontSize={11} fontWeight={700} fontFamily={F_SANS}>
          Trap: Never subtract leaves ignoring the stems!
        </text>
      </g>
    ),
  },

  // =========================================================================
  // PREREQUISITE TOOL UNLOCK NODES (18 NODES: N1–S2)
  // =========================================================================

  N1: {
    titleEn: 'Tool N1 · Squaring Negatives & Signed Ops',
    subtitleEn: '(−a)² is ALWAYS positive (+) — Parentheses matter!',
    height: 226,
    render: () => (
      <g>
        <Box x={14} y={12} w={160} h={94} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={34} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>WITH PARENTHESES</text>
        <text x={94} y={64} textAnchor="middle" fill={C.text} fontSize={16.5} fontWeight={700} fontFamily={F_MONO}>(−4)² = +16</text>
        <text x={94} y={90} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontFamily={F_MONO}>(−4) × (−4) = +16 ✓</text>

        <Box x={184} y={12} w={160} h={94} stroke={C.red} fill={C.redFill} />
        <text x={264} y={34} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>TRAP (NO BRACKETS)</text>
        <text x={264} y={64} textAnchor="middle" fill="#FCA5A5" fontSize={16.5} fontWeight={700} fontFamily={F_MONO}>−4² = −16</text>
        <text x={264} y={90} textAnchor="middle" fill={C.amber} fontSize={11.5} fontFamily={F_SANS}>Square hits 4 only!</text>

        <Box x={14} y={120} w={330} h={94} stroke={C.cyan} fill={C.panel} />
        <text x={179} y={144} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Sign Rules for Exam Tables (Q15 &amp; Q17):
        </text>
        <text x={179} y={170} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          (−) × (−) = (+)  |  a − (−b) = a + b
        </text>
        <text x={179} y={196} textAnchor="middle" fill={C.emerald} fontSize={12} fontFamily={F_SANS}>
          Always wrap negative numbers in ( ) on calculator!
        </text>
      </g>
    ),
  },

  N2: {
    titleEn: 'Tool N2 · Powers & Exponent Laws',
    subtitleEn: 'Multiply → Add · Divide → Subtract · Power of Power → Multiply',
    height: 228,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={134} stroke={C.cyan} fill={C.panel} />
        <text x={24} y={34} fill={C.emerald} fontSize={11.8} fontWeight={700} fontFamily={F_MONO}>1. xᵃ · xᵇ = xᵃ⁺ᵇ  (Same base × → Add)</text>
        <text x={24} y={64} fill={C.emerald} fontSize={11.8} fontWeight={700} fontFamily={F_MONO}>2. xᵃ / xᵇ = xᵃ⁻ᵇ  (Same base ÷ → Sub)</text>
        <text x={24} y={94} fill={C.cyan} fontSize={11.8} fontWeight={700} fontFamily={F_MONO}>3. (xᵃ)ᵇ = xᵃ·ᵇ    (Power of power → ×)</text>
        <text x={24} y={124} fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_MONO}>4. x⁰ = 1   &amp;   x⁻ⁿ = 1 / xⁿ</text>

        <Box x={14} y={154} w={330} h={62} stroke={C.red} fill={C.redFill} />
        <text x={179} y={178} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Trap Alert: Never confuse (x⁴)⁷ with x⁴ · x⁷!
        </text>
        <text x={179} y={202} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          (x⁴)⁷ = x²⁸ ✓   (NOT x¹¹ ✗)
        </text>
      </g>
    ),
  },

  N3: {
    titleEn: 'Tool N3 · Cross-Multiplication & Proportions',
    subtitleEn: 'a / b = c / d  ⇒  a · d = b · c',
    height: 222,
    render: () => (
      <g>
        <Box x={14} y={12} w={172} h={108} stroke={C.cyan} fill={C.panel} />
        <text x={58} y={48} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={700} fontFamily={F_MONO}>6</text>
        <line x1={38} y1={58} x2={78} y2={58} stroke={C.text} strokeWidth={2} />
        <text x={58} y={84} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={700} fontFamily={F_MONO}>4</text>

        <text x={100} y={66} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={700} fontFamily={F_MONO}>=</text>

        <text x={142} y={48} textAnchor="middle" fill={C.cyan} fontSize={18} fontWeight={700} fontFamily={F_MONO}>7.5</text>
        <line x1={120} y1={58} x2={164} y2={58} stroke={C.text} strokeWidth={2} />
        <text x={142} y={84} textAnchor="middle" fill={C.emerald} fontSize={18} fontWeight={700} fontFamily={F_MONO}>x</text>

        {/* Cross lines */}
        <line x1={68} y1={46} x2={132} y2={78} stroke={C.cyan} strokeWidth={1.8} strokeDasharray="3 3" />
        <line x1={68} y1={78} x2={132} y2={46} stroke={C.amber} strokeWidth={1.8} strokeDasharray="3 3" />

        <Box x={196} y={12} w={148} h={108} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={270} y={36} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>SOLVE FOR x</text>
        <text x={270} y={64} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>6 · x = 4 · 7.5</text>
        <text x={270} y={88} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>x = 30 / 6</text>
        <text x={270} y={110} textAnchor="middle" fill={C.emerald} fontSize={14.5} fontWeight={700} fontFamily={F_MONO}>x = 5 ✓</text>

        <Box x={14} y={134} w={330} h={74} stroke={C.red} fill={C.redFill} />
        <text x={179} y={158} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Trap: Diagonal partner of x goes in DENOMINATOR!
        </text>
        <text x={179} y={184} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          x = (4 × 7.5) / 6  (Never add + or −!)
        </text>
      </g>
    ),
  },

  N4: {
    titleEn: 'Tool N4 · Square Roots & Surds',
    subtitleEn: 'Keep exact √a or round cleanly — never drop the √!',
    height: 222,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={76} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={36} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Simplify Surds: Pull out biggest perfect square
        </text>
        <text x={179} y={66} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          √8 = √(4 × 2) = 2√2 ≈ 2.83 ✓
        </text>

        <Box x={14} y={102} w={160} h={104} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={124} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>MULTIPLY / DIVIDE</text>
        <text x={94} y={152} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>√(a·b) = √a·√b</text>
        <text x={94} y={180} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>√(40/5) = √8 ✓</text>

        <Box x={184} y={102} w={160} h={104} stroke={C.red} fill={C.redFill} />
        <text x={264} y={124} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>FORBIDDEN SPLIT!</text>
        <text x={264} y={152} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>√(9+16) ≠ 3+4</text>
        <text x={264} y={180} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>= √25 = 5 ✓</text>
      </g>
    ),
  },

  N5: {
    titleEn: 'Tool N5 · Prime Base Rewriting',
    subtitleEn: 'Convert 4, 8, 9, 16, 25, 27, 81, 125 into prime bases',
    height: 244,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={124} stroke={C.cyan} fill={C.panel} />
        <text x={179} y={32} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Prep 3 Exam Power Cheat-Sheet:
        </text>
        <text x={179} y={58} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>Base 2: 4=2², 8=2³, 16=2⁴, 64=2⁶</text>
        <text x={179} y={84} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>Base 3: 9=3², 27=3³, 81=3⁴</text>
        <text x={179} y={110} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>Base 5: 25=5², 125=5³ | 1/49=7⁻²</text>

        <Box x={14} y={146} w={330} h={86} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={168} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Example: 16^(x−2) → Distribute exponent!
        </text>
        <text x={179} y={193} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          (2⁴)^(x − 2) = 2^(4x − 8) ✓
        </text>
        <text x={179} y={217} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          (NOT 2^(4x − 2) ✗)
        </text>
      </g>
    ),
  },

  E1: {
    titleEn: 'Tool E1 · Linear Equations & Sign Flip',
    subtitleEn: 'Crossing "=" flips the sign: + becomes −, × becomes ÷',
    height: 222,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={56} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={33} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>MOVE CONSTANT ACROSS &quot;=&quot;</text>
        <text x={179} y={55} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          2x − 1 = 3  →  2x = 3 + 1 = 4
        </text>

        <Box x={14} y={80} w={160} h={64} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={102} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>FINAL STEP (÷)</text>
        <text x={94} y={128} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>x = 4 / 2 = 2 ✓</text>

        <Box x={184} y={80} w={160} h={64} stroke={C.red} fill={C.redFill} />
        <text x={264} y={102} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>TRAP!</text>
        <text x={264} y={128} textAnchor="middle" fill="#FCA5A5" fontSize={13} fontWeight={700} fontFamily={F_MONO}>2x = 3 − 1 ✗</text>

        <Box x={14} y={156} w={330} h={54} stroke={C.amber} fill={C.panel} />
        <text x={179} y={178} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Always Check by Plugging Back In:</text>
        <text x={179} y={198} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>2(2) − 1 = 4 − 1 = 3 ✓</text>
      </g>
    ),
  },

  F1: {
    titleEn: 'Tool F1 · Greatest Common Factor (GCF)',
    subtitleEn: 'ALWAYS check for GCF before any other factoring!',
    height: 224,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={60} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={33} textAnchor="middle" fill={C.cyan} fontSize={11} fontWeight={700} fontFamily={F_SANS}>PULL OUT SHARED NUMBER &amp; LOWEST POWER OF x</text>
        <text x={179} y={58} textAnchor="middle" fill={C.text} fontSize={15} fontWeight={700} fontFamily={F_MONO}>
          2x² − 6x  =  2x(x − 3) ✓
        </text>

        <Box x={14} y={84} w={330} h={64} stroke={C.amber} fill={C.amberFill} />
        <text x={179} y={106} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Don&apos;t Lose the &quot;1&quot; When a Whole Term Pulls Out!
        </text>
        <text x={179} y={132} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          x² + x = x(x + 1) ✓  (NOT x(x) ✗)
        </text>

        <Box x={14} y={158} w={330} h={54} stroke={C.emerald} fill={C.panel} />
        <text x={179} y={180} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Domain alert: Factor x gives excluded root x = 0!
        </text>
        <text x={179} y={199} textAnchor="middle" fill={C.muted} fontSize={12} fontFamily={F_MONO}>x(x − 3) = 0  →  x = 0 or x = 3</text>
      </g>
    ),
  },

  F2: {
    titleEn: 'Tool F2 · Difference of Two Squares',
    subtitleEn: 'x² − a² = (x − a)(x + a) · Notice x² + a² CANNOT factor!',
    height: 222,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={64} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={35} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_SANS}>MINUS BETWEEN TWO SQUARES</text>
        <text x={179} y={60} textAnchor="middle" fill={C.text} fontSize={16} fontWeight={700} fontFamily={F_MONO}>
          x² − 9 = (x − 3)(x + 3) ✓
        </text>

        <Box x={14} y={88} w={160} h={118} stroke={C.red} fill={C.redFill} />
        <text x={94} y={110} textAnchor="middle" fill={C.red} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>FORBIDDEN TRAP!</text>
        <text x={94} y={138} textAnchor="middle" fill="#FCA5A5" fontSize={15} fontWeight={700} fontFamily={F_MONO}>x² + 4</text>
        <text x={94} y={162} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_SANS}>SUM of squares</text>
        <text x={94} y={182} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>NO real roots!</text>

        <Box x={184} y={88} w={160} h={118} stroke={C.cyan} fill={C.panel} />
        <text x={264} y={110} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>REVERSED ORDER</text>
        <text x={264} y={138} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>1 − x²</text>
        <text x={264} y={162} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>= −(x² − 1)</text>
        <text x={264} y={184} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>= −(x−1)(x+1) ✓</text>
      </g>
    ),
  },

  F3: {
    titleEn: 'Tool F3 · Trinomial Factoring x² + bx + c',
    subtitleEn: 'Find 2 numbers: Product = c, Sum = b (Check signs!)',
    height: 236,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={52} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={30} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>EXAMPLE TRINOMIAL</text>
        <text x={179} y={52} textAnchor="middle" fill={C.text} fontSize={17} fontWeight={700} fontFamily={F_MONO}>
          x²  −  x  −  6
        </text>

        <Box x={14} y={72} w={160} h={72} stroke={C.amber} fill={C.amberFill} />
        <text x={94} y={94} textAnchor="middle" fill={C.amber} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>PRODUCT = c = −6</text>
        <text x={94} y={116} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>(−3) × (+2) = −6</text>
        <text x={94} y={134} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>Opposite signs!</text>

        <Box x={184} y={72} w={160} h={72} stroke={C.cyan} fill={C.panel} />
        <text x={264} y={94} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>SUM = b = −1</text>
        <text x={264} y={116} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>(−3) + (+2) = −1</text>
        <text x={264} y={134} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>Bigger gets sign of b!</text>

        <Box x={14} y={156} w={330} h={68} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={180} textAnchor="middle" fill={C.emerald} fontSize={15} fontWeight={700} fontFamily={F_MONO}>
          x² − x − 6  =  (x − 3)(x + 2) ✓
        </text>
        <text x={179} y={206} textAnchor="middle" fill={C.text} fontSize={12.5} fontFamily={F_SANS}>
          Quick FOIL check: −3x + 2x = −x ✓
        </text>
      </g>
    ),
  },

  R1: {
    titleEn: 'Tool R1 · Cancel Factors ONLY (Never Terms!)',
    subtitleEn: 'Only multiplied factors in ( ) can cancel across fraction bar',
    height: 240,
    render: () => (
      <g>
        <Box x={14} y={12} w={160} h={118} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={34} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>LEGAL (FACTORS ×)</text>
        <text x={94} y={64} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>x(x − 2)</text>
        <line x1={38} y1={72} x2={150} y2={72} stroke={C.text} strokeWidth={1.8} />
        <text x={94} y={92} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>(x − 2)(x + 1)</text>
        <text x={94} y={118} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>= x / (x + 1) ✓</text>

        <Box x={184} y={12} w={160} h={118} stroke={C.red} fill={C.redFill} />
        <text x={264} y={34} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>ILLEGAL (TERMS +)</text>
        <text x={264} y={64} textAnchor="middle" fill="#FCA5A5" fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>x + 4</text>
        <line x1={214} y1={72} x2={314} y2={72} stroke={C.text} strokeWidth={1.8} />
        <text x={264} y={92} textAnchor="middle" fill="#FCA5A5" fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>x + 2</text>
        <text x={264} y={118} textAnchor="middle" fill={C.red} fontSize={13} fontWeight={700} fontFamily={F_MONO}>≠ 4/2 = 2 ✗</text>

        <Box x={14} y={142} w={330} h={86} stroke={C.amber} fill={C.panel} />
        <text x={179} y={165} textAnchor="middle" fill={C.amber} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Golden Rule: Factor FIRST, Cancel SECOND!
        </text>
        <text x={179} y={191} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          (a − x) / (x − a) = −1
        </text>
        <text x={179} y={214} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>
          (Opposite-order subtraction leaves −1!)
        </text>
      </g>
    ),
  },

  D1: {
    titleEn: 'Tool D1 · Pre-Cancel Domain Rule',
    subtitleEn: 'Write Domain BEFORE canceling — removed holes stay excluded!',
    height: 226,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={58} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={35} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          f(x) = (x−2)(x+3) / [ (x−2)(x+1) ]
        </text>
        <text x={179} y={58} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          STOP! Lock Domain BEFORE canceling (x − 2)!
        </text>

        <Box x={14} y={82} w={160} h={64} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={104} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>CORRECT DOMAIN</text>
        <text x={94} y={130} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>ℝ \ {'{−1, 2}'} ✓</text>

        <Box x={184} y={82} w={160} h={64} stroke={C.red} fill={C.redFill} />
        <text x={264} y={104} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>POST-CANCEL TRAP</text>
        <text x={264} y={130} textAnchor="middle" fill="#FCA5A5" fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>ℝ \ {'{−1}'} ✗</text>

        <Box x={14} y={158} w={330} h={56} stroke={C.amber} fill={C.panel} />
        <text x={179} y={180} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          At x = 2, the original fraction is 0/0 (Undefined)!
        </text>
        <text x={179} y={201} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>
          Common Domain = ℝ \ ( Z(D_f) ∪ Z(D_g) )
        </text>
      </g>
    ),
  },

  D2: {
    titleEn: 'Tool D2 · Division Domain (3 Red Zones!)',
    subtitleEn: 'A/B ÷ C/D excludes B=0, D=0, AND C=0 (Divisor Numerator!)',
    height: 234,
    render: () => (
      <g>
        <text x={78} y={38} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={700} fontFamily={F_MONO}>N₁</text>
        <line x1={44} y1={48} x2={112} y2={48} stroke={C.text} strokeWidth={2} />
        <Box x={44} y={54} w={68} h={32} stroke={C.red} fill={C.redFill} rx={6} />
        <text x={78} y={76} textAnchor="middle" fill="#FCA5A5" fontSize={16} fontWeight={700} fontFamily={F_MONO}>D₁</text>

        <text x={144} y={56} textAnchor="middle" fill={C.amber} fontSize={24} fontWeight={700} fontFamily={F_MONO}>÷</text>

        <Box x={176} y={14} w={68} h={32} stroke={C.red} fill={C.redFill} rx={6} />
        <text x={210} y={36} textAnchor="middle" fill="#FCA5A5" fontSize={16} fontWeight={700} fontFamily={F_MONO}>N₂</text>
        <line x1={176} y1={50} x2={244} y2={50} stroke={C.text} strokeWidth={2} />
        <Box x={176} y={56} w={68} h={32} stroke={C.red} fill={C.redFill} rx={6} />
        <text x={210} y={78} textAnchor="middle" fill="#FCA5A5" fontSize={16} fontWeight={700} fontFamily={F_MONO}>D₂</text>

        {/* Arrow showing N2 flips to denominator */}
        <CurveArrow d="M 248 28 C 280 30, 282 70, 250 74" color="amber" />
        <text x={306} y={46} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Flips to</text>
        <text x={306} y={62} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>bottom!</text>

        <Box x={14} y={102} w={330} h={58} stroke={C.red} fill={C.redFill} />
        <text x={179} y={124} textAnchor="middle" fill={C.red} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          EXCLUDE ALL 3 RED BOXES:
        </text>
        <text x={179} y={148} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          ℝ \ ( Z(D₁) ∪ Z(D₂) ∪ Z(N₂) ) ✓
        </text>

        <Box x={14} y={170} w={330} h={52} stroke={C.emerald} fill={C.panel} />
        <text x={179} y={192} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Trap: Forgetting N₂ loses 0.5 mark every time!
        </text>
        <text x={179} y={211} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>
          Same rule applies to Multiplicative Inverse (Reciprocal).
        </text>
      </g>
    ),
  },

  G1: {
    titleEn: 'Tool G1 · Parallel Z-Angles & Vertical X-Angles',
    subtitleEn: 'Two instant angle pairs to trigger AA Similarity',
    height: 226,
    render: () => (
      <g>
        {/* Left: Z-shape Alternate Interior */}
        <Box x={14} y={10} w={160} h={138} stroke={C.cyan} fill={C.panel} />
        <text x={94} y={28} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Z-Shape (Alternate)</text>
        <line x1={32} y1={52} x2={148} y2={52} stroke={C.cyan} strokeWidth={2.5} />
        <line x1={32} y1={122} x2={148} y2={122} stroke={C.cyan} strokeWidth={2.5} />
        <line x1={132} y1={52} x2={52} y2={122} stroke={C.amber} strokeWidth={2.2} />
        <circle cx={112} cy={62} r={8} fill={C.amberFill} stroke={C.amber} strokeWidth={1.8} />
        <circle cx={72} cy={112} r={8} fill={C.amberFill} stroke={C.amber} strokeWidth={1.8} />
        <text x={94} y={142} textAnchor="middle" fill={C.text} fontSize={11.5} fontFamily={F_SANS}>Equal when lines ∥</text>

        {/* Right: X-shape Vertically Opposite */}
        <Box x={184} y={10} w={160} h={138} stroke={C.emerald} fill={C.panel} />
        <text x={264} y={28} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>X-Shape (Vertical)</text>
        <line x1={212} y1={48} x2={316} y2={126} stroke={C.text} strokeWidth={2.2} />
        <line x1={316} y1={48} x2={212} y2={126} stroke={C.text} strokeWidth={2.2} />
        <circle cx={246} cy={87} r={8} fill={C.emeraldFill} stroke={C.emerald} strokeWidth={1.8} />
        <circle cx={282} cy={87} r={8} fill={C.emeraldFill} stroke={C.emerald} strokeWidth={1.8} />
        <text x={264} y={142} textAnchor="middle" fill={C.text} fontSize={11.5} fontFamily={F_SANS}>Always equal at X!</text>

        <Box x={14} y={158} w={330} h={56} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={181} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          2 Equal Angle Pairs  ⇒  Similar by AA ✓
        </text>
        <text x={179} y={202} textAnchor="middle" fill={C.text} fontSize={11} fontFamily={F_SANS}>
          Write exact 3-letter names (e.g. ∠BAE = ∠DCE)
        </text>
      </g>
    ),
  },

  G2: {
    titleEn: 'Tool G2 · Vertex Order & Side Ratios',
    subtitleEn: 'Match equal angles slot-by-slot: 1st↔1st, 2nd↔2nd, 3rd↔3rd',
    height: 244,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={76} stroke={C.cyan} fill={C.panel} />
        <text x={179} y={32} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          SLOT-BY-SLOT MATCHING (NEVER SCRAMBLE!)
        </text>
        <text x={179} y={64} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={700} fontFamily={F_MONO}>
          △ A B E   ∼   △ C D E
        </text>
        <text x={96} y={79} textAnchor="middle" fill={C.amber} fontSize={11} fontFamily={F_MONO}>1  2  3</text>
        <text x={256} y={79} textAnchor="middle" fill={C.amber} fontSize={11} fontFamily={F_MONO}>1  2  3</text>

        <Box x={14} y={98} w={330} h={58} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={120} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Read Ratios Directly From Slot Numbers:
        </text>
        <text x={179} y={144} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          AB / CD = BE / DE = AE / CE ✓
        </text>

        <Box x={14} y={166} w={330} h={66} stroke={C.red} fill={C.redFill} />
        <text x={179} y={191} textAnchor="middle" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Trap: Writing △ABE ∼ △DCE flips A ↔ D
        </text>
        <text x={179} y={214} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          and breaks every side ratio!
        </text>
      </g>
    ),
  },

  G3: {
    titleEn: 'Tool G3 · Pythagoras & Special Angles',
    subtitleEn: 'Hypotenuse² = Leg₁² + Leg₂² · Know 30°, 45°, 60° cold!',
    height: 230,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={64} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={32} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Pythagorean Theorem (Right Triangle):</text>
        <text x={179} y={56} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          Hyp = √(a²+b²)  |  Leg = √(Hyp²−a²)
        </text>

        {/* Special Angles Table */}
        <Box x={14} y={84} w={330} h={134} stroke={C.border} fill={C.panel} />
        <line x1={14} y1={112} x2={344} y2={112} stroke={C.border} strokeWidth={1.2} />
        <text x={54} y={103} textAnchor="middle" fill={C.amber} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>Angle</text>
        <text x={140} y={103} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>sin θ</text>
        <text x={224} y={103} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>cos θ</text>
        <text x={304} y={103} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>tan θ</text>

        <text x={54} y={138} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>30°</text>
        <text x={140} y={138} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>1/2</text>
        <text x={224} y={138} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>√3/2</text>
        <text x={304} y={138} textAnchor="middle" fill={C.emerald} fontSize={13} fontFamily={F_MONO}>1/√3</text>

        <text x={54} y={170} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>45°</text>
        <text x={140} y={170} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>1/√2</text>
        <text x={224} y={170} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>1/√2</text>
        <text x={304} y={170} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>1</text>

        <text x={54} y={202} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>60°</text>
        <text x={140} y={202} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>√3/2</text>
        <text x={224} y={202} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>1/2</text>
        <text x={304} y={202} textAnchor="middle" fill={C.emerald} fontSize={13} fontFamily={F_MONO}>√3</text>
      </g>
    ),
  },

  G4: {
    titleEn: 'Tool G4 · Slope & Line Forms',
    subtitleEn: 'Two-Point Slope · Standard Form · Parallel & Perpendicular',
    height: 248,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={62} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={31} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Slope From 2 Points (Keep same order!):</text>
        <text x={179} y={55} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          m = (y₂ − y₁) / (x₂ − x₁)
        </text>

        <Box x={14} y={82} w={330} h={78} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={103} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Line Equation &amp; Standard Form Slope:</text>
        <text x={179} y={125} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          y = mx + c
        </text>
        <text x={179} y={147} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          ax + by + c = 0  →  m = −a / b
        </text>

        <Box x={14} y={170} w={330} h={66} stroke={C.amber} fill={C.panel} />
        <text x={179} y={193} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Perpendicular Flip-and-Negate:</text>
        <text x={179} y={219} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          m₁ = 2 ⇒ m⊥ = −1/2  (m₁·m₂ = −1 ✓)
        </text>
      </g>
    ),
  },

  S1: {
    titleEn: 'Tool S1 · Arithmetic Mean x̄',
    subtitleEn: 'Sum ALL values ÷ Count n (Check: deviations sum to 0!)',
    height: 244,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={66} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={35} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>ARITHMETIC MEAN FORMULA</text>
        <text x={179} y={62} textAnchor="middle" fill={C.text} fontSize={15} fontWeight={700} fontFamily={F_MONO}>
          x̄ = (x₁ + x₂ + … + xₙ) / n
        </text>

        <Box x={14} y={90} w={330} h={60} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={112} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Built-in Self-Check (Saves Q15 Marks!):
        </text>
        <text x={179} y={136} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          Σ(x − x̄) = 0  (Always sums to zero!) ✓
        </text>

        <Box x={14} y={162} w={330} h={70} stroke={C.amber} fill={C.panel} />
        <text x={179} y={183} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Frequency Table Mean:</text>
        <text x={179} y={204} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>x̄ = Σ(f · x) / Σf</text>
        <text x={179} y={223} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>(Always divide by total frequency Σf!)</text>
      </g>
    ),
  },

  S2: {
    titleEn: 'Tool S2 · Range, Median & Quartiles',
    subtitleEn: 'SORT data ascending FIRST → Q₁ (lower half), Q₃ (upper half)',
    height: 226,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={52} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={32} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Step 1: Sort Ascending (Small → Big):</text>
        <text x={179} y={54} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          57, 58, 64  |  66  |  67, 71, 73
        </text>

        <Box x={14} y={76} w={104} h={64} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={66} y={98} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Q₁ (Lower)</text>
        <text x={66} y={124} textAnchor="middle" fill={C.text} fontSize={16} fontWeight={700} fontFamily={F_MONO}>58</text>

        <Box x={127} y={76} w={104} h={64} stroke={C.muted} fill={C.panel} />
        <text x={179} y={98} textAnchor="middle" fill={C.muted} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Median Q₂</text>
        <text x={179} y={124} textAnchor="middle" fill={C.text} fontSize={16} fontWeight={700} fontFamily={F_MONO}>66</text>

        <Box x={240} y={76} w={104} h={64} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={292} y={98} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Q₃ (Upper)</text>
        <text x={292} y={124} textAnchor="middle" fill={C.text} fontSize={16} fontWeight={700} fontFamily={F_MONO}>71</text>

        <Box x={14} y={152} w={330} h={62} stroke={C.emerald} fill={C.panel} />
        <text x={179} y={176} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          IQR = Q₃ − Q₁ = 71 − 58 = 13 ✓
        </text>
        <text x={179} y={200} textAnchor="middle" fill={C.amber} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          Range = Max − Min = 73 − 57 = 16 ✓
        </text>
      </g>
    ),
  },
};
