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
 * Shared SVG Whiteboard Primitives — clean 358px mobile coordinate system.
 * Strict MOE Textbook Math Typesetting:
 * - Zero ASCII carets (^), zero asterisks (*), zero flat inline fractions (/)!
 * - True raised SVG superscripts (<Sup>), stacked horizontal fractions (<Frac>),
 *   and real SVG radicals (<RadicalFrac> / <RadicalExpr>).
 */
const Sup: React.FC<{ children: React.ReactNode; size?: number; dy?: number; fill?: string }> = ({
  children,
  size = 9.5,
  dy = -5.5,
  fill,
}) => (
  <>
    <tspan dy={dy} fontSize={size} fill={fill}>
      {children}
    </tspan>
    <tspan dy={-dy}>&#8203;</tspan>
  </>
);

/**
 * True stacked horizontal fraction centered at (cx, cy), where cy is the exact horizontal fraction bar y.
 */
const Frac: React.FC<{
  cx: number;
  cy: number;
  w: number;
  num: React.ReactNode;
  den: React.ReactNode;
  fontSize?: number;
  color?: string;
  barColor?: string;
}> = ({ cx, cy, w, num, den, fontSize = 11.5, color = C.text, barColor = color }) => {
  const gap = Math.max(4, Math.round(fontSize * 0.36));
  const denOffset = Math.round(fontSize * 0.92) + 2;
  return (
    <g>
      <text
        x={cx}
        y={cy - gap}
        textAnchor="middle"
        fill={color}
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={F_MONO}
      >
        {num}
      </text>
      <line x1={cx - w / 2} y1={cy} x2={cx + w / 2} y2={cy} stroke={barColor} strokeWidth={1.5} />
      <text
        x={cx}
        y={cy + denOffset}
        textAnchor="middle"
        fill={color}
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={F_MONO}
      >
        {den}
      </text>
    </g>
  );
};

/**
 * True SVG radical sign enclosing a stacked horizontal fraction.
 * Positioned by left-edge x and vertical center cy (fraction bar y).
 */
const RadicalFrac: React.FC<{
  x: number;
  cy: number;
  w: number;
  num: React.ReactNode;
  den: React.ReactNode;
  fontSize?: number;
  color?: string;
}> = ({ x, cy, w, num, den, fontSize = 11, color = C.text }) => {
  const topY = cy - fontSize - 5;
  const botY = cy + fontSize + 5;
  const barX = x + 13;
  return (
    <g>
      <path
        d={`M ${x} ${cy + 1} L ${x + 3.5} ${cy + 1} L ${x + 7.5} ${botY - 1} L ${barX} ${topY} L ${barX + w + 4} ${topY}`}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Frac cx={barX + w / 2 + 2} cy={cy} w={w} num={num} den={den} fontSize={fontSize} color={color} />
    </g>
  );
};

/**
 * True SVG radical sign enclosing a single horizontal expression (with crisp vinculum overbar).
 */
const RadicalExpr: React.FC<{
  x: number;
  y: number;
  w: number;
  expr: React.ReactNode;
  fontSize?: number;
  color?: string;
}> = ({ x, y, w, expr, fontSize = 12, color = C.text }) => {
  const topY = y - fontSize - 2;
  const botY = y + 2;
  const startX = x + 11;
  return (
    <g>
      <path
        d={`M ${x} ${y - 4} L ${x + 3} ${y - 4} L ${x + 6.5} ${botY} L ${startX} ${topY} L ${startX + w + 4} ${topY}`}
        fill="none"
        stroke={color}
        strokeWidth={1.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={startX + w / 2 + 2}
        y={y}
        textAnchor="middle"
        fill={color}
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={F_MONO}
      >
        {expr}
      </text>
    </g>
  );
};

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
        <Box x={14} y={10} w={174} h={34} stroke={C.cyan} fill={C.cyanFill} />
        <text x={101} y={32} textAnchor="middle" fill={C.cyan} fontSize={13} fontWeight={700} fontFamily={F_SANS}>
          Domain = ℝ \ {'{6}'}
        </text>
        <Badge x={200} y={15} w={144} h={24} text="Trap: Never use top!" color={C.amber} fill={C.amberFill} fontSize={11} />

        <text x={20} y={104} fill={C.text} fontSize={16.5} fontWeight={700} fontFamily={F_MONO}>
          f(x) =
        </text>

        <text x={148} y={84} textAnchor="middle" fill={C.muted} fontSize={15.5} fontWeight={600} fontFamily={F_MONO}>
          x + 6
        </text>
        <Arrow x1={232} y1={78} x2={184} y2={78} color="cyan" dashed />
        <text x={238} y={82} fill={C.muted} fontSize={12} fontWeight={600} fontFamily={F_SANS}>
          Numerator
        </text>

        <line x1={84} y1={96} x2={212} y2={96} stroke={C.text} strokeWidth={2.2} />

        <Box x={84} y={104} w={130} h={34} stroke={C.red} fill={C.redFill} rx={7} />
        <text x={149} y={126} textAnchor="middle" fill="#FCA5A5" fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          x<Sup>2</Sup> − ax + 36
        </text>

        <Arrow x1={238} y1={120} x2={217} y2={120} color="red" />
        <text x={243} y={117} fill={C.red} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Denominator
        </text>
        <text x={243} y={133} fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          = 0 → Undefined!
        </text>

        <CurveArrow d="M 70 44 C 44 72, 48 118, 80 121" color="cyan" />
        <Badge x={8} y={145} w={134} h={22} text="Substitute x = 6" color={C.cyan} fill={C.cyanFill} fontSize={11.5} />

        <Arrow x1={149} y1={138} x2={149} y2={176} color="emerald" />
        <Box x={14} y={180} w={330} h={82} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={201} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Set Denominator = 0 at x = 6:
        </text>
        <text x={179} y={226} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          (6)<Sup>2</Sup> − a(6) + 36 = 0
        </text>
        <text x={179} y={249} textAnchor="middle" fill={C.emerald} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          72 = 6a  →  a = 12 ✓
        </text>
      </g>
    ),
  },

  M15: {
    titleEn: 'Q15 · Standard Deviation σ (3 Marks)',
    subtitleEn: 'Mean x̄ → Deviations → Square ALL (+) → Take Square Root σ',
    height: 318,
    render: () => (
      <g>
        {/* Step 1: Mean Header with true stacked fraction */}
        <Box x={12} y={8} w={334} h={46} stroke={C.cyan} fill={C.cyanFill} />
        <text x={26} y={35} fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          1. Mean:
        </text>
        <text x={106} y={35} textAnchor="end" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          x̄ =
        </text>
        <Frac cx={194} cy={31} w={144} num="11 + 9 + 7 + 5 + 3" den="5" fontSize={11} color={C.text} />
        <text x={278} y={35} fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          = 7
        </text>

        {/* 3-Column Table */}
        <Box x={12} y={64} w={218} h={118} stroke={C.border} fill={C.panel} />
        <line x1={12} y1={90} x2={230} y2={90} stroke={C.border} strokeWidth={1.4} />
        <line x1={62} y1={64} x2={62} y2={182} stroke={C.border} strokeWidth={1.2} />
        <line x1={142} y1={64} x2={142} y2={182} stroke={C.border} strokeWidth={1.2} />

        <text x={37} y={82} textAnchor="middle" fill={C.cyan} fontSize={13} fontWeight={700} fontFamily={F_MONO}>x</text>
        <text x={102} y={82} textAnchor="middle" fill={C.cyan} fontSize={13} fontWeight={700} fontFamily={F_MONO}>x − x̄</text>
        <text x={186} y={82} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          (x − x̄)<Sup size={9} dy={-4.5}>2</Sup>
        </text>

        <text x={37} y={110} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>11</text>
        <text x={102} y={110} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>+4</text>
        <text x={186} y={110} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>16</text>

        <text x={37} y={132} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>7</text>
        <text x={102} y={132} textAnchor="middle" fill={C.muted} fontSize={13} fontFamily={F_MONO}>0</text>
        <text x={186} y={132} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>0</text>

        <rect x={14} y={139} width={214} height={22} rx={4} fill={C.amberFill} stroke={C.amber} strokeWidth={1.1} />
        <text x={37} y={154} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>3</text>
        <text x={102} y={154} textAnchor="middle" fill={C.amber} fontSize={13} fontWeight={700} fontFamily={F_MONO}>−4</text>
        <text x={186} y={154} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>+16 ✓</text>

        <text x={102} y={176} textAnchor="middle" fill={C.muted} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Total Σ =</text>
        <text x={186} y={176} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>40</text>

        {/* Right Amber Trap Callout */}
        <Box x={242} y={66} w={104} h={114} stroke={C.amber} fill={C.amberFill} />
        <text x={294} y={88} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          SIGN TRAP!
        </text>
        <text x={294} y={112} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          (−4)<Sup size={9} dy={-4.5}>2</Sup> = +16
        </text>
        <text x={294} y={134} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          NOT −16 ✗
        </text>
        <text x={294} y={157} textAnchor="middle" fill={C.text} fontSize={11} fontFamily={F_SANS}>
          Every square
        </text>
        <text x={294} y={172} textAnchor="middle" fill={C.text} fontSize={11} fontFamily={F_SANS}>
          is positive (+)
        </text>
        <Arrow x1={242} y1={150} x2={228} y2={150} color="amber" />

        {/* Step 3: Final Formula Box — 2 cleanly centered MOE rows with true radicals & stacked fractions */}
        <Arrow x1={186} y1={184} x2={186} y2={198} color="emerald" />
        <Box x={12} y={202} w={334} h={108} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={220} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Final Formula (Don&apos;t forget the square root!):
        </text>

        {/* Row 1 (centered comfortably inside box): σ = √[ Σ(x − x̄)² / n ] */}
        <text x={122} y={248} textAnchor="end" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          σ =
        </text>
        <RadicalFrac
          x={128}
          cy={244}
          w={92}
          num={
            <>
              Σ(x − x̄)<Sup size={8.5} dy={-4}>2</Sup>
            </>
          }
          den="n"
          fontSize={11}
          color={C.text}
        />

        {/* Row 2 (centered comfortably inside box): = √(40 / 5) = √8 ≈ 2.83 ✓ */}
        <text x={82} y={291} textAnchor="end" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          =
        </text>
        <RadicalFrac x={88} cy={286} w={30} num="40" den="5" fontSize={11} color={C.emerald} />
        <text x={144} y={291} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          =
        </text>
        <RadicalExpr x={156} y={291} w={14} expr="8" fontSize={13} color={C.emerald} />
        <text x={242} y={291} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          ≈ 2.83 ✓
        </text>
      </g>
    ),
  },

  M13: {
    titleEn: 'Q13 · Rational Division & Domain (3 Marks)',
    subtitleEn: 'Factor → Pre-Cancel Domain (3 places!) → Flip & Cancel',
    height: 312,
    render: () => (
      <g>
        <text x={16} y={22} fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Step 1: Factor ALL 4 parts FIRST
        </text>
        <text x={82} y={52} textAnchor="middle" fill={C.text} fontSize={12.5} fontFamily={F_MONO}>(x−2)(x+2)</text>
        <line x1={24} y1={60} x2={140} y2={60} stroke={C.text} strokeWidth={1.8} />
        <Box x={22} y={66} w={120} h={26} stroke={C.red} fill={C.redFill} rx={5} />
        <text x={82} y={83} textAnchor="middle" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_MONO}>(x+1)(x−2)</text>

        <text x={164} y={66} textAnchor="middle" fill={C.amber} fontSize={22} fontWeight={700} fontFamily={F_MONO}>÷</text>

        <Box x={186} y={30} w={156} h={26} stroke={C.red} fill={C.redFill} rx={5} />
        <text x={264} y={47} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>(x+2)(x+3) ← N₂!</text>
        <line x1={190} y1={60} x2={338} y2={60} stroke={C.text} strokeWidth={1.8} />
        <Box x={186} y={66} w={156} h={26} stroke={C.red} fill={C.redFill} rx={5} />
        <text x={264} y={83} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>(x−1)(x+3) ← D₂</text>

        <Arrow x1={82} y1={92} x2={82} y2={110} color="red" />
        <Arrow x1={264} y1={92} x2={264} y2={110} color="red" />
        <Box x={14} y={114} w={330} h={68} stroke={C.red} fill={C.redFill} />
        <text x={179} y={133} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Step 2: Pre-Cancel Domain (All 3 Red Boxes!)
        </text>
        <text x={179} y={153} textAnchor="middle" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          ℝ \ ( Z(D₁) ∪ Z(D₂) ∪ Z(N₂) )
        </text>
        <text x={179} y={173} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          Domain = ℝ \ {'{−3, −2, −1, 1, 2}'}
        </text>

        <Arrow x1={179} y1={182} x2={179} y2={198} color="cyan" />
        <Box x={14} y={202} w={330} h={102} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={220} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Step 3: Flip 2nd fraction (÷ → ×) &amp; Cancel
        </text>
        <text x={179} y={238} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          Cancel (x−2), (x+2), (x+3)
        </text>
        {/* True stacked fraction for final result */}
        <text x={156} y={268} textAnchor="end" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          → f(x) =
        </text>
        <Frac cx={194} cy={264} w={56} num="x − 1" den="x + 1" fontSize={12} color={C.emerald} />
        <text x={236} y={268} fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          ✓
        </text>
        <text x={179} y={295} textAnchor="middle" fill={C.amber} fontSize={11} fontWeight={600} fontFamily={F_SANS}>
          Trap: Never cancel before writing Domain!
        </text>
      </g>
    ),
  },

  M16: {
    titleEn: 'Q16 · Bowtie Similarity Proof (3 Marks)',
    subtitleEn: 'AB ∥ DC → Z-Angles + X-Angles → AA Similarity → Ratio',
    height: 294,
    render: () => (
      <g>
        {/* Exact Negative Homothety (-2/3) around exact intersection E = (126, 95):
            A = (42, 32), B = (42, 116) -> AB = 84 px (6 cm × 14), strictly vertical (dx = 0)
            D = (182, 81), C = (182, 137) -> DC = 56 px (4 cm × 14), strictly vertical (dx = 0, 0.00° parallel!)
            AE = hypot(84, 63) = 105 px (7.5 × 14), EC = hypot(56, 42) = 70 px (5 × 14) -> exact 3:2 ratio! */}
        <Box x={12} y={8} w={196} h={146} stroke={C.border} fill={C.panel} />
        <line x1={42} y1={32} x2={42} y2={116} stroke={C.cyan} strokeWidth={2.6} />
        <line x1={182} y1={81} x2={182} y2={137} stroke={C.cyan} strokeWidth={2.6} />
        <line x1={42} y1={32} x2={182} y2={137} stroke={C.text} strokeWidth={1.8} />
        <line x1={42} y1={116} x2={182} y2={81} stroke={C.text} strokeWidth={1.8} />

        {/* Aligned Parallel Chevrons at midpoints of AB (42, 74) & DC (182, 109) */}
        <polyline points="38,77 42,70 46,77" fill="none" stroke={C.cyan} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="178,112 182,105 186,112" fill="none" stroke={C.cyan} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        {/* Exact SVG Angle Arcs: Alternate Z-Angles ∠BAE = ∠DCE (Amber, 53.13°) */}
        <path d="M 42 50 A 18 18 0 0 0 56.4 42.8" fill="none" stroke={C.amber} strokeWidth={2.1} />
        <path d="M 182 119 A 18 18 0 0 0 167.6 126.2" fill="none" stroke={C.amber} strokeWidth={2.1} />

        {/* Exact SVG Angle Arcs: Vertically Opposite X-Angles ∠AEB = ∠CED (Emerald, 50.91°) */}
        <path d="M 111.6 84.2 A 18 18 0 0 0 108.5 99.4" fill="none" stroke={C.emerald} strokeWidth={2.1} />
        <path d="M 140.4 105.8 A 18 18 0 0 0 143.5 90.6" fill="none" stroke={C.emerald} strokeWidth={2.1} />

        {/* Exact Vertex Dots */}
        <circle cx={42} cy={32} r={2.8} fill={C.text} />
        <circle cx={42} cy={116} r={2.8} fill={C.text} />
        <circle cx={126} cy={95} r={3.2} fill={C.emerald} />
        <circle cx={182} cy={81} r={2.8} fill={C.text} />
        <circle cx={182} cy={137} r={2.8} fill={C.text} />

        {/* Clean Non-Overlapping Vertex & Length Labels */}
        <text x={32} y={28} fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_SANS}>A</text>
        <text x={32} y={132} fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_SANS}>B</text>
        <text x={126} y={76} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_SANS}>E</text>
        <text x={190} y={78} fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_SANS}>D</text>
        <text x={190} y={145} fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_SANS}>C</text>

        <text x={24} y={78} fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>6</text>
        <text x={193} y={113} fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>4</text>
        <text x={92} y={55} fill={C.muted} fontSize={11.5} fontWeight={600} fontFamily={F_MONO}>7.5</text>

        <Box x={216} y={8} w={130} h={68} stroke={C.amber} fill={C.amberFill} />
        <text x={224} y={26} fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>1. Alternate (Z):</text>
        <text x={224} y={44} fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>∠BAE = ∠DCE</text>
        <text x={224} y={62} fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>(since AB ∥ DC)</text>

        <Box x={216} y={84} w={130} h={70} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={224} y={102} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>2. Vertical (X):</text>
        <text x={224} y={120} fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>∠AEB = ∠CED</text>
        <text x={224} y={140} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>→ AA Similarity ✓</text>

        {/* Bottom Vertex Order & True Stacked Proportion Fractions */}
        <Box x={12} y={162} w={334} h={124} stroke={C.cyan} fill={C.panel} />
        <text x={22} y={183} fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Vertex Order: △ABE ∼ △CDE
        </text>
        <Badge x={236} y={168} w={102} h={20} text="NOT △DCE!" color={C.red} fill={C.redFill} fontSize={11} />

        {/* Stacked ratio row */}
        <Frac cx={66} cy={214} w={26} num="AB" den="CD" fontSize={11.5} color={C.text} />
        <text x={94} y={218} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Frac cx={122} cy={214} w={26} num="AE" den="CE" fontSize={11.5} color={C.text} />
        <text x={156} y={218} textAnchor="middle" fill={C.cyan} fontSize={13} fontWeight={700} fontFamily={F_MONO}>→</text>
        <Frac cx={190} cy={214} w={22} num="6" den="4" fontSize={11.5} color={C.text} />
        <text x={218} y={218} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Frac cx={254} cy={214} w={34} num="7.5" den="EC" fontSize={11.5} color={C.cyan} />

        {/* Stacked final calculation */}
        <text x={118} y={266} textAnchor="end" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          EC =
        </text>
        <Frac cx={166} cy={262} w={68} num="4 × 7.5" den="6" fontSize={11.5} color={C.emerald} />
        <text x={214} y={266} fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          = 5 cm ✓
        </text>
      </g>
    ),
  },

  M17: {
    titleEn: 'Q17 · Quadratic Graph & Vertex (3 Marks)',
    subtitleEn: 'Vertex (h, k) flips inner sign → Axis x = h → Min or Max',
    height: 274,
    render: () => (
      <g>
        {/* Exact Coordinate Transform for f(x) = (x+3)^2 - 1 on [-6, 0]:
            Origin O = (138, 140), sx = 18 px/unit, sy = 12 px/unit
            Points: (-6,8)=(30,44), (-5,3)=(48,104), (-4,0)=(66,140), Vertex(-3,-1)=(84,152),
                    (-2,0)=(102,140), (-1,3)=(120,104), (0,8)=(138,44)
            Exact Quadratic Bézier: M 30 44 Q 84 260 138 44 passes through ALL 7 points to 0.00px! */}
        <Box x={12} y={8} w={172} h={182} stroke={C.border} fill={C.panel} />
        <line x1={22} y1={140} x2={174} y2={140} stroke="#64748B" strokeWidth={1.3} />
        <line x1={138} y1={20} x2={138} y2={178} stroke="#64748B" strokeWidth={1.3} />
        <text x={167} y={134} fill={C.muted} fontSize={11} fontFamily={F_MONO}>x</text>
        <text x={144} y={28} fill={C.muted} fontSize={11} fontFamily={F_MONO}>y</text>

        <line x1={84} y1={24} x2={84} y2={170} stroke={C.cyan} strokeWidth={1.8} strokeDasharray="4 3" />
        <text x={84} y={20} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>
          Axis: x = −3
        </text>

        <path d="M 30 44 Q 84 260 138 44" fill="none" stroke={C.emerald} strokeWidth={2.5} strokeLinecap="round" />
        {/* Exact x-intercepts (-4, 0) & (-2, 0) and y-intercept (0, 8) */}
        <circle cx={66} cy={140} r={3} fill={C.cyan} />
        <circle cx={102} cy={140} r={3} fill={C.cyan} />
        <circle cx={138} cy={44} r={3} fill={C.cyan} />
        {/* Exact Vertex (-3, -1) at (84, 152) */}
        <circle cx={84} cy={152} r={5.2} fill={C.emerald} stroke="#0B1220" strokeWidth={2} />
        <text x={84} y={176} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>
          Vertex (−3, −1)
        </text>

        <Box x={192} y={8} w={154} h={52} stroke={C.cyan} fill={C.cyanFill} />
        <text x={269} y={27} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Vertex Form
        </text>
        <text x={269} y={48} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          f(x) = (x+3)<Sup size={9} dy={-4.5}>2</Sup> − 1
        </text>

        <Box x={192} y={66} w={154} h={54} stroke={C.red} fill={C.redFill} />
        <text x={269} y={85} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          FLIP INSIDE SIGN!
        </text>
        <text x={269} y={106} textAnchor="middle" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          (x + 3) → h = −3
        </text>

        {/* Standard form fallback with TRUE stacked fraction */}
        <Box x={192} y={126} w={154} h={64} stroke={C.amber} fill={C.amberFill} />
        <text x={269} y={143} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          If Standard Form:
        </text>
        <text x={254} y={171} textAnchor="end" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          h =
        </text>
        <Frac cx={278} cy={167} w={30} num="−b" den="2a" fontSize={11.5} color={C.text} />

        <Box x={12} y={198} w={334} h={68} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={218} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Opens Up (+x<Sup size={8.5} dy={-4}>2</Sup>) → Minimum Value = k = −1
        </text>
        <text x={179} y={238} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_SANS}>
          Opens Down (−x<Sup size={8.5} dy={-4}>2</Sup>) → Maximum Value = k
        </text>
        <text x={179} y={257} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Table check: symmetric y-values around x = h ✓
        </text>
      </g>
    ),
  },

  M10: {
    titleEn: 'Q10 · Exponential Equation (2 Marks)',
    subtitleEn: 'Match Base → Equate Exponents → Solve Linear',
    height: 282,
    render: () => (
      <g>
        {/* Top equation with TRUE raised SVG superscript — ZERO caret ^ */}
        <Box x={14} y={10} w={330} h={46} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={39} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={700} fontFamily={F_MONO}>
          5<Sup size={11.5} dy={-7.5} fill={C.cyan}>2x − 1</Sup>  =  125
        </text>

        <Arrow x1={242} y1={56} x2={242} y2={84} color="cyan" />
        <Badge x={176} y={60} w={156} h={22} text="Rewrite 125 = 5³" color={C.cyan} fill={C.cyanFill} fontSize={12} />

        {/* Same base highlight */}
        <Box x={14} y={90} w={330} h={46} stroke={C.border} fill={C.panel} />
        <Box x={64} y={98} w={26} h={30} stroke={C.emerald} fill={C.emeraldFill} rx={5} />
        <text x={77} y={119} textAnchor="middle" fill={C.emerald} fontSize={17} fontWeight={700} fontFamily={F_MONO}>5</text>
        <text x={128} y={111} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>2x − 1</text>
        <text x={176} y={119} textAnchor="middle" fill={C.text} fontSize={16} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Box x={200} y={98} w={26} h={30} stroke={C.emerald} fill={C.emeraldFill} rx={5} />
        <text x={213} y={119} textAnchor="middle" fill={C.emerald} fontSize={17} fontWeight={700} fontFamily={F_MONO}>5</text>
        <text x={238} y={111} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>3</text>
        <text x={294} y={118} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>Same Base!</text>

        {/* Trap bar with true stacked fraction for 1 / a^n */}
        <Box x={14} y={144} w={330} h={62} stroke={C.red} fill={C.redFill} />
        <text x={179} y={162} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Trap: 125 = 5<Sup size={8.5} dy={-4}>3</Sup> (NOT 5 × 25!)
        </text>
        <text x={142} y={191} textAnchor="end" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>
          a<Sup size={8.5} dy={-4}>0</Sup> = 1   &amp;
        </text>
        <Frac
          cx={176}
          cy={186}
          w={24}
          num="1"
          den={
            <>
              a<Sup size={8} dy={-3.5}>n</Sup>
            </>
          }
          fontSize={11}
          color={C.amber}
        />
        <text x={200} y={191} fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          = a<Sup size={8.5} dy={-4.5}>−n</Sup>
        </text>

        <Arrow x1={179} y1={206} x2={179} y2={222} color="emerald" />
        <Box x={14} y={226} w={330} h={46} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={254} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          2x − 1 = 3 → 2x = 4 → S.S. = {'{2}'} ✓
        </text>
      </g>
    ),
  },

  M12: {
    titleEn: 'Q12 · Straight Line Equation (2 Marks)',
    subtitleEn: 'Find Slope m → Plug 1 Point → Find y-intercept c',
    height: 268,
    render: () => (
      <g>
        <Box x={14} y={8} w={330} h={34} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={30} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          Given Points:  A(3, 7)  and  B(2, 5)
        </text>

        {/* Step 1: Slope with true stacked fraction */}
        <Box x={14} y={52} w={212} h={74} stroke={C.cyan} fill={C.panel} />
        <text x={120} y={70} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          1. Slope (Rise over Run):
        </text>
        <text x={72} y={102} textAnchor="end" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          m =
        </text>
        <Frac cx={116} cy={98} w={54} num="7 − 5" den="3 − 2" fontSize={12} color={C.text} />
        <text x={162} y={102} fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          = 2
        </text>

        <Box x={234} y={52} w={110} h={74} stroke={C.red} fill={C.redFill} />
        <text x={289} y={80} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          DO NOT FLIP!
        </text>
        <text x={289} y={104} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>
          Δy on TOP!
        </text>

        <Arrow x1={120} y1={126} x2={120} y2={144} color="cyan" />
        <Box x={14} y={148} w={330} h={48} stroke={C.amber} fill={C.amberFill} />
        <text x={179} y={167} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          2. Plug (2, 5) into y = mx + c  (x = 2, y = 5):
        </text>
        <text x={179} y={187} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          5 = 2(2) + c  →  5 = 4 + c  →  c = 1
        </text>

        <Arrow x1={179} y1={196} x2={179} y2={212} color="emerald" />
        <Box x={14} y={216} w={330} h={42} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={242} textAnchor="middle" fill={C.emerald} fontSize={14.5} fontWeight={700} fontFamily={F_MONO}>
          Final Equation:  y = 2x + 1 ✓
        </text>
      </g>
    ),
  },

  M14: {
    titleEn: 'Q14 · Right-Triangle Trigonometry (3 Marks)',
    subtitleEn: 'Label Opposite, Adjacent, Hypotenuse → Pick SOH·CAH·TOA',
    height: 288,
    render: () => (
      <g>
        {/* Exact 30°-60°-90° Right Triangle:
            A = (84.0, 150.0), C = (148.66, 150.0), B = (148.66, 38.0)
            Adj = 64.66 px, Opp = 112.0 px -> atan2(112.0, 64.66) = 60.00° EXACT! */}
        <Box x={12} y={8} w={196} h={168} stroke={C.border} fill={C.panel} />
        <polygon points="84,150 148.7,150 148.7,38" fill="rgba(56,189,248,0.08)" stroke={C.text} strokeWidth={2} strokeLinejoin="round" />
        <polyline points="135.7,150 135.7,137 148.7,137" fill="none" stroke={C.emerald} strokeWidth={2} />
        {/* Exact 60° arc at A(84,150) radius 22: from (106,150) to (84+22*0.5, 150-22*0.866) = (95, 130.9) */}
        <path d="M 106 150 A 22 22 0 0 0 95 130.9" fill="none" stroke={C.cyan} strokeWidth={2.2} />
        <text x={115} y={142} fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>60°</text>

        <text x={178} y={90} textAnchor="middle" fill={C.amber} fontSize={10.5} fontWeight={700} fontFamily={F_SANS}>Opposite</text>
        <text x={178} y={104} textAnchor="middle" fill={C.text} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>20√3</text>
        <text x={54} y={76} textAnchor="middle" fill={C.red} fontSize={11} fontWeight={700} fontFamily={F_SANS}>Hyp = x</text>
        <text x={116} y={167} textAnchor="middle" fill={C.muted} fontSize={11} fontFamily={F_SANS}>Adjacent</text>

        {/* SOH CAH TOA Reference with true stacked fractions */}
        <Box x={216} y={8} w={130} h={168} stroke={C.cyan} fill={C.cyanFill} />
        <text x={281} y={24} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          TRIG KEYS
        </text>
        <text x={262} y={48} textAnchor="end" fill={C.emerald} fontSize={11} fontWeight={700} fontFamily={F_MONO}>sin =</text>
        <Frac cx={296} cy={44} w={36} num="Opp" den="Hyp" fontSize={9.5} color={C.emerald} />

        <text x={262} y={78} textAnchor="end" fill={C.text} fontSize={11} fontWeight={700} fontFamily={F_MONO}>cos =</text>
        <Frac cx={296} cy={74} w={36} num="Adj" den="Hyp" fontSize={9.5} color={C.text} />

        <text x={262} y={108} textAnchor="end" fill={C.text} fontSize={11} fontWeight={700} fontFamily={F_MONO}>tan =</text>
        <Frac cx={296} cy={104} w={36} num="Opp" den="Adj" fontSize={9.5} color={C.text} />

        <line x1={226} y1={122} x2={336} y2={122} stroke={C.border} strokeWidth={1} />
        <text x={278} y={142} textAnchor="end" fill={C.amber} fontSize={10.5} fontWeight={700} fontFamily={F_MONO}>sin 30° =</text>
        <Frac cx={304} cy={138} w={18} num="1" den="2" fontSize={9.5} color={C.amber} />
        <text x={278} y={166} textAnchor="end" fill={C.amber} fontSize={10.5} fontWeight={700} fontFamily={F_MONO}>sin 60° =</text>
        <Frac cx={304} cy={162} w={22} num="√3" den="2" fontSize={9.5} color={C.amber} />

        {/* Final Solve with true stacked fractions */}
        <Box x={12} y={184} w={334} h={96} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={203} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Given Opposite &amp; want Hypotenuse → use sin 60°:
        </text>
        <text x={124} y={235} textAnchor="end" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          sin 60° =
        </text>
        <Frac cx={162} cy={231} w={46} num="20√3" den="x" fontSize={11.5} color={C.text} />
        <text x={200} y={235} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          =
        </text>
        <Frac cx={228} cy={231} w={26} num="√3" den="2" fontSize={11.5} color={C.amber} />
        <text x={179} y={270} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          Cross-multiply → x = 40 cm ✓
        </text>
      </g>
    ),
  },

  M01: {
    titleEn: 'Q1 · Laws of Exponents (MCQ)',
    subtitleEn: 'Power of a Power → Multiply · Divide → Subtract',
    height: 274,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={56} stroke={C.cyan} fill={C.cyanFill} />
        <Frac
          cx={126}
          cy={38}
          w={56}
          num={
            <>
              (x<Sup size={8.5} dy={-4}>3</Sup>)<Sup size={8.5} dy={-4}>5</Sup>
            </>
          }
          den={
            <>
              (x<Sup size={8.5} dy={-4}>8</Sup>)<Sup size={8.5} dy={-4}>2</Sup>
            </>
          }
          fontSize={12.5}
          color={C.text}
        />
        <text x={179} y={42} textAnchor="middle" fill={C.cyan} fontSize={15} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Frac
          cx={224}
          cy={38}
          w={38}
          num={
            <>
              x<Sup size={8.5} dy={-4}>15</Sup>
            </>
          }
          den={
            <>
              x<Sup size={8.5} dy={-4}>16</Sup>
            </>
          }
          fontSize={12.5}
          color={C.text}
        />

        <Box x={14} y={76} w={160} h={66} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={96} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Power of Power</text>
        <text x={94} y={116} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          (x<Sup size={9} dy={-4.5}>m</Sup>)<Sup size={9} dy={-4.5}>n</Sup> = x<Sup size={9} dy={-4.5}>m·n</Sup>
        </text>
        <text x={94} y={134} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>MULTIPLY powers</text>

        <Box x={184} y={76} w={160} h={66} stroke={C.red} fill={C.redFill} />
        <text x={264} y={96} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>CLASSIC TRAP!</text>
        <text x={264} y={116} textAnchor="middle" fill="#FCA5A5" fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          (x<Sup size={9} dy={-4.5}>3</Sup>)<Sup size={9} dy={-4.5}>5</Sup> ≠ x<Sup size={9} dy={-4.5}>8</Sup> ✗
        </text>
        <text x={264} y={134} textAnchor="middle" fill={C.amber} fontSize={11.5} fontFamily={F_SANS}>Don&apos;t add 3+5!</text>

        <Box x={14} y={154} w={330} h={112} stroke={C.emerald} fill={C.panel} />
        <text x={179} y={173} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Divide same base → Subtract powers (top − bottom):
        </text>
        {/* Row 1: stacked x^15 / x^16 = x^(15-16) = x^-1 = 1/x */}
        <Frac
          cx={62}
          cy={204}
          w={32}
          num={<>x<Sup size={8} dy={-3.5}>15</Sup></>}
          den={<>x<Sup size={8} dy={-3.5}>16</Sup></>}
          fontSize={11.5}
          color={C.text}
        />
        <text x={164} y={208} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          = x<Sup size={9} dy={-5}>15−16</Sup> = x<Sup size={9} dy={-5}>−1</Sup> =
        </text>
        <Frac cx={264} cy={204} w={20} num="1" den="x" fontSize={11.5} color={C.emerald} />
        <text x={290} y={208} fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>✓</text>

        {/* Row 2: negative power rule with stacked fraction */}
        <text x={198} y={248} textAnchor="end" fill={C.amber} fontSize={11.5} fontWeight={600} fontFamily={F_SANS}>
          Negative power flips down:  a<Sup size={8.5} dy={-4}>−n</Sup> =
        </text>
        <Frac
          cx={224}
          cy={244}
          w={24}
          num="1"
          den={<>a<Sup size={8} dy={-3.5}>n</Sup></>}
          fontSize={11}
          color={C.amber}
        />
      </g>
    ),
  },

  M02: {
    titleEn: 'Q2 · Quadratic Vertex & Y-Intercept (MCQ)',
    subtitleEn: 'Vertex x-coord h = −b over 2a · Y-Intercept: put x = 0',
    height: 256,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={42} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={36} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          f(x) = 2x<Sup size={9} dy={-4.5}>2</Sup> − 8x + 7  (a=2, b=−8, c=7)
        </text>

        <Box x={14} y={62} w={196} h={92} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={112} y={80} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          1. Vertex x-coordinate:
        </text>
        <text x={52} y={117} textAnchor="end" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>h =</text>
        <Frac cx={74} cy={113} w={28} num="−b" den="2a" fontSize={11.5} color={C.text} />
        <text x={102} y={117} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Frac cx={136} cy={113} w={46} num="−(−8)" den="2(2)" fontSize={11} color={C.emerald} />
        <text x={182} y={117} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>= 2 ✓</text>

        <Box x={218} y={62} w={126} h={92} stroke={C.red} fill={C.redFill} />
        <text x={281} y={88} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>SIGN TRAP!</text>
        <text x={281} y={114} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>−(−8) = +8</text>
        <text x={281} y={138} textAnchor="middle" fill={C.amber} fontSize={11} fontFamily={F_SANS}>Keep minus in −b</text>

        <Box x={14} y={164} w={330} h={80} stroke={C.cyan} fill={C.panel} />
        <text x={179} y={186} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          2. Y-Axis Intersection (Always plug x = 0!):
        </text>
        <text x={179} y={210} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          f(0) = c  →  Point (0, c) = (0, 7) ✓
        </text>
        <text x={179} y={232} textAnchor="middle" fill={C.amber} fontSize={11.5} fontFamily={F_SANS}>
          Trap: Y-intercept is (0, c), NEVER (c, 0)!
        </text>
      </g>
    ),
  },

  M03: {
    titleEn: 'Q3 · Dilation Scale Factor k (MCQ)',
    subtitleEn: 'Center O(0,0): k = Image ÷ Original (NEW over OLD)',
    height: 274,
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

        <Box x={14} y={68} w={204} h={92} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={116} y={86} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Scale Factor Formula:
        </text>
        <text x={44} y={126} textAnchor="end" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>k =</text>
        <Frac cx={84} cy={122} w={58} num="Image" den="Original" fontSize={10.5} color={C.text} />
        <text x={124} y={126} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Frac cx={144} cy={122} w={18} num="3" den="6" fontSize={11.5} color={C.emerald} />
        <text x={165} y={126} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Frac cx={185} cy={122} w={18} num="1" den="2" fontSize={11.5} color={C.emerald} />
        <text x={204} y={126} fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>✓</text>

        <Box x={226} y={68} w={118} h={92} stroke={C.red} fill={C.redFill} />
        <text x={285} y={92} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>INVERT TRAP!</text>
        <text x={265} y={128} textAnchor="end" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_MONO}>NOT</text>
        <Frac cx={284} cy={124} w={18} num="6" den="3" fontSize={11.5} color="#FCA5A5" />
        <text x={306} y={128} fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>✗</text>

        <Box x={14} y={172} w={330} h={90} stroke={C.amber} fill={C.panel} />
        <text x={179} y={192} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Reduction vs Enlargement:
        </text>
        <text x={264} y={222} textAnchor="end" fill={C.text} fontSize={11.5} fontFamily={F_MONO}>
          0 &lt; k &lt; 1 → Reduction (50% =
        </text>
        <Frac cx={280} cy={218} w={16} num="1" den="2" fontSize={10} color={C.emerald} />
        <text x={296} y={222} fill={C.text} fontSize={11.5} fontFamily={F_MONO}>)</text>
        <text x={179} y={250} textAnchor="middle" fill={C.text} fontSize={11.5} fontFamily={F_MONO}>
          k &gt; 1 → Enlargement (2, 120%)
        </text>
      </g>
    ),
  },

  M04: {
    titleEn: 'Q4 · Similar Polygons & Perimeters (MCQ)',
    subtitleEn: 'Perimeter Ratio = k (Linear) · Area Ratio = k² (Squared)',
    height: 248,
    render: () => (
      <g>
        {/* Exact 6-8-10 (54, 72, 90 px) & 3-4-5 (27, 36, 45 px) Similar Right Triangles: exact k = 2.000! */}
        <Box x={14} y={10} w={152} h={92} stroke={C.cyan} fill={C.panel} />
        <polygon points="28,86 100,86 28,32" fill={C.cyanFill} stroke={C.cyan} strokeWidth={2} strokeLinejoin="round" />
        <polyline points="28,77 37,77 37,86" fill="none" stroke={C.cyan} strokeWidth={1.4} />
        <text x={108} y={44} fill={C.text} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>Side = 6</text>
        <text x={108} y={62} fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>Big △</text>

        <Box x={192} y={10} w={152} h={92} stroke={C.emerald} fill={C.panel} />
        <polygon points="212,86 248,86 212,59" fill={C.emeraldFill} stroke={C.emerald} strokeWidth={2} strokeLinejoin="round" />
        <polyline points="212,80 218,80 218,86" fill="none" stroke={C.emerald} strokeWidth={1.3} />
        <text x={274} y={52} fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>3, 4, 5</text>
        <text x={274} y={70} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>P = 12</text>

        <text x={179} y={62} textAnchor="middle" fill={C.amber} fontSize={20} fontWeight={700} fontFamily={F_MONO}>∼</text>

        <Box x={14} y={114} w={162} h={122} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={95} y={135} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>PERIMETER = k</text>
        <text x={72} y={168} textAnchor="end" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>k =</text>
        <Frac cx={92} cy={164} w={20} num="6" den="3" fontSize={12} color={C.text} />
        <text x={122} y={168} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>= 2</text>
        <text x={95} y={200} textAnchor="middle" fill={C.text} fontSize={12.5} fontFamily={F_MONO}>P(big) = 2 × 12</text>
        <text x={95} y={222} textAnchor="middle" fill={C.emerald} fontSize={14} fontWeight={700} fontFamily={F_MONO}>= 24 cm ✓</text>

        <Box x={184} y={114} w={160} h={122} stroke={C.red} fill={C.redFill} />
        <text x={264} y={135} textAnchor="middle" fill={C.red} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          AREA = k<Sup size={8.5} dy={-4}>2</Sup>
        </text>
        <text x={264} y={168} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>Trap Check!</text>
        <text x={264} y={196} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_SANS}>Never square k</text>
        <text x={264} y={216} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_SANS}>for Perimeters!</text>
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
          Given: 3<Sup size={10} dy={-5.5}>y</Sup> = 2   →   Find: 9<Sup size={10} dy={-5.5}>y</Sup>
        </text>

        <Arrow x1={179} y1={52} x2={179} y2={76} color="cyan" />

        <Box x={14} y={80} w={330} h={58} stroke={C.border} fill={C.panel} />
        <text x={179} y={102} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Step 1: Replace 9 with 3<Sup size={8.5} dy={-4}>2</Sup>, then swap exponents:
        </text>
        <text x={179} y={126} textAnchor="middle" fill={C.text} fontSize={14.5} fontWeight={700} fontFamily={F_MONO}>
          9<Sup size={9.5} dy={-5}>y</Sup> = (3<Sup size={9.5} dy={-5}>2</Sup>)<Sup size={9.5} dy={-5}>y</Sup> = (3<Sup size={9.5} dy={-5}>y</Sup>)<Sup size={9.5} dy={-5}>2</Sup>
        </text>

        <Box x={14} y={148} w={194} h={70} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={111} y={170} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Step 2: Plug 3<Sup size={8.5} dy={-4}>y</Sup> = 2:
        </text>
        <text x={111} y={198} textAnchor="middle" fill={C.text} fontSize={15.5} fontWeight={700} fontFamily={F_MONO}>
          (2)<Sup size={10} dy={-5.5}>2</Sup> = 4 ✓
        </text>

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
        <Box x={14} y={10} w={162} h={74} stroke={C.border} fill={C.panel} />
        <text x={95} y={36} textAnchor="middle" fill={C.emerald} fontSize={15} fontWeight={700} fontFamily={F_MONO}>x − 3</text>
        <line x1={42} y1={46} x2={148} y2={46} stroke={C.text} strokeWidth={1.8} />
        <Box x={32} y={52} w={126} h={24} stroke={C.red} fill={C.redFill} rx={4} />
        <text x={95} y={68} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>(x−3)(x+3)</text>

        <Arrow x1={176} y1={32} x2={198} y2={32} color="emerald" />
        <text x={204} y={36} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Top = 0 → {'{3}'}</text>

        <Arrow x1={176} y1={64} x2={198} y2={64} color="red" />
        <text x={204} y={68} fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>Bottom = 0 → {'{3, −3}'}</text>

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
          f(x) = 3 or x<Sup size={8.5} dy={-4}>2</Sup>+4 → Never 0 → Z(f) = ∅
        </text>
      </g>
    ),
  },

  M07: {
    titleEn: 'Q7 · Trig Identities & Complementary Angles',
    subtitleEn: 'sin A = cos B (acute) → A + B = 90° · tan θ = sin θ ÷ cos θ',
    height: 252,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={66} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={32} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Rule 1 · Complementary Acute Angles:
        </text>
        <text x={179} y={56} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          sin A = cos B  ⇒  A + B = 90° ✓
        </text>

        <Box x={14} y={86} w={330} h={64} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={106} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Example: sin 40° = cos y  (y acute)
        </text>
        <text x={179} y={130} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          40° + y = 90°  →  y = 50° ✓
        </text>

        <Box x={14} y={160} w={180} h={82} stroke={C.amber} fill={C.panel} />
        <text x={104} y={178} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Rule 2 · Tangent:
        </text>
        <text x={96} y={214} textAnchor="end" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>tan θ =</text>
        <Frac cx={136} cy={210} w={48} num="sin θ" den="cos θ" fontSize={11} color={C.text} />

        <Box x={202} y={160} w={142} h={82} stroke={C.red} fill={C.redFill} />
        <text x={273} y={190} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>TRAP!</text>
        <text x={273} y={216} textAnchor="middle" fill="#FCA5A5" fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>Don&apos;t set A = B!</text>
      </g>
    ),
  },

  M08: {
    titleEn: 'Q8 · Parallel vs Perpendicular Slopes (MCQ)',
    subtitleEn: 'Standard Form Slope · Parallel: m₁ = m₂ · Perpendicular: m₁·m₂ = −1',
    height: 282,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={58} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={26} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Standard Form Slope Shortcut:
        </text>
        <text x={232} y={50} textAnchor="end" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          ax + by + c = 0  →  m =
        </text>
        <Frac cx={256} cy={46} w={26} num="−a" den="b" fontSize={11.5} color={C.emerald} />

        <Box x={14} y={78} w={160} h={108} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={100} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>PARALLEL (∥)</text>
        <text x={94} y={134} textAnchor="middle" fill={C.text} fontSize={15} fontWeight={700} fontFamily={F_MONO}>m₁ = m₂</text>
        <text x={94} y={164} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>Exact same slope</text>

        <Box x={184} y={78} w={160} h={108} stroke={C.amber} fill={C.amberFill} />
        <text x={264} y={98} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>PERPENDICULAR (⊥)</text>
        <text x={264} y={118} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>m₁ · m₂ = −1</text>
        <text x={264} y={136} textAnchor="middle" fill={C.text} fontSize={11} fontWeight={700} fontFamily={F_SANS}>FLIP &amp; NEGATE!</text>
        <Frac cx={228} cy={162} w={18} num="3" den="4" fontSize={11} color={C.amber} />
        <text x={256} y={166} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_MONO}>→</text>
        <text x={278} y={166} textAnchor="end" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_MONO}>−</text>
        <Frac cx={292} cy={162} w={18} num="4" den="3" fontSize={11} color={C.amber} />

        <Box x={14} y={196} w={330} h={76} stroke={C.red} fill={C.redFill} />
        <text x={179} y={216} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Inclination &amp; Vertical Line Lock:
        </text>
        <text x={179} y={238} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          m = tan θ   (tan 45° = 1)
        </text>
        <text x={179} y={260} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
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

        <Box x={170} y={10} w={174} h={108} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={257} y={32} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Key: 2|8 means 28</text>
        <text x={257} y={56} textAnchor="middle" fill={C.amber} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>Max = 32 (3|2)</text>
        <text x={257} y={78} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>Min = 13 (1|3)</text>
        <text x={257} y={103} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>Range = 32−13 = 19 ✓</text>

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
        <text x={94} y={64} textAnchor="middle" fill={C.text} fontSize={16.5} fontWeight={700} fontFamily={F_MONO}>
          (−4)<Sup size={10.5} dy={-6}>2</Sup> = +16
        </text>
        <text x={94} y={90} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontFamily={F_MONO}>(−4) × (−4) = +16 ✓</text>

        <Box x={184} y={12} w={160} h={94} stroke={C.red} fill={C.redFill} />
        <text x={264} y={34} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>TRAP (NO BRACKETS)</text>
        <text x={264} y={64} textAnchor="middle" fill="#FCA5A5" fontSize={16.5} fontWeight={700} fontFamily={F_MONO}>
          −4<Sup size={10.5} dy={-6}>2</Sup> = −16
        </text>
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
    height: 266,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={172} stroke={C.cyan} fill={C.panel} />
        <text x={26} y={34} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          1. x<Sup size={8.5} dy={-4}>a</Sup> · x<Sup size={8.5} dy={-4}>b</Sup> = x<Sup size={8.5} dy={-4}>a+b</Sup>  (Multiply → Add)
        </text>

        {/* Rule 2 with true stacked fraction */}
        <text x={26} y={76} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_MONO}>2.</text>
        <Frac
          cx={62}
          cy={72}
          w={24}
          num={<>x<Sup size={8} dy={-3.5}>a</Sup></>}
          den={<>x<Sup size={8} dy={-3.5}>b</Sup></>}
          fontSize={11.5}
          color={C.emerald}
        />
        <text x={82} y={76} fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          = x<Sup size={8.5} dy={-4.5}>a−b</Sup>  (Divide → Subtract)
        </text>

        <text x={26} y={118} fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          3. (x<Sup size={8.5} dy={-4}>a</Sup>)<Sup size={8.5} dy={-4}>b</Sup> = x<Sup size={8.5} dy={-4}>a·b</Sup>  (Power of power → ×)
        </text>

        {/* Rule 4 with true stacked fraction */}
        <text x={26} y={158} fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          4. x<Sup size={8.5} dy={-4}>0</Sup> = 1   &amp;   x<Sup size={8.5} dy={-4}>−n</Sup> =
        </text>
        <Frac
          cx={238}
          cy={154}
          w={24}
          num="1"
          den={<>x<Sup size={8} dy={-3.5}>n</Sup></>}
          fontSize={11.5}
          color={C.amber}
        />

        <Box x={14} y={192} w={330} h={64} stroke={C.red} fill={C.redFill} />
        <text x={179} y={216} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Trap Alert: Never confuse (x<Sup size={8.5} dy={-4}>4</Sup>)<Sup size={8.5} dy={-4}>7</Sup> with x<Sup size={8.5} dy={-4}>4</Sup> · x<Sup size={8.5} dy={-4}>7</Sup>!
        </text>
        <text x={179} y={240} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          (x<Sup size={9} dy={-4.5}>4</Sup>)<Sup size={9} dy={-4.5}>7</Sup> = x<Sup size={9} dy={-4.5}>28</Sup> ✓   (NOT x<Sup size={9} dy={-4.5}>11</Sup> ✗)
        </text>
      </g>
    ),
  },

  N3: {
    titleEn: 'Tool N3 · Cross-Multiplication & Proportions',
    subtitleEn: 'Diagonal partner of x always goes in the Denominator',
    height: 252,
    render: () => (
      <g>
        <Box x={14} y={12} w={172} h={118} stroke={C.cyan} fill={C.panel} />
        <text x={58} y={52} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={700} fontFamily={F_MONO}>6</text>
        <line x1={38} y1={62} x2={78} y2={62} stroke={C.text} strokeWidth={2} />
        <text x={58} y={88} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={700} fontFamily={F_MONO}>4</text>

        <text x={100} y={70} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={700} fontFamily={F_MONO}>=</text>

        <text x={142} y={52} textAnchor="middle" fill={C.cyan} fontSize={18} fontWeight={700} fontFamily={F_MONO}>7.5</text>
        <line x1={120} y1={62} x2={164} y2={62} stroke={C.text} strokeWidth={2} />
        <text x={142} y={88} textAnchor="middle" fill={C.emerald} fontSize={18} fontWeight={700} fontFamily={F_MONO}>x</text>

        <line x1={68} y1={50} x2={132} y2={82} stroke={C.cyan} strokeWidth={1.8} strokeDasharray="3 3" />
        <line x1={68} y1={82} x2={132} y2={50} stroke={C.amber} strokeWidth={1.8} strokeDasharray="3 3" />

        <Box x={196} y={12} w={148} h={118} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={270} y={32} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>SOLVE FOR x</text>
        <text x={270} y={54} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>6 · x = 4 · 7.5</text>
        <text x={248} y={86} textAnchor="end" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>x =</text>
        <Frac cx={270} cy={82} w={26} num="30" den="6" fontSize={11.5} color={C.text} />
        <text x={270} y={118} textAnchor="middle" fill={C.emerald} fontSize={14} fontWeight={700} fontFamily={F_MONO}>x = 5 ✓</text>

        <Box x={14} y={142} w={330} h={98} stroke={C.red} fill={C.redFill} />
        <text x={179} y={164} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Trap: Diagonal partner of x goes in DENOMINATOR!
        </text>
        <text x={110} y={206} textAnchor="end" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>x =</text>
        <Frac cx={154} cy={202} w={66} num="4 × 7.5" den="6" fontSize={11.5} color={C.text} />
        <text x={264} y={206} textAnchor="middle" fill={C.amber} fontSize={11} fontWeight={700} fontFamily={F_SANS}>
          (Never + or −!)
        </text>
      </g>
    ),
  },

  N4: {
    titleEn: 'Tool N4 · Square Roots & Surds',
    subtitleEn: 'Keep exact √a or round cleanly — never drop the square root!',
    height: 244,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={76} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={34} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Simplify Surds: Pull out biggest perfect square
        </text>
        <RadicalExpr x={46} y={68} w={14} expr="8" fontSize={13.5} color={C.text} />
        <text x={82} y={68} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>=</text>
        <RadicalExpr x={94} y={68} w={42} expr="4 × 2" fontSize={13} color={C.text} />
        <text x={238} y={68} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          = 2√2 ≈ 2.83 ✓
        </text>

        <Box x={14} y={102} w={160} h={128} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={124} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          MULTIPLY &amp; DIVIDE
        </text>
        <RadicalExpr x={26} y={154} w={30} expr="a·b" fontSize={11.5} color={C.text} />
        <text x={118} y={154} textAnchor="middle" fill={C.text} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>
          = √a · √b
        </text>
        <RadicalFrac x={34} cy={196} w={28} num="40" den="5" fontSize={10.5} color={C.text} />
        <text x={122} y={200} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          = √8 ✓
        </text>

        <Box x={184} y={102} w={160} h={128} stroke={C.red} fill={C.redFill} />
        <text x={264} y={124} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          FORBIDDEN SPLIT!
        </text>
        <RadicalExpr x={196} y={158} w={42} expr="9+16" fontSize={11.5} color="#FCA5A5" />
        <text x={294} y={158} textAnchor="middle" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          ≠ 3 + 4
        </text>
        <text x={264} y={200} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          = √25 = 5 ✓
        </text>
      </g>
    ),
  },

  N5: {
    titleEn: 'Tool N5 · Prime Base Rewriting',
    subtitleEn: 'Convert 4, 8, 9, 16, 25, 27, 81, 125 into prime bases',
    height: 274,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={140} stroke={C.cyan} fill={C.panel} />
        <text x={179} y={32} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          Prep 3 Exam Power Cheat-Sheet:
        </text>
        <text x={179} y={58} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          Base 2: 4=2<Sup size={8.5} dy={-4}>2</Sup>, 8=2<Sup size={8.5} dy={-4}>3</Sup>, 16=2<Sup size={8.5} dy={-4}>4</Sup>, 64=2<Sup size={8.5} dy={-4}>6</Sup>
        </text>
        <text x={179} y={86} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          Base 3: 9=3<Sup size={8.5} dy={-4}>2</Sup>, 27=3<Sup size={8.5} dy={-4}>3</Sup>, 81=3<Sup size={8.5} dy={-4}>4</Sup>
        </text>
        <text x={198} y={124} textAnchor="end" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          Base 5: 25=5<Sup size={8.5} dy={-4}>2</Sup>, 125=5<Sup size={8.5} dy={-4}>3</Sup>  |
        </text>
        <Frac cx={222} cy={120} w={22} num="1" den="49" fontSize={10.5} color={C.amber} />
        <text x={242} y={124} fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          = 7<Sup size={8.5} dy={-4.5}>−2</Sup>
        </text>

        {/* Example box with TRUE raised SVG superscripts — ZERO carets ^ */}
        <Box x={14} y={162} w={330} h={100} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={186} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Example: 16<Sup size={8.5} dy={-4.5}>x − 2</Sup> → Distribute exponent!
        </text>
        <text x={179} y={216} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          (2<Sup size={9.5} dy={-5}>4</Sup>)<Sup size={9.5} dy={-5}>x − 2</Sup> = 2<Sup size={9.5} dy={-5} fill={C.emerald}>4x − 8</Sup> ✓
        </text>
        <text x={179} y={245} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          (NOT 2<Sup size={9} dy={-4.5}>4x − 2</Sup> ✗)
        </text>
      </g>
    ),
  },

  E1: {
    titleEn: 'Tool E1 · Linear Equations & Sign Flip',
    subtitleEn: 'Crossing "=" flips the sign: + becomes −, × becomes ÷',
    height: 236,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={56} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={33} textAnchor="middle" fill={C.cyan} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          MOVE CONSTANT ACROSS &quot;=&quot;
        </text>
        <text x={179} y={55} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          2x − 1 = 3  →  2x = 3 + 1 = 4
        </text>

        <Box x={14} y={80} w={160} h={78} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={99} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>FINAL STEP (÷)</text>
        <text x={66} y={132} textAnchor="end" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>x =</text>
        <Frac cx={84} cy={128} w={18} num="4" den="2" fontSize={12} color={C.text} />
        <text x={122} y={132} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>= 2 ✓</text>

        <Box x={184} y={80} w={160} h={78} stroke={C.red} fill={C.redFill} />
        <text x={264} y={102} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>TRAP!</text>
        <text x={264} y={134} textAnchor="middle" fill="#FCA5A5" fontSize={13} fontWeight={700} fontFamily={F_MONO}>2x = 3 − 1 ✗</text>

        <Box x={14} y={170} w={330} h={54} stroke={C.amber} fill={C.panel} />
        <text x={179} y={192} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Always Check by Plugging Back In:
        </text>
        <text x={179} y={212} textAnchor="middle" fill={C.text} fontSize={13} fontFamily={F_MONO}>
          2(2) − 1 = 4 − 1 = 3 ✓
        </text>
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
        <text x={179} y={33} textAnchor="middle" fill={C.cyan} fontSize={11} fontWeight={700} fontFamily={F_SANS}>
          PULL OUT SHARED NUMBER &amp; LOWEST POWER OF x
        </text>
        <text x={179} y={58} textAnchor="middle" fill={C.text} fontSize={15} fontWeight={700} fontFamily={F_MONO}>
          2x<Sup size={9.5} dy={-5}>2</Sup> − 6x  =  2x(x − 3) ✓
        </text>

        <Box x={14} y={84} w={330} h={64} stroke={C.amber} fill={C.amberFill} />
        <text x={179} y={106} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Don&apos;t Lose the &quot;1&quot; When a Whole Term Pulls Out!
        </text>
        <text x={179} y={132} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          x<Sup size={9} dy={-4.5}>2</Sup> + x = x(x + 1) ✓  (NOT x(x) ✗)
        </text>

        <Box x={14} y={158} w={330} h={54} stroke={C.emerald} fill={C.panel} />
        <text x={179} y={180} textAnchor="middle" fill={C.emerald} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          Domain alert: Factor x gives excluded root x = 0!
        </text>
        <text x={179} y={199} textAnchor="middle" fill={C.muted} fontSize={12} fontFamily={F_MONO}>
          x(x − 3) = 0  →  x = 0 or x = 3
        </text>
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
        <text x={179} y={35} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_SANS}>
          MINUS BETWEEN TWO SQUARES
        </text>
        <text x={179} y={60} textAnchor="middle" fill={C.text} fontSize={16} fontWeight={700} fontFamily={F_MONO}>
          x<Sup size={10} dy={-5.5}>2</Sup> − 9 = (x − 3)(x + 3) ✓
        </text>

        <Box x={14} y={88} w={160} h={118} stroke={C.red} fill={C.redFill} />
        <text x={94} y={110} textAnchor="middle" fill={C.red} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>FORBIDDEN TRAP!</text>
        <text x={94} y={138} textAnchor="middle" fill="#FCA5A5" fontSize={15} fontWeight={700} fontFamily={F_MONO}>
          x<Sup size={9.5} dy={-5}>2</Sup> + 4
        </text>
        <text x={94} y={162} textAnchor="middle" fill={C.text} fontSize={12} fontFamily={F_SANS}>SUM of squares</text>
        <text x={94} y={182} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>NO real roots!</text>

        <Box x={184} y={88} w={160} h={118} stroke={C.cyan} fill={C.panel} />
        <text x={264} y={110} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>REVERSED ORDER</text>
        <text x={264} y={138} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>
          1 − x<Sup size={9.5} dy={-5}>2</Sup>
        </text>
        <text x={264} y={162} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          = −(x<Sup size={9} dy={-4.5}>2</Sup> − 1)
        </text>
        <text x={264} y={184} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          = −(x−1)(x+1) ✓
        </text>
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
          x<Sup size={10.5} dy={-6}>2</Sup>  −  x  −  6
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
          x<Sup size={9.5} dy={-5}>2</Sup> − x − 6  =  (x − 3)(x + 2) ✓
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
    height: 274,
    render: () => (
      <g>
        <Box x={14} y={12} w={160} h={142} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={32} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>LEGAL (FACTORS ×)</text>
        <Frac cx={94} cy={66} w={106} num="x(x − 2)" den="(x − 2)(x + 1)" fontSize={12} color={C.text} />
        <text x={66} y={126} textAnchor="end" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Frac cx={98} cy={122} w={42} num="x" den="x + 1" fontSize={12} color={C.emerald} />
        <text x={132} y={126} fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>✓</text>

        <Box x={184} y={12} w={160} h={142} stroke={C.red} fill={C.redFill} />
        <text x={264} y={32} textAnchor="middle" fill={C.red} fontSize={12} fontWeight={700} fontFamily={F_SANS}>ILLEGAL (TERMS +)</text>
        <Frac cx={264} cy={66} w={74} num="x + 4" den="x + 2" fontSize={12.5} color="#FCA5A5" />
        <text x={236} y={126} textAnchor="end" fill={C.red} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>≠</text>
        <Frac cx={256} cy={122} w={18} num="4" den="2" fontSize={12} color={C.red} />
        <text x={290} y={126} textAnchor="middle" fill={C.red} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>= 2 ✗</text>

        <Box x={14} y={166} w={330} h={98} stroke={C.amber} fill={C.panel} />
        <text x={179} y={186} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Golden Rule: Factor FIRST, Cancel SECOND!
        </text>
        <Frac cx={146} cy={216} w={48} num="a − x" den="x − a" fontSize={12} color={C.text} />
        <text x={198} y={220} textAnchor="middle" fill={C.emerald} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          = −1
        </text>
        <text x={179} y={252} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>
          (Opposite-order subtraction leaves −1!)
        </text>
      </g>
    ),
  },

  D1: {
    titleEn: 'Tool D1 · Pre-Cancel Domain Rule',
    subtitleEn: 'Write Domain BEFORE canceling — removed holes stay excluded!',
    height: 256,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={84} stroke={C.cyan} fill={C.cyanFill} />
        <text x={118} y={44} textAnchor="end" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>
          f(x) =
        </text>
        <Frac cx={196} cy={40} w={128} num="(x − 2)(x + 3)" den="(x − 2)(x + 1)" fontSize={12} color={C.text} />
        <text x={179} y={82} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          STOP! Lock Domain BEFORE canceling (x − 2)!
        </text>

        <Box x={14} y={104} w={160} h={64} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={94} y={126} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>CORRECT DOMAIN</text>
        <text x={94} y={152} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>ℝ \ {'{−1, 2}'} ✓</text>

        <Box x={184} y={104} w={160} h={64} stroke={C.red} fill={C.redFill} />
        <text x={264} y={126} textAnchor="middle" fill={C.red} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>POST-CANCEL TRAP</text>
        <text x={264} y={152} textAnchor="middle" fill="#FCA5A5" fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>ℝ \ {'{−1}'} ✗</text>

        <Box x={14} y={178} w={330} h={68} stroke={C.amber} fill={C.panel} />
        <text x={179} y={200} textAnchor="middle" fill={C.amber} fontSize={11.5} fontWeight={700} fontFamily={F_SANS}>
          At x = 2, the original denominator equals 0 (Undefined)!
        </text>
        <text x={179} y={226} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_MONO}>
          Common Domain = ℝ \ ( Z(D₁) ∪ Z(D₂) )
        </text>
      </g>
    ),
  },

  D2: {
    titleEn: 'Tool D2 · Division Domain (3 Red Zones!)',
    subtitleEn: 'Exclude D₁ = 0, D₂ = 0, AND N₂ = 0 (Divisor Numerator!)',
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
        {/* Exact Parallel Lines (y = 52 & y = 122, horizontal) + Transversal (132, 52)->(52, 122) */}
        <Box x={14} y={10} w={160} h={138} stroke={C.cyan} fill={C.panel} />
        <text x={94} y={28} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>Z-Shape (Alternate)</text>
        <line x1={32} y1={52} x2={152} y2={52} stroke={C.cyan} strokeWidth={2.5} />
        <line x1={32} y1={122} x2={152} y2={122} stroke={C.cyan} strokeWidth={2.5} />
        {/* Parallel Chevron Ticks aligned horizontally */}
        <polyline points="54,48 61,52 54,56" fill="none" stroke={C.cyan} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="124,118 131,122 124,126" fill="none" stroke={C.cyan} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={132} y1={52} x2={52} y2={122} stroke={C.amber} strokeWidth={2.2} />
        {/* Exact Z-Angle Arcs at (132,52) & (52,122), r = 20, interior angle 41.19° */}
        <path d="M 112 52 A 20 20 0 0 0 116.9 65.2" fill="none" stroke={C.amber} strokeWidth={2.2} />
        <path d="M 72 122 A 20 20 0 0 0 67.1 108.8" fill="none" stroke={C.amber} strokeWidth={2.2} />
        <text x={94} y={142} textAnchor="middle" fill={C.text} fontSize={11.5} fontFamily={F_SANS}>Equal when lines ∥</text>

        {/* Exact Vertical Opposite X-Angles intersecting at (264, 87) */}
        <Box x={184} y={10} w={160} h={138} stroke={C.emerald} fill={C.panel} />
        <text x={264} y={28} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>X-Shape (Vertical)</text>
        <line x1={212} y1={48} x2={316} y2={126} stroke={C.text} strokeWidth={2.2} />
        <line x1={316} y1={48} x2={212} y2={126} stroke={C.text} strokeWidth={2.2} />
        {/* Exact X-Angle Arcs centered at (264, 87), r = 20, slopes ±3/4 (cos=0.8, sin=0.6) */}
        <path d="M 248 75 A 20 20 0 0 0 248 99" fill="none" stroke={C.emerald} strokeWidth={2.2} />
        <path d="M 280 75 A 20 20 0 0 1 280 99" fill="none" stroke={C.emerald} strokeWidth={2.2} />
        <circle cx={264} cy={87} r={2.8} fill={C.emerald} />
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
    height: 264,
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

        <Box x={14} y={98} w={330} h={78} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={118} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Read Ratios Directly From Slot Numbers:
        </text>
        <Frac cx={98} cy={148} w={28} num="AB" den="CD" fontSize={12} color={C.text} />
        <text x={134} y={152} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Frac cx={170} cy={148} w={28} num="BE" den="DE" fontSize={12} color={C.text} />
        <text x={206} y={152} textAnchor="middle" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>=</text>
        <Frac cx={242} cy={148} w={28} num="AE" den="CE" fontSize={12} color={C.text} />
        <text x={274} y={152} fill={C.emerald} fontSize={14} fontWeight={700} fontFamily={F_MONO}>✓</text>

        <Box x={14} y={186} w={330} h={66} stroke={C.red} fill={C.redFill} />
        <text x={179} y={211} textAnchor="middle" fill="#FCA5A5" fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Trap: Writing △ABE ∼ △DCE flips A ↔ D
        </text>
        <text x={179} y={234} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          and breaks every side ratio!
        </text>
      </g>
    ),
  },

  G3: {
    titleEn: 'Tool G3 · Pythagoras & Special Angles',
    subtitleEn: 'Hypotenuse² = Leg₁² + Leg₂² · Know 30°, 45°, 60° cold!',
    height: 282,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={68} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={30} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Pythagorean Theorem (Right Triangle):
        </text>
        <text x={74} y={60} textAnchor="end" fill={C.text} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>Hyp =</text>
        <RadicalExpr
          x={79}
          y={60}
          w={48}
          expr={
            <>
              a<Sup size={8} dy={-4}>2</Sup>+b<Sup size={8} dy={-4}>2</Sup>
            </>
          }
          fontSize={11.5}
          color={C.text}
        />
        <text x={156} y={60} textAnchor="middle" fill={C.muted} fontSize={12} fontFamily={F_MONO}>|</text>
        <text x={210} y={60} textAnchor="end" fill={C.text} fontSize={11.5} fontWeight={700} fontFamily={F_MONO}>Leg =</text>
        <RadicalExpr
          x={215}
          y={60}
          w={62}
          expr={
            <>
              Hyp<Sup size={8} dy={-4}>2</Sup>−a<Sup size={8} dy={-4}>2</Sup>
            </>
          }
          fontSize={11.5}
          color={C.text}
        />

        {/* Special Angles Table with TRUE stacked fractions */}
        <Box x={14} y={88} w={330} h={184} stroke={C.border} fill={C.panel} />
        <line x1={14} y1={116} x2={344} y2={116} stroke={C.border} strokeWidth={1.2} />
        <line x1={14} y1={168} x2={344} y2={168} stroke={C.border} strokeWidth={0.8} strokeOpacity={0.5} />
        <line x1={14} y1={220} x2={344} y2={220} stroke={C.border} strokeWidth={0.8} strokeOpacity={0.5} />

        <text x={54} y={107} textAnchor="middle" fill={C.amber} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>Angle</text>
        <text x={140} y={107} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>sin θ</text>
        <text x={224} y={107} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>cos θ</text>
        <text x={304} y={107} textAnchor="middle" fill={C.emerald} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>tan θ</text>

        {/* Row 30° */}
        <text x={54} y={147} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>30°</text>
        <Frac cx={140} cy={142} w={18} num="1" den="2" fontSize={11} color={C.text} />
        <Frac cx={224} cy={142} w={24} num="√3" den="2" fontSize={11} color={C.text} />
        <Frac cx={304} cy={142} w={24} num="1" den="√3" fontSize={11} color={C.emerald} />

        {/* Row 45° */}
        <text x={54} y={199} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>45°</text>
        <Frac cx={140} cy={194} w={24} num="1" den="√2" fontSize={11} color={C.text} />
        <Frac cx={224} cy={194} w={24} num="1" den="√2" fontSize={11} color={C.text} />
        <text x={304} y={199} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>1</text>

        {/* Row 60° */}
        <text x={54} y={251} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>60°</text>
        <Frac cx={140} cy={246} w={24} num="√3" den="2" fontSize={11} color={C.text} />
        <Frac cx={224} cy={246} w={18} num="1" den="2" fontSize={11} color={C.text} />
        <text x={304} y={251} textAnchor="middle" fill={C.emerald} fontSize={13} fontWeight={700} fontFamily={F_MONO}>√3</text>
      </g>
    ),
  },

  G4: {
    titleEn: 'Tool G4 · Slope & Line Forms',
    subtitleEn: 'Two-Point Slope · Standard Form · Parallel & Perpendicular',
    height: 278,
    render: () => (
      <g>
        <Box x={14} y={10} w={330} h={76} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={30} textAnchor="middle" fill={C.cyan} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Slope From 2 Points (Keep same order!):
        </text>
        <text x={156} y={62} textAnchor="end" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>m =</text>
        <Frac cx={200} cy={58} w={64} num="y₂ − y₁" den="x₂ − x₁" fontSize={12} color={C.text} />

        <Box x={14} y={96} w={330} h={88} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={116} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Line Equation &amp; Standard Form Slope:
        </text>
        <text x={179} y={136} textAnchor="middle" fill={C.text} fontSize={13} fontWeight={700} fontFamily={F_MONO}>
          y = mx + c
        </text>
        <text x={228} y={166} textAnchor="end" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          ax + by + c = 0  →  m =
        </text>
        <Frac cx={252} cy={162} w={26} num="−a" den="b" fontSize={11.5} color={C.emerald} />

        <Box x={14} y={194} w={330} h={74} stroke={C.amber} fill={C.panel} />
        <text x={179} y={214} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Perpendicular Flip-and-Negate:
        </text>
        <text x={164} y={248} textAnchor="end" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          m₁ = 2 ⇒ m⊥ = −
        </text>
        <Frac cx={178} cy={244} w={18} num="1" den="2" fontSize={11.5} color={C.emerald} />
        <text x={256} y={248} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily={F_MONO}>
          (m₁ · m₂ = −1 ✓)
        </text>
      </g>
    ),
  },

  S1: {
    titleEn: 'Tool S1 · Arithmetic Mean x̄',
    subtitleEn: 'Sum ALL values ÷ Count n (Check: deviations sum to 0!)',
    height: 274,
    render: () => (
      <g>
        <Box x={14} y={12} w={330} h={80} stroke={C.cyan} fill={C.cyanFill} />
        <text x={179} y={32} textAnchor="middle" fill={C.cyan} fontSize={12.5} fontWeight={700} fontFamily={F_SANS}>
          ARITHMETIC MEAN FORMULA
        </text>
        <text x={116} y={66} textAnchor="end" fill={C.text} fontSize={14} fontWeight={700} fontFamily={F_MONO}>x̄ =</text>
        <Frac cx={202} cy={62} w={144} num="x₁ + x₂ + … + xₙ" den="n" fontSize={12} color={C.text} />

        <Box x={14} y={104} w={330} h={60} stroke={C.emerald} fill={C.emeraldFill} />
        <text x={179} y={126} textAnchor="middle" fill={C.emerald} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Built-in Self-Check (Saves Q15 Marks!):
        </text>
        <text x={179} y={150} textAnchor="middle" fill={C.text} fontSize={12.5} fontWeight={700} fontFamily={F_MONO}>
          Σ(x − x̄) = 0  (Always sums to zero!) ✓
        </text>

        <Box x={14} y={176} w={330} h={86} stroke={C.amber} fill={C.panel} />
        <text x={179} y={196} textAnchor="middle" fill={C.amber} fontSize={12} fontWeight={700} fontFamily={F_SANS}>
          Frequency Table Mean:
        </text>
        <text x={156} y={226} textAnchor="end" fill={C.text} fontSize={13.5} fontWeight={700} fontFamily={F_MONO}>x̄ =</text>
        <Frac cx={196} cy={222} w={58} num="Σ(f · x)" den="Σf" fontSize={12} color={C.text} />
        <text x={179} y={254} textAnchor="middle" fill={C.muted} fontSize={11.5} fontFamily={F_SANS}>
          (Always divide by total frequency Σf!)
        </text>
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
