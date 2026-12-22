import React, { useState, useEffect } from 'react';
import { Check, Delete, RotateCcw } from 'lucide-react';
import type { Q15Spec, Q15Submission } from '../../engine/math/genQ15';
import { parseNumericInput } from '../../engine/math/prng';
import type { FadeLevel } from '../../engine/math/types';
import { KatexMath } from '../common/KatexMath';

interface M15StdDevWidgetProps {
  spec: Q15Spec;
  fadeLevel: FadeLevel;
  hermeticMode?: boolean;
  initialState?: Q15Submission;
  onStateChange?: (sub: Q15Submission) => void;
  onSubmit: (sub: Q15Submission) => void;
}

type CellTarget =
  | { kind: 'mean' }
  | { kind: 'dev'; idx: number }
  | { kind: 'sq'; idx: number }
  | { kind: 'sum' }
  | { kind: 'sigma' };

export function createEmptyQ15Submission(n: number): Q15Submission {
  return {
    meanRaw: '',
    deviationsRaw: Array(n).fill(''),
    squaredRaw: Array(n).fill(''),
    sumSquaredRaw: '',
    sigmaRaw: '',
  };
}

export const M15StdDevWidget: React.FC<M15StdDevWidgetProps> = ({
  spec,
  fadeLevel,
  hermeticMode = false,
  initialState,
  onStateChange,
  onSubmit,
}) => {
  const n = spec.values.length;

  const [sub, setSub] = useState<Q15Submission>(() => {
    if (initialState) return initialState;
    const empty = createEmptyQ15Submission(n);
    // Worked-example fading: Level 3 pre-fills row 0 + mean; Level 2 pre-fills row 0 only; Level 1/0 blank
    if (!hermeticMode && fadeLevel >= 3) {
      empty.meanRaw = String(spec.mean);
      empty.deviationsRaw[0] = String(spec.deviations[0]);
      empty.squaredRaw[0] = String(spec.squaredDeviations[0]);
    } else if (!hermeticMode && fadeLevel === 2) {
      empty.deviationsRaw[0] = String(spec.deviations[0]);
      empty.squaredRaw[0] = String(spec.squaredDeviations[0]);
    }
    return empty;
  });

  const [active, setActive] = useState<CellTarget>({ kind: 'mean' });

  useEffect(() => {
    onStateChange?.(sub);
  }, [sub, onStateChange]);

  const applyKey = (key: string) => {
    setSub((prev) => {
      const next = {
        ...prev,
        deviationsRaw: [...prev.deviationsRaw],
        squaredRaw: [...prev.squaredRaw],
      };

      const mutate = (cur: string): string => {
        if (key === 'CLEAR') return '';
        if (key === 'BACK') return cur.slice(0, -1);
        if (key === '-') {
          if (cur.startsWith('-')) return cur.slice(1);
          return `-${cur}`;
        }
        if (key === '.' && cur.includes('.')) return cur;
        if (cur.length >= 6) return cur;
        return cur + key;
      };

      if (active.kind === 'mean') next.meanRaw = mutate(prev.meanRaw);
      else if (active.kind === 'dev') next.deviationsRaw[active.idx] = mutate(prev.deviationsRaw[active.idx] ?? '');
      else if (active.kind === 'sq') next.squaredRaw[active.idx] = mutate(prev.squaredRaw[active.idx] ?? '');
      else if (active.kind === 'sum') next.sumSquaredRaw = mutate(prev.sumSquaredRaw);
      else if (active.kind === 'sigma') next.sigmaRaw = mutate(prev.sigmaRaw);

      return next;
    });
  };

  // Optional zero-sum sanity check indicator (hidden in hermetic mode)
  const devNums = sub.deviationsRaw.map((r) => parseNumericInput(r));
  const allDevsFilled = devNums.every((v) => v !== null);
  const devSum = allDevsFilled ? devNums.reduce((a, b) => (a ?? 0) + (b ?? 0), 0) : null;

  const isSelected = (t: CellTarget): boolean => {
    if (t.kind !== active.kind) return false;
    if (t.kind === 'dev' && active.kind === 'dev') return t.idx === active.idx;
    if (t.kind === 'sq' && active.kind === 'sq') return t.idx === active.idx;
    return true;
  };

  return (
    <div className="space-y-4">
      {/* Problem Prompt */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-2">
          <span>Find the arithmetic mean and standard deviation (σ)</span>
          <span className="font-mono-num text-sky-400">3.0 Marks</span>
        </div>
        <div className="text-sm text-slate-200 mb-2">Values ({n} items):</div>
        <div className="flex flex-wrap gap-2">
          {spec.values.map((v, i) => (
            <span
              key={i}
              className="font-mono-num text-base font-semibold text-slate-100 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5"
            >
              {v}
            </span>
          ))}
        </div>
      </div>

      {/* Mean Header Bar */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-200">
          <KatexMath latex={`\\bar{x} = \\frac{\\Sigma x}{${n}} =`} />
        </div>
        <button
          type="button"
          onClick={() => setActive({ kind: 'mean' })}
          className={`min-h-[44px] min-w-[96px] px-3 rounded-lg font-mono-num text-base font-semibold border transition-colors ${
            isSelected({ kind: 'mean' })
              ? 'bg-sky-500/20 border-sky-400 text-sky-100'
              : 'bg-slate-900 border-slate-700 text-slate-200'
          }`}
        >
          {sub.meanRaw || <span className="text-slate-500 text-xs">Tap x̄</span>}
        </button>
      </div>

      {/* Zero-Horizontal-Scroll 3-Col Table (total width <= 342px on 390px phone!) */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 overflow-hidden">
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="bg-slate-900/90 border-b border-slate-700 text-xs text-slate-300">
              <th className="w-[70px] py-2.5 text-center font-semibold">
                <KatexMath latex="x" />
              </th>
              <th className="w-[130px] py-2.5 text-center font-semibold border-x border-slate-700/70">
                <KatexMath latex="x - \bar{x}" />
              </th>
              <th className="py-2.5 text-center font-semibold">
                <KatexMath latex="(x - \bar{x})^2" />
              </th>
            </tr>
          </thead>
          <tbody>
            {spec.values.map((val, idx) => (
              <tr key={idx} className="border-b border-slate-700/60">
                <td className="py-1.5 text-center font-mono-num text-sm font-semibold text-slate-200">
                  {val}
                </td>
                <td className="p-1.5 border-x border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => setActive({ kind: 'dev', idx })}
                    className={`w-full min-h-[44px] rounded-lg font-mono-num text-sm font-semibold border transition-colors ${
                      isSelected({ kind: 'dev', idx })
                        ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                        : 'bg-slate-900 border-slate-700 text-slate-200'
                    }`}
                  >
                    {sub.deviationsRaw[idx] || <span className="text-slate-600">—</span>}
                  </button>
                </td>
                <td className="p-1.5">
                  <button
                    type="button"
                    onClick={() => setActive({ kind: 'sq', idx })}
                    className={`w-full min-h-[44px] rounded-lg font-mono-num text-sm font-semibold border transition-colors ${
                      isSelected({ kind: 'sq', idx })
                        ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                        : 'bg-slate-900 border-slate-700 text-slate-200'
                    }`}
                  >
                    {sub.squaredRaw[idx] || <span className="text-slate-600">—</span>}
                  </button>
                </td>
              </tr>
            ))}
            {/* Total Row */}
            <tr className="bg-slate-900/70">
              <td className="py-2 text-center text-xs font-semibold text-slate-300">Total</td>
              <td className="py-2 text-center border-x border-slate-700/70 font-mono-num text-xs text-slate-400">
                {!hermeticMode && allDevsFilled ? (
                  <span className={devSum === 0 ? 'text-emerald-400' : 'text-amber-400'}>
                    Σ = {devSum}
                  </span>
                ) : (
                  '—'
                )}
              </td>
              <td className="p-1.5">
                <button
                  type="button"
                  onClick={() => setActive({ kind: 'sum' })}
                  className={`w-full min-h-[44px] rounded-lg font-mono-num text-sm font-semibold border transition-colors ${
                    isSelected({ kind: 'sum' })
                      ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                      : 'bg-slate-900 border-slate-700 text-slate-200'
                  }`}
                >
                  {sub.sumSquaredRaw || <span className="text-slate-500 text-xs">Tap Σ</span>}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Final Sigma Footer */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-200">
          <KatexMath latex={`\\sigma = \\sqrt{\\frac{\\Sigma (x-\\bar{x})^2}{${n}}} =`} />
        </div>
        <button
          type="button"
          onClick={() => setActive({ kind: 'sigma' })}
          className={`min-h-[44px] min-w-[96px] px-3 rounded-lg font-mono-num text-base font-semibold border transition-colors ${
            isSelected({ kind: 'sigma' })
              ? 'bg-sky-500/20 border-sky-400 text-sky-100'
              : 'bg-slate-900 border-slate-700 text-slate-200'
          }`}
        >
          {sub.sigmaRaw || <span className="text-slate-500 text-xs">Tap σ</span>}
        </button>
      </div>

      {/* Compact Numeric Keypad (Zero iOS keyboard jump, >= 44px keys) */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3 space-y-2">
        <div className="grid grid-cols-5 gap-1.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '.'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => applyKey(k)}
              className="min-h-[44px] rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-slate-100 font-mono-num text-base font-semibold active:scale-95 transition-transform"
            >
              {k}
            </button>
          ))}
          <button
            type="button"
            onClick={() => applyKey('BACK')}
            className="min-h-[44px] rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center"
            aria-label="Backspace"
          >
            <Delete className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => applyKey('CLEAR')}
            className="min-h-[44px] col-span-2 rounded-lg bg-slate-800 border border-slate-700 text-amber-300 flex items-center justify-center gap-1 text-xs font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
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
    </div>
  );
};
