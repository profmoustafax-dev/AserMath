import React, { useState, useEffect } from 'react';
import { ArrowDown, ArrowUp, Check, ChevronDown, ChevronUp, Maximize2, Plus, Trash2, X } from 'lucide-react';
import {
  Q16_PROPORTION_OPTIONS,
  Q16_REASON_OPTIONS,
  Q16_STATEMENT_OPTIONS,
  type Point2D,
  type ProofLine,
  type ProofSubmission,
  type Q16Spec,
} from '../../engine/math/genQ16';
import type { FadeLevel } from '../../engine/math/types';
import { KatexMath } from '../common/KatexMath';

interface M16ProofWidgetProps {
  spec: Q16Spec;
  fadeLevel: FadeLevel;
  hermeticMode?: boolean;
  initialState?: ProofSubmission;
  onStateChange?: (sub: ProofSubmission) => void;
  onSubmit: (sub: ProofSubmission) => void;
}

export function createEmptyProofSubmission(): ProofSubmission {
  return {
    lines: [],
    proportionChoiceId: '',
    subNumLeft: '',
    subDenLeft: '',
    subNumRight: '',
    ecRaw: '',
  };
}

function midPoint(p1: Point2D, p2: Point2D): Point2D {
  return { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
}

function offsetLabelAwayFrom(p1: Point2D, p2: Point2D, awayFrom: Point2D, distPx: number): Point2D {
  const m = midPoint(p1, p2);
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  // Choose normal direction pointing away from reference point (e.g., E or centroid)
  const dot = nx * (m.x - awayFrom.x) + ny * (m.y - awayFrom.y);
  const sign = dot >= 0 ? 1 : -1;
  return { x: m.x + sign * nx * distPx, y: m.y + sign * ny * distPx };
}

function buildParallelChevron(p1: Point2D, p2: Point2D, size = 5.5): string {
  const m = midPoint(p1, p2);
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const tipX = m.x + ux * (size * 0.6);
  const tipY = m.y + uy * (size * 0.6);
  const leftX = m.x - ux * (size * 0.7) + nx * (size * 0.75);
  const leftY = m.y - uy * (size * 0.7) + ny * (size * 0.75);
  const rightX = m.x - ux * (size * 0.7) - nx * (size * 0.75);
  const rightY = m.y - uy * (size * 0.7) - ny * (size * 0.75);
  return `${leftX.toFixed(1)},${leftY.toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}`;
}

function vertexLabelOffset(p: Point2D, cx: number, cy: number, distPx: number): Point2D {
  const dx = p.x - cx;
  const dy = p.y - cy;
  const len = Math.hypot(dx, dy) || 1;
  return { x: p.x + (dx / len) * distPx, y: p.y + (dy / len) * distPx };
}

const BowtieSvg: React.FC<{
  spec: Q16Spec;
  highlightKey: 'ALT_A' | 'ALT_B' | 'VOP_E' | 'SIM_OK' | 'SIM_BAD' | null;
  large?: boolean;
}> = ({ spec, highlightKey, large = false }) => {
  const { A, B, C, D, E, width, height } = spec.svg;

  const lblA = vertexLabelOffset(A, E.x, E.y, 16);
  const lblB = vertexLabelOffset(B, E.x, E.y, 16);
  const lblC = vertexLabelOffset(C, E.x, E.y, 16);
  const lblD = vertexLabelOffset(D, E.x, E.y, 16);
  const lblE = { x: E.x, y: E.y - 14 };

  const lblAB = offsetLabelAwayFrom(A, B, E, 18);
  const lblCD = offsetLabelAwayFrom(D, C, E, 18);
  const lblAE = offsetLabelAwayFrom(A, E, B, 14);
  const lblEC = offsetLabelAwayFrom(E, C, D, 15);

  // AB direction is (B - A); DC direction is (C - D) = +(q/p)(B - A) -> exact same direction vector!
  const chevAB = buildParallelChevron(A, B);
  const chevDC = buildParallelChevron(D, C);

  const highlightTri = highlightKey === 'SIM_OK' || highlightKey === 'SIM_BAD';

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`w-full ${large ? 'max-h-[70vh]' : 'max-h-[196px]'} select-none`}
      role="img"
      aria-label="Parallel-line similar triangles diagram AB parallel to DC intersecting at E"
    >
      {/* Subtle blueprint grid */}
      <defs>
        <pattern id="q16-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill="#0B1221" rx="8" />
      <rect width={width} height={height} fill="url(#q16-grid)" rx="8" />

      {/* Highlight triangles when similarity statement is active */}
      {highlightTri && (
        <>
          <polygon
            points={`${A.x},${A.y} ${B.x},${B.y} ${E.x},${E.y}`}
            fill="rgba(56, 189, 248, 0.16)"
            stroke="#38BDF8"
            strokeWidth="1.5"
          />
          <polygon
            points={`${C.x},${C.y} ${D.x},${D.y} ${E.x},${E.y}`}
            fill={highlightKey === 'SIM_BAD' ? 'rgba(245, 158, 11, 0.18)' : 'rgba(16, 185, 129, 0.16)'}
            stroke={highlightKey === 'SIM_BAD' ? '#F59E0B' : '#10B981'}
            strokeWidth="1.5"
          />
        </>
      )}

      {/* Transversals AC and BD */}
      <line x1={A.x} y1={A.y} x2={C.x} y2={C.y} stroke="#94A3B8" strokeWidth="2" />
      <line x1={B.x} y1={B.y} x2={D.x} y2={D.y} stroke="#94A3B8" strokeWidth="2" />

      {/* Parallel sides AB and DC highlighted in Sky Cyan */}
      <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#38BDF8" strokeWidth="2.6" />
      <line x1={C.x} y1={C.y} x2={D.x} y2={D.y} stroke="#38BDF8" strokeWidth="2.6" />

      {/* Parallel tick chevrons aligned along exact unit vectors of AB and DC */}
      <polyline points={chevAB} fill="none" stroke="#38BDF8" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={chevDC} fill="none" stroke="#38BDF8" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />

      {/* Dynamic Angle Highlights triggered by tapping Proof Blocks! */}
      {highlightKey === 'ALT_A' && (
        <>
          <circle cx={A.x} cy={A.y} r="13" fill="rgba(56, 189, 248, 0.25)" stroke="#38BDF8" strokeWidth="2" />
          <circle cx={C.x} cy={C.y} r="13" fill="rgba(56, 189, 248, 0.25)" stroke="#38BDF8" strokeWidth="2" />
        </>
      )}
      {highlightKey === 'ALT_B' && (
        <>
          <circle cx={B.x} cy={B.y} r="13" fill="rgba(16, 185, 129, 0.25)" stroke="#10B981" strokeWidth="2" />
          <circle cx={D.x} cy={D.y} r="13" fill="rgba(16, 185, 129, 0.25)" stroke="#10B981" strokeWidth="2" />
        </>
      )}
      {highlightKey === 'VOP_E' && (
        <circle cx={E.x} cy={E.y} r="16" fill="rgba(245, 158, 11, 0.22)" stroke="#F59E0B" strokeWidth="2" />
      )}

      {/* Vertices */}
      {[A, B, C, D, E].map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r="3.2" fill="#F8FAFC" />
      ))}

      {/* Vertex Labels */}
      <text x={lblA.x} y={lblA.y} fill="#F8FAFC" fontSize="13" fontWeight="700" textAnchor="middle" dominantBaseline="middle">A</text>
      <text x={lblB.x} y={lblB.y} fill="#F8FAFC" fontSize="13" fontWeight="700" textAnchor="middle" dominantBaseline="middle">B</text>
      <text x={lblC.x} y={lblC.y} fill="#F8FAFC" fontSize="13" fontWeight="700" textAnchor="middle" dominantBaseline="middle">C</text>
      <text x={lblD.x} y={lblD.y} fill="#F8FAFC" fontSize="13" fontWeight="700" textAnchor="middle" dominantBaseline="middle">D</text>
      <text x={lblE.x} y={lblE.y} fill="#38BDF8" fontSize="13" fontWeight="700" textAnchor="middle" dominantBaseline="middle">E</text>

      {/* Given Side Lengths */}
      <text x={lblAB.x} y={lblAB.y} fill="#7DD3FC" fontSize="11.5" fontWeight="600" textAnchor="middle" className="font-mono-num">
        {spec.ab} cm
      </text>
      <text x={lblCD.x} y={lblCD.y} fill="#7DD3FC" fontSize="11.5" fontWeight="600" textAnchor="middle" className="font-mono-num">
        {spec.cd} cm
      </text>
      <text x={lblAE.x} y={lblAE.y} fill="#E2E8F0" fontSize="11.5" fontWeight="600" textAnchor="middle" className="font-mono-num">
        {spec.ae} cm
      </text>
      <text x={lblEC.x} y={lblEC.y} fill="#F59E0B" fontSize="12" fontWeight="700" textAnchor="middle" className="font-mono-num">
        EC = ?
      </text>
    </svg>
  );
};

export const M16ProofWidget: React.FC<M16ProofWidgetProps> = ({
  spec,
  fadeLevel,
  hermeticMode = false,
  initialState,
  onStateChange,
  onSubmit,
}) => {
  const [sub, setSub] = useState<ProofSubmission>(() => {
    if (initialState) return initialState;
    const empty = createEmptyProofSubmission();
    if (!hermeticMode && fadeLevel >= 3) {
      empty.lines = [
        { id: 'fade-1', statementId: 'ANG_BAE_DCE', reasonId: 'ALT_INT' },
      ];
    }
    return empty;
  });

  const [draftStmt, setDraftStmt] = useState<string>('');
  const [draftReason, setDraftReason] = useState<string>('');
  const [highlightKey, setHighlightKey] = useState<
    'ALT_A' | 'ALT_B' | 'VOP_E' | 'SIM_OK' | 'SIM_BAD' | null
  >(null);
  const [diagramCollapsed, setDiagramCollapsed] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    onStateChange?.(sub);
  }, [sub, onStateChange]);

  const addProofLine = () => {
    if (!draftStmt || !draftReason) return;
    setSub((prev) => ({
      ...prev,
      lines: [
        ...prev.lines,
        { id: `line-${Date.now()}-${Math.random()}`, statementId: draftStmt, reasonId: draftReason },
      ],
    }));
    setDraftStmt('');
    setDraftReason('');
  };

  const moveLine = (idx: number, dir: -1 | 1) => {
    setSub((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.lines.length) return prev;
      const copy = [...prev.lines];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return { ...prev, lines: copy };
    });
  };

  const removeLine = (id: string) => {
    setSub((prev) => ({ ...prev, lines: prev.lines.filter((l) => l.id !== id) }));
  };

  return (
    <div className="space-y-4">
      {/* Sticky Collapsible Diagram (<= 220px height) with non-overlapping top-right Zoom */}
      <div className="sticky top-14 z-20 rounded-xl bg-[#1E293B]/95 backdrop-blur-md border border-slate-700/80 p-2.5">
        <div className="flex items-center justify-between gap-2 mb-1.5 px-1">
          <div className="text-xs text-slate-300 truncate">
            <KatexMath latex="AB \parallel DC,\; AC \cap BD = \{E\}" />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-sky-300 flex items-center gap-1 hover:border-sky-400"
              aria-label="Zoom diagram"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Zoom
            </button>
            <button
              type="button"
              onClick={() => setDiagramCollapsed((c) => !c)}
              className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center"
              aria-label={diagramCollapsed ? 'Expand diagram' : 'Collapse diagram'}
            >
              {diagramCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>
        {!diagramCollapsed && <BowtieSvg spec={spec} highlightKey={highlightKey} />}
      </div>

      {/* Problem Goal */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 text-sm text-slate-200 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>(1) Prove △ABE ∼ △CDE · (2) Find length EC</span>
          <span className="font-mono-num text-sky-400">3.0 Marks</span>
        </div>
        <p className="text-xs text-slate-400">
          Given: AB = {spec.ab} cm, CD = {spec.cd} cm, AE = {spec.ae} cm. Tap any statement to highlight its angles on the figure.
        </p>
      </div>

      {/* PART 1: Two-Slot [Statement] | [Reason] Proof Blocks Builder (Zero Drag-Only!) */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-slate-200">Part 1: Formal Proof Blocks</span>
          <span className="font-mono-num">1.5m (3 × 0.5m)</span>
        </div>

        {/* Assembled Proof Lines */}
        <div className="space-y-2">
          {sub.lines.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-700 p-3 text-xs text-slate-500 text-center">
              Build your proof below: tap a Statement + Reason, then tap Add Step.
            </div>
          ) : (
            sub.lines.map((line, idx) => {
              const sObj = Q16_STATEMENT_OPTIONS.find((o) => o.id === line.statementId);
              const rObj = Q16_REASON_OPTIONS.find((o) => o.id === line.reasonId);
              return (
                <div
                  key={line.id}
                  onClick={() => sObj && setHighlightKey(sObj.highlightKey)}
                  className="rounded-lg bg-slate-900 border border-slate-700 p-2.5 flex items-center justify-between gap-2 cursor-pointer hover:border-sky-500/50"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-xs font-mono-num text-slate-500">Step {idx + 1}</div>
                    <div className="text-sm text-slate-100">
                      {sObj ? <KatexMath latex={sObj.latex} /> : line.statementId}
                    </div>
                    <div className="text-xs text-sky-300">{rObj?.labelEn ?? line.reasonId}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveLine(idx, -1);
                      }}
                      disabled={idx === 0}
                      className="min-h-[40px] min-w-[36px] rounded-md bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-30 flex items-center justify-center"
                      aria-label="Move step up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveLine(idx, 1);
                      }}
                      disabled={idx === sub.lines.length - 1}
                      className="min-h-[40px] min-w-[36px] rounded-md bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-30 flex items-center justify-center"
                      aria-label="Move step down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeLine(line.id);
                      }}
                      className="min-h-[40px] min-w-[36px] rounded-md bg-slate-800 border border-slate-700 text-amber-400 flex items-center justify-center"
                      aria-label="Delete step"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Statement Picker */}
        <div className="space-y-1.5 pt-1">
          <div className="text-xs text-slate-400">1. Choose Statement (lights up figure):</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {Q16_STATEMENT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setDraftStmt(opt.id);
                  setHighlightKey(opt.highlightKey);
                }}
                className={`min-h-[44px] px-3 py-2 rounded-lg border text-left text-xs transition-colors flex items-center justify-between ${
                  draftStmt === opt.id
                    ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
              >
                <KatexMath latex={opt.latex} />
              </button>
            ))}
          </div>
        </div>

        {/* Reason Picker */}
        <div className="space-y-1.5">
          <div className="text-xs text-slate-400">2. Choose Reason:</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {Q16_REASON_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDraftReason(opt.id)}
                className={`min-h-[44px] px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors ${
                  draftReason === opt.id
                    ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {opt.labelEn}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={!draftStmt || !draftReason}
          onClick={addProofLine}
          className="w-full min-h-[44px] rounded-lg bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Proof Step
        </button>
      </div>

      {/* PART 2: Proportion, Substitution & EC */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-slate-200">Part 2: Proportion &amp; Calculate EC</span>
          <span className="font-mono-num">1.5m (3 × 0.5m)</span>
        </div>

        {/* Proportion Selector */}
        <div className="grid grid-cols-2 gap-2">
          {Q16_PROPORTION_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSub((prev) => ({ ...prev, proportionChoiceId: opt.id }))}
              className={`min-h-[52px] rounded-lg border flex items-center justify-center p-2 transition-colors ${
                sub.proportionChoiceId === opt.id
                  ? 'bg-sky-500/20 border-sky-400'
                  : 'bg-slate-900 border-slate-700 hover:border-slate-500'
              }`}
            >
              <KatexMath latex={opt.latex} />
            </button>
          ))}
        </div>

        {/* Substitution Slots */}
        <div className="rounded-lg bg-slate-900/80 border border-slate-700 p-3">
          <div className="text-xs text-slate-400 mb-2">Substitute given lengths:</div>
          <div className="flex items-center justify-center gap-3">
            <div className="flex flex-col items-center gap-1">
              <input
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="AB"
                value={sub.subNumLeft}
                onChange={(e) => setSub((p) => ({ ...p, subNumLeft: e.target.value }))}
                className="w-20 min-h-[44px] rounded-lg bg-slate-800 border border-slate-600 focus:border-sky-400 text-center font-mono-num text-base text-slate-100 outline-none"
              />
              <div className="w-20 h-0.5 bg-slate-500" />
              <input
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="CD"
                value={sub.subDenLeft}
                onChange={(e) => setSub((p) => ({ ...p, subDenLeft: e.target.value }))}
                className="w-20 min-h-[44px] rounded-lg bg-slate-800 border border-slate-600 focus:border-sky-400 text-center font-mono-num text-base text-slate-100 outline-none"
              />
            </div>
            <span className="text-lg font-bold text-slate-400">=</span>
            <div className="flex flex-col items-center gap-1">
              <input
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="AE"
                value={sub.subNumRight}
                onChange={(e) => setSub((p) => ({ ...p, subNumRight: e.target.value }))}
                className="w-20 min-h-[44px] rounded-lg bg-slate-800 border border-slate-600 focus:border-sky-400 text-center font-mono-num text-base text-slate-100 outline-none"
              />
              <div className="w-20 h-0.5 bg-slate-500" />
              <div className="w-20 min-h-[44px] rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center font-mono-num text-sm text-amber-300 font-semibold">
                EC
              </div>
            </div>
          </div>
        </div>

        {/* Final EC Answer */}
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="q16-ec-input" className="text-sm font-medium text-slate-200">
            Final Length <span className="font-mono-num text-amber-300">EC</span> (cm):
          </label>
          <input
            id="q16-ec-input"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="e.g. 5"
            value={sub.ecRaw}
            onChange={(e) => setSub((p) => ({ ...p, ecRaw: e.target.value }))}
            className="w-32 min-h-[48px] rounded-lg bg-slate-900 border border-slate-600 focus:border-sky-400 text-center font-mono-num text-base font-semibold text-slate-100 outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => onSubmit(sub)}
          className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Check className="w-4 h-4" />
          Check Step
        </button>
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-[#1E293B] border border-slate-700 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-100">Diagram Zoom — AB ∥ DC</span>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center"
                aria-label="Close zoom"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <BowtieSvg spec={spec} highlightKey={highlightKey} large />
          </div>
        </div>
      )}
    </div>
  );
};
