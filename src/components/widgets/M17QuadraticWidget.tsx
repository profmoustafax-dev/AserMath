import React, { useState, useEffect, useMemo } from 'react';
import { Check, ChevronDown, ChevronUp, Delete, Minus, Plus, RotateCcw } from 'lucide-react';
import type { Q17Spec, Q17Submission } from '../../engine/math/genQ17';
import type { FadeLevel } from '../../engine/math/types';
import { KatexMath } from '../common/KatexMath';

interface M17QuadraticWidgetProps {
  spec: Q17Spec;
  fadeLevel: FadeLevel;
  hermeticMode?: boolean;
  initialState?: Q17Submission;
  onStateChange?: (sub: Q17Submission) => void;
  onSubmit: (sub: Q17Submission) => void;
}

export function createEmptyQ17Submission(): Q17Submission {
  return {
    tableYsRaw: Array(7).fill(''),
    plottedPoints: [],
    vertexXRaw: '',
    vertexYRaw: '',
    axisXRaw: '',
    extremeType: '',
    extremeValRaw: '',
  };
}

/**
 * Fits a smooth quadratic y = A x^2 + B x + C through Aser's plotted points (via exact 3-point Lagrange
 * or least squares) so the drawn Bézier parabola reflects HIS exact plotted points!
 */
function buildParabolaPathFromPoints(
  pts: { x: number; y: number }[],
  mapX: (x: number) => number,
  mapY: (y: number) => number
): string | null {
  if (pts.length < 3) return null;
  const sorted = [...pts].sort((a, b) => a.x - b.x);
  // Fit quadratic through first, middle, last plotted points
  const p0 = sorted[0];
  const p1 = sorted[Math.floor(sorted.length / 2)];
  const p2 = sorted[sorted.length - 1];
  if (p0.x === p1.x || p1.x === p2.x || p0.x === p2.x) return null;

  const evalLagrange = (x: number): number => {
    const l0 = ((x - p1.x) * (x - p2.x)) / ((p0.x - p1.x) * (p0.x - p2.x));
    const l1 = ((x - p0.x) * (x - p2.x)) / ((p1.x - p0.x) * (p1.x - p2.x));
    const l2 = ((x - p0.x) * (x - p1.x)) / ((p2.x - p0.x) * (p2.x - p1.x));
    return p0.y * l0 + p1.y * l1 + p2.y * l2;
  };

  // Exact single quadratic Bézier curve for a parabola on [xStart, xEnd]:
  // Control point x_c = (xStart + xEnd) / 2, y_c = 2 * f(x_c) - (f(xStart) + f(xEnd)) / 2!
  const xStart = sorted[0].x;
  const xEnd = sorted[sorted.length - 1].x;
  const xMid = (xStart + xEnd) / 2;
  const yStart = evalLagrange(xStart);
  const yEnd = evalLagrange(xEnd);
  const yMid = evalLagrange(xMid);
  const yCtrl = 2 * yMid - (yStart + yEnd) / 2;

  return `M ${mapX(xStart).toFixed(1)} ${mapY(yStart).toFixed(1)} Q ${mapX(xMid).toFixed(1)} ${mapY(yCtrl).toFixed(1)} ${mapX(xEnd).toFixed(1)} ${mapY(yEnd).toFixed(1)}`;
}

export const M17QuadraticWidget: React.FC<M17QuadraticWidgetProps> = ({
  spec,
  fadeLevel,
  hermeticMode = false,
  initialState,
  onStateChange,
  onSubmit,
}) => {
  const [sub, setSub] = useState<Q17Submission>(() => {
    if (initialState) return initialState;
    const empty = createEmptyQ17Submission();
    // Worked-example fading: Level 3 pre-fills 3 symmetric table cells; Level 2 pre-fills 1 cell
    if (!hermeticMode && fadeLevel >= 3) {
      empty.tableYsRaw[0] = String(spec.ys[0]);
      empty.tableYsRaw[3] = String(spec.ys[3]);
      empty.tableYsRaw[6] = String(spec.ys[6]);
    } else if (!hermeticMode && fadeLevel === 2) {
      empty.tableYsRaw[3] = String(spec.ys[3]);
    }
    return empty;
  });

  const [activeTableIdx, setActiveTableIdx] = useState<number>(0);
  const [selectedGridX, setSelectedGridX] = useState<number>(spec.xs[3]);
  const [stepTab, setStepTab] = useState<'table' | 'graph' | 'vertex'>('table');

  useEffect(() => {
    onStateChange?.(sub);
  }, [sub, onStateChange]);

  const pressTableKey = (key: string) => {
    setSub((prev) => {
      const next = [...prev.tableYsRaw];
      const cur = next[activeTableIdx] ?? '';
      if (key === 'CLEAR') next[activeTableIdx] = '';
      else if (key === 'BACK') next[activeTableIdx] = cur.slice(0, -1);
      else if (key === '-') next[activeTableIdx] = cur.startsWith('-') ? cur.slice(1) : `-${cur}`;
      else if (cur.length < 4) next[activeTableIdx] = cur + key;
      return { ...prev, tableYsRaw: next };
    });
  };

  // Grid geometry: x in [-6, 6], y in [-9, 9]
  const W = 340;
  const H = 260;
  const padL = 26;
  const padR = 14;
  const padT = 14;
  const padB = 22;
  const xMin = -6;
  const xMax = 6;
  const yMin = -9;
  const yMax = 9;

  const mapX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const mapY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  const upsertPlotPoint = (x: number, y: number) => {
    const clampedY = Math.max(yMin, Math.min(yMax, Math.round(y)));
    setSelectedGridX(x);
    setSub((prev) => {
      const filtered = prev.plottedPoints.filter((p) => p.x !== x);
      return {
        ...prev,
        plottedPoints: [...filtered, { x, y: clampedY }].sort((a, b) => a.x - b.x),
      };
    });
  };

  const nudgeSelectedY = (delta: number) => {
    const existing = sub.plottedPoints.find((p) => p.x === selectedGridX);
    const curY = existing ? existing.y : 0;
    upsertPlotPoint(selectedGridX, curY + delta);
  };

  const handleSvgTap = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const rawX = xMin + ((px - padL) / (W - padL - padR)) * (xMax - xMin);
    const rawY = yMax - ((py - padT) / (H - padT - padB)) * (yMax - yMin);
    const snappedX = Math.max(spec.xs[0], Math.min(spec.xs[spec.xs.length - 1], Math.round(rawX)));
    const snappedY = Math.max(yMin, Math.min(yMax, Math.round(rawY)));
    upsertPlotPoint(snappedX, snappedY);
  };

  const bezierPath = useMemo(
    () => buildParabolaPathFromPoints(sub.plottedPoints, mapX, mapY),
    [sub.plottedPoints]
  );

  const selectedPt = sub.plottedPoints.find((p) => p.x === selectedGridX);

  return (
    <div className="space-y-4">
      {/* Function Header */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>
            Graph on [{spec.xs[0]}, {spec.xs[6]}] · {spec.form === 'vertex' ? 'Vertex Form' : 'Standard Form'}
          </span>
          <span className="font-mono-num text-sky-400">3.0 Marks</span>
        </div>
        <KatexMath latex={spec.formulaLatex} block />
      </div>

      {/* 3-Step Switcher */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'table', label: '1. Table (1m)' },
            { id: 'graph', label: '2. Plot (0.5m)' },
            { id: 'vertex', label: '3. Vertex (1.5m)' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setStepTab(t.id)}
            className={`min-h-[44px] rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              stepTab === t.id
                ? 'bg-sky-500 text-slate-950'
                : 'bg-[#1E293B] text-slate-300 border border-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* STEP 1: 7-Cell Table */}
      {stepTab === 'table' && (
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3 space-y-3">
          <div className="grid grid-cols-7 gap-1">
            {spec.xs.map((xVal, i) => (
              <div key={xVal} className="flex flex-col items-center gap-1">
                <div className="text-[11px] font-mono-num text-slate-400 font-semibold">{xVal}</div>
                <button
                  type="button"
                  onClick={() => setActiveTableIdx(i)}
                  className={`w-full min-h-[44px] rounded-lg font-mono-num text-sm font-semibold border transition-colors ${
                    activeTableIdx === i
                      ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                      : 'bg-slate-900 border-slate-700 text-slate-200'
                  }`}
                >
                  {sub.tableYsRaw[i] || <span className="text-slate-600">?</span>}
                </button>
              </div>
            ))}
          </div>

          {/* Numeric Keypad */}
          <div className="grid grid-cols-5 gap-1.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => pressTableKey(k)}
                className="min-h-[44px] rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-slate-100 font-mono-num text-base font-semibold active:scale-95 transition-transform"
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => pressTableKey('BACK')}
              className="min-h-[44px] rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center"
              aria-label="Backspace"
            >
              <Delete className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => pressTableKey('CLEAR')}
              className="min-h-[44px] rounded-lg bg-slate-800 border border-slate-700 text-amber-300 text-xs font-medium flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={() => setActiveTableIdx((i) => Math.min(6, i + 1))}
              className="min-h-[44px] col-span-2 rounded-lg bg-slate-800 border border-slate-600 text-sky-300 text-xs font-semibold"
            >
              Next Cell →
            </button>
          </div>

          <button
            type="button"
            onClick={() => setStepTab('graph')}
            className="w-full min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
          >
            Next: Plot Points on Grid
          </button>
        </div>
      )}

      {/* STEP 2: Tap-to-Plot Integer Snap-Grid + ±1 Nudgers + Exact Quadratic Bézier */}
      {stepTab === 'graph' && (
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tap grid to plot all 7 points (or use ±1 nudgers)</span>
            <span className="font-mono-num text-sky-300">{sub.plottedPoints.length}/7 plotted</span>
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            onClick={handleSvgTap}
            className="w-full rounded-lg bg-[#0B1221] border border-slate-700 cursor-crosshair touch-manipulation"
            role="img"
            aria-label="Interactive integer coordinate snap grid from x=-6..6 and y=-9..9"
          >
            {/* Vertical grid lines */}
            {Array.from({ length: xMax - xMin + 1 }, (_, i) => xMin + i).map((gx) => (
              <g key={`vx-${gx}`}>
                <line
                  x1={mapX(gx)}
                  y1={padT}
                  x2={mapX(gx)}
                  y2={H - padB}
                  stroke={gx === 0 ? '#64748B' : gx === selectedGridX ? 'rgba(56,189,248,0.28)' : '#1E293B'}
                  strokeWidth={gx === 0 ? 1.6 : 1}
                />
                {gx % 2 === 0 && (
                  <text
                    x={mapX(gx)}
                    y={H - 6}
                    fill="#94A3B8"
                    fontSize="9.5"
                    textAnchor="middle"
                    className="font-mono-num"
                  >
                    {gx}
                  </text>
                )}
              </g>
            ))}

            {/* Horizontal grid lines */}
            {Array.from({ length: yMax - yMin + 1 }, (_, i) => yMin + i).map((gy) => (
              <g key={`hy-${gy}`}>
                <line
                  x1={padL}
                  y1={mapY(gy)}
                  x2={W - padR}
                  y2={mapY(gy)}
                  stroke={gy === 0 ? '#64748B' : '#1E293B'}
                  strokeWidth={gy === 0 ? 1.6 : 1}
                />
                {gy % 3 === 0 && (
                  <text
                    x={13}
                    y={mapY(gy) + 3}
                    fill="#94A3B8"
                    fontSize="9.5"
                    textAnchor="middle"
                    className="font-mono-num"
                  >
                    {gy}
                  </text>
                )}
              </g>
            ))}

            {/* Exact Quadratic Bézier Parabola drawn through Aser's submitted points */}
            {bezierPath && (
              <path
                d={bezierPath}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            )}

            {/* Plotted Points */}
            {sub.plottedPoints.map((pt) => (
              <g key={`pt-${pt.x}`}>
                <circle
                  cx={mapX(pt.x)}
                  cy={mapY(pt.y)}
                  r={pt.x === selectedGridX ? 6 : 4.8}
                  fill={pt.x === selectedGridX ? '#F59E0B' : '#10B981'}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </svg>

          {/* Column selector + ±1 Nudgers (WCAG 2.2 2.5.7 zero drag-only!) */}
          <div className="space-y-2">
            <div className="grid grid-cols-7 gap-1">
              {spec.xs.map((xVal) => {
                const pt = sub.plottedPoints.find((p) => p.x === xVal);
                return (
                  <button
                    key={xVal}
                    type="button"
                    onClick={() => setSelectedGridX(xVal)}
                    className={`min-h-[44px] rounded-lg border text-xs font-mono-num flex flex-col items-center justify-center ${
                      selectedGridX === xVal
                        ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                  >
                    <span>x={xVal}</span>
                    <span className="text-[10px] text-emerald-400">{pt ? pt.y : '—'}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900 border border-slate-700 p-2">
              <div className="text-xs font-mono-num text-slate-300">
                Point at x = {selectedGridX}:{' '}
                <strong className="text-amber-300">
                  ({selectedGridX}, {selectedPt ? selectedPt.y : '?'})
                </strong>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => nudgeSelectedY(-1)}
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-slate-800 border border-slate-600 text-slate-100 flex items-center justify-center gap-0.5 text-xs font-semibold"
                  aria-label="Decrease y by 1"
                >
                  <Minus className="w-3.5 h-3.5" />1
                </button>
                <button
                  type="button"
                  onClick={() => nudgeSelectedY(1)}
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-slate-800 border border-slate-600 text-slate-100 flex items-center justify-center gap-0.5 text-xs font-semibold"
                  aria-label="Increase y by 1"
                >
                  <Plus className="w-3.5 h-3.5" />1
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStepTab('table')}
              className="min-h-[48px] px-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStepTab('vertex')}
              className="flex-1 min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
            >
              Next: Vertex &amp; Max/Min
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Vertex (h, k), Axis x = h, [Min | Max] + Value */}
      {stepTab === 'vertex' && (
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-4">
          {/* Vertex (h, k) */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-slate-200 font-medium">Vertex (h, k)</span>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-mono-num">(</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="h"
                value={sub.vertexXRaw}
                onChange={(e) => setSub((p) => ({ ...p, vertexXRaw: e.target.value }))}
                className="w-16 min-h-[44px] rounded-lg bg-slate-900 border border-slate-600 focus:border-sky-400 text-center font-mono-num text-sm text-slate-100 outline-none"
              />
              <span className="text-slate-400 font-mono-num">,</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="k"
                value={sub.vertexYRaw}
                onChange={(e) => setSub((p) => ({ ...p, vertexYRaw: e.target.value }))}
                className="w-16 min-h-[44px] rounded-lg bg-slate-900 border border-slate-600 focus:border-sky-400 text-center font-mono-num text-sm text-slate-100 outline-none"
              />
              <span className="text-slate-400 font-mono-num">)</span>
            </div>
          </div>

          {/* Axis of symmetry */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-slate-200 font-medium">Axis of Symmetry</span>
            <div className="flex items-center gap-2">
              <span className="font-mono-num text-sm text-slate-300">x =</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="h"
                value={sub.axisXRaw}
                onChange={(e) => setSub((p) => ({ ...p, axisXRaw: e.target.value }))}
                className="w-20 min-h-[44px] rounded-lg bg-slate-900 border border-slate-600 focus:border-sky-400 text-center font-mono-num text-sm text-slate-100 outline-none"
              />
            </div>
          </div>

          {/* Max / Min Polarity + Value */}
          <div className="space-y-2">
            <span className="text-sm text-slate-200 font-medium block">Extreme Value</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSub((p) => ({ ...p, extremeType: 'min' }))}
                className={`min-h-[44px] rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  sub.extremeType === 'min'
                    ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                <ChevronDown className="w-4 h-4" />
                Minimum Value
              </button>
              <button
                type="button"
                onClick={() => setSub((p) => ({ ...p, extremeType: 'max' }))}
                className={`min-h-[44px] rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  sub.extremeType === 'max'
                    ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                <ChevronUp className="w-4 h-4" />
                Maximum Value
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs text-slate-400">Extreme y-value =</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="k"
                value={sub.extremeValRaw}
                onChange={(e) => setSub((p) => ({ ...p, extremeValRaw: e.target.value }))}
                className="w-28 min-h-[44px] rounded-lg bg-slate-900 border border-slate-600 focus:border-sky-400 text-center font-mono-num text-sm text-slate-100 outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setStepTab('graph')}
              className="min-h-[48px] px-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => onSubmit(sub)}
              className="flex-1 min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Check className="w-4 h-4" />
              Check Step
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
