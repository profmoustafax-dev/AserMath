import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Check, Delete, RotateCcw, Scissors } from 'lucide-react';
import type { Q13Spec, Q13Submission } from '../../engine/math/genQ13';
import { formatLinearFactor } from '../../engine/math/prng';
import type { FadeLevel } from '../../engine/math/types';
import { KatexMath } from '../common/KatexMath';

interface M13RationalWidgetProps {
  spec: Q13Spec;
  fadeLevel: FadeLevel;
  hermeticMode?: boolean;
  initialState?: Q13Submission;
  onStateChange?: (sub: Q13Submission) => void;
  onSubmit: (sub: Q13Submission) => void;
}

type PolySlot = 'n1' | 'd1' | 'n2' | 'd2';

export function createEmptyQ13Submission(): Q13Submission {
  return {
    n1Roots: [null, null],
    d1Roots: [null, null],
    n2Roots: [null, null],
    d2Roots: [null, null],
    selectedDomainExcluded: [],
    flippedSecond: false,
    cancelledCommonRoots: [],
    simplestNumRaw: '',
    simplestDenRaw: '',
  };
}

export const M13RationalWidget: React.FC<M13RationalWidgetProps> = ({
  spec,
  fadeLevel,
  hermeticMode = false,
  initialState,
  onStateChange,
  onSubmit,
}) => {
  const [sub, setSub] = useState<Q13Submission>(() => {
    if (initialState) return initialState;
    const empty = createEmptyQ13Submission();
    // Worked-example fading (Level 3 pre-fills N1 & D1; Level 2 pre-fills N1 only; Level 1/0 blank)
    if (!hermeticMode && fadeLevel >= 3) {
      empty.n1Roots = [...spec.n1Factors];
      empty.d1Roots = [...spec.d1Factors];
    } else if (!hermeticMode && fadeLevel === 2) {
      empty.n1Roots = [...spec.n1Factors];
    }
    return empty;
  });

  const [activeCard, setActiveCard] = useState<1 | 2 | 3 | 4>(1);
  const [activePolySlot, setActivePolySlot] = useState<PolySlot>('n1');
  const [activeKeypadField, setActiveKeypadField] = useState<'num' | 'den'>('num');

  useEffect(() => {
    onStateChange?.(sub);
  }, [sub, onStateChange]);

  const updateSub = (updater: (prev: Q13Submission) => Q13Submission) => {
    setSub((prev) => updater(prev));
  };

  const handleFactorChipTap = (root: number) => {
    updateSub((prev) => {
      const key = `${activePolySlot}Roots` as const;
      const cur = prev[key];
      if (cur[0] === null) return { ...prev, [key]: [root, cur[1]] };
      if (cur[1] === null) return { ...prev, [key]: [cur[0], root] };
      return { ...prev, [key]: [root, null] };
    });
  };

  const clearPolySlot = (slot: PolySlot) => {
    updateSub((prev) => ({ ...prev, [`${slot}Roots`]: [null, null] }));
  };

  const toggleDomainChip = (val: number) => {
    updateSub((prev) => {
      const exists = prev.selectedDomainExcluded.includes(val);
      const next = exists
        ? prev.selectedDomainExcluded.filter((v) => v !== val)
        : [...prev.selectedDomainExcluded, val].sort((a, b) => a - b);
      return { ...prev, selectedDomainExcluded: next };
    });
  };

  const toggleCancelRoot = (root: number) => {
    if (!sub.flippedSecond) return;
    updateSub((prev) => {
      const exists = prev.cancelledCommonRoots.includes(root);
      const next = exists
        ? prev.cancelledCommonRoots.filter((r) => r !== root)
        : [...prev.cancelledCommonRoots, root];
      return { ...prev, cancelledCommonRoots: next };
    });
  };

  const pressAlgebraKey = (token: string) => {
    updateSub((prev) => {
      const field = activeKeypadField === 'num' ? 'simplestNumRaw' : 'simplestDenRaw';
      const cur = prev[field];
      if (token === 'CLEAR') return { ...prev, [field]: '' };
      if (token === 'BACK') return { ...prev, [field]: cur.slice(0, -1) };
      if (cur.length >= 14) return prev;
      return { ...prev, [field]: cur + token };
    });
  };

  const polySlots: { id: PolySlot; title: string; latex: string; roots: [number | null, number | null] }[] = [
    { id: 'n1', title: '1st Numerator (N₁)', latex: spec.n1Latex, roots: sub.n1Roots },
    { id: 'd1', title: '1st Denominator (D₁)', latex: spec.d1Latex, roots: sub.d1Roots },
    { id: 'n2', title: '2nd Numerator (N₂)', latex: spec.n2Latex, roots: sub.n2Roots },
    { id: 'd2', title: '2nd Denominator (D₂)', latex: spec.d2Latex, roots: sub.d2Roots },
  ];

  // After flip: numerator factors are N1 + D2; denominator factors are D1 + N2
  const topFactors = [...sub.n1Roots, ...(sub.flippedSecond ? sub.d2Roots : sub.n2Roots)].filter(
    (v): v is number => v !== null
  );
  const botFactors = [...sub.d1Roots, ...(sub.flippedSecond ? sub.n2Roots : sub.d2Roots)].filter(
    (v): v is number => v !== null
  );
  const commonFactorRoots = [...new Set(topFactors.filter((r) => botFactors.includes(r)))];

  return (
    <div className="space-y-4">
      {/* Sticky Problem Header */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-2">
          <span>Find f(x) in simplest form showing its domain</span>
          <span className="font-mono-num text-sky-400">3.0 Marks</span>
        </div>
        <div className="py-2 overflow-x-auto">
          <KatexMath latex={spec.expressionLatex} block />
        </div>
      </div>

      {/* 4-Card Stepper Nav (min 44px height) */}
      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { n: 1, label: '1. Factor' },
            { n: 2, label: '2. Domain' },
            { n: 3, label: '3. Flip' },
            { n: 4, label: '4. Final' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.n}
            type="button"
            onClick={() => setActiveCard(tab.n)}
            className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap px-1 ${
              activeCard === tab.n
                ? 'bg-sky-500 text-slate-950'
                : 'bg-[#1E293B] text-slate-300 border border-slate-700 hover:border-slate-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CARD 1: Factor all 4 quadratics */}
      {activeCard === 1 && (
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tap a quadratic below, then tap its 2 linear factors</span>
            <span className="font-mono-num">1.0m</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {polySlots.map((slot) => {
              const isActive = activePolySlot === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setActivePolySlot(slot.id)}
                  className={`min-h-[68px] rounded-lg p-3 text-left transition-colors border ${
                    isActive
                      ? 'bg-slate-800/90 border-sky-400'
                      : 'bg-slate-900/60 border-slate-700 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span>{slot.title}</span>
                    {slot.roots[0] !== null && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          clearPolySlot(slot.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.stopPropagation();
                            clearPolySlot(slot.id);
                          }
                        }}
                        className="text-amber-400 hover:text-amber-300 px-1"
                      >
                        Clear
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <KatexMath latex={slot.latex} />
                    <span className="text-slate-500">=</span>
                    <div className="flex items-center gap-1 min-h-[28px]">
                      {slot.roots[0] !== null ? (
                        <KatexMath
                          latex={`${formatLinearFactor(slot.roots[0])}${
                            slot.roots[1] !== null ? formatLinearFactor(slot.roots[1]) : '(\\text{?})'
                          }`}
                        />
                      ) : (
                        <span className="text-xs text-slate-500 font-mono-num">( ? )( ? )</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Factor Chip Tray */}
          <div>
            <div className="text-xs text-slate-400 mb-2">
              Tap factors for <strong className="text-sky-300">{polySlots.find((p) => p.id === activePolySlot)?.title}</strong>:
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {spec.factorChipRoots.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleFactorChipTap(r)}
                  className="min-h-[44px] rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 active:bg-sky-500/20 text-slate-100 flex items-center justify-center transition-colors"
                >
                  <KatexMath latex={formatLinearFactor(r)} />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveCard(2)}
            className="w-full min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
          >
            Next: Pre-Cancel Domain
          </button>
        </div>
      )}

      {/* CARD 2: Pre-Cancel Domain */}
      {activeCard === 2 && (
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Select ALL excluded zeroes BEFORE cancelling</span>
            <span className="font-mono-num">1.0m</span>
          </div>

          {!hermeticMode && fadeLevel >= 1 && (
            <div className="rounded-lg bg-slate-900/70 border border-slate-700/80 p-3 text-xs text-amber-300">
              Checkpoint: For division (÷), exclude Z(D₁) ∪ Z(D₂) ∪ Z(N₂).
            </div>
          )}

          <div className="rounded-lg bg-slate-900/80 border border-slate-700 p-3 text-center">
            <KatexMath
              latex={`D_f = \\mathbb{R} \\setminus \\{ ${
                sub.selectedDomainExcluded.length > 0
                  ? sub.selectedDomainExcluded.join(',\\, ')
                  : '\\text{?}'
              } \\}`}
              block
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {spec.domainChipPool.map((val) => {
              const selected = sub.selectedDomainExcluded.includes(val);
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => toggleDomainChip(val)}
                  className={`min-h-[48px] rounded-lg font-mono-num text-sm font-semibold border transition-colors ${
                    selected
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveCard(1)}
              className="min-h-[48px] px-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setActiveCard(3)}
              className="flex-1 min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
            >
              Next: Flip &amp; Cancel
            </button>
          </div>
        </div>
      )}

      {/* CARD 3: Flip & Tap-Cancel */}
      {activeCard === 3 && (
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Convert ÷ to × by flipping the 2nd fraction, then tap common factors</span>
            <span className="font-mono-num">0.5m</span>
          </div>

          <button
            type="button"
            onClick={() =>
              updateSub((prev) => ({
                ...prev,
                flippedSecond: !prev.flippedSecond,
                cancelledCommonRoots: [],
              }))
            }
            className={`w-full min-h-[48px] rounded-xl font-semibold text-sm flex items-center justify-center gap-2 border transition-colors ${
              sub.flippedSecond
                ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-300'
                : 'bg-sky-500/15 border-sky-400 text-sky-200 hover:bg-sky-500/25'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            {sub.flippedSecond ? 'Divisor Flipped (÷ converted to ×)' : 'Flip 2nd Fraction (÷ → ×)'}
          </button>

          {/* Visual Factor Cancellation Area */}
          <div className="rounded-lg bg-slate-900/80 border border-slate-700 p-3 space-y-3">
            <div className="text-xs text-slate-400">Numerator Factors</div>
            <div className="flex flex-wrap gap-2">
              {topFactors.length === 0 ? (
                <span className="text-xs text-slate-500">Complete Step 1 factoring first.</span>
              ) : (
                topFactors.map((r, i) => {
                  const isCancelled = sub.cancelledCommonRoots.includes(r);
                  const canCancel = sub.flippedSecond && commonFactorRoots.includes(r);
                  return (
                    <button
                      key={`t-${r}-${i}`}
                      type="button"
                      disabled={!canCancel}
                      onClick={() => toggleCancelRoot(r)}
                      className={`min-h-[44px] px-3 rounded-lg border text-sm transition-colors flex items-center gap-1.5 ${
                        isCancelled
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 line-through opacity-75'
                          : canCancel
                            ? 'bg-slate-800 border-sky-400/70 text-slate-100 hover:bg-sky-500/20'
                            : 'bg-slate-800/60 border-slate-700 text-slate-400'
                      }`}
                    >
                      {canCancel && <Scissors className="w-3.5 h-3.5 text-sky-400" />}
                      <KatexMath latex={formatLinearFactor(r)} />
                    </button>
                  );
                })
              )}
            </div>

            <div className="border-t border-slate-700" />

            <div className="text-xs text-slate-400">Denominator Factors</div>
            <div className="flex flex-wrap gap-2">
              {botFactors.length === 0 ? (
                <span className="text-xs text-slate-500">Complete Step 1 factoring first.</span>
              ) : (
                botFactors.map((r, i) => {
                  const isCancelled = sub.cancelledCommonRoots.includes(r);
                  const canCancel = sub.flippedSecond && commonFactorRoots.includes(r);
                  return (
                    <button
                      key={`b-${r}-${i}`}
                      type="button"
                      disabled={!canCancel}
                      onClick={() => toggleCancelRoot(r)}
                      className={`min-h-[44px] px-3 rounded-lg border text-sm transition-colors flex items-center gap-1.5 ${
                        isCancelled
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 line-through opacity-75'
                          : canCancel
                            ? 'bg-slate-800 border-sky-400/70 text-slate-100 hover:bg-sky-500/20'
                            : 'bg-slate-800/60 border-slate-700 text-slate-400'
                      }`}
                    >
                      {canCancel && <Scissors className="w-3.5 h-3.5 text-sky-400" />}
                      <KatexMath latex={formatLinearFactor(r)} />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveCard(2)}
              className="min-h-[48px] px-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setActiveCard(4)}
              className="flex-1 min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
            >
              Next: Simplest Form
            </button>
          </div>
        </div>
      )}

      {/* CARD 4: Simplest Form with KaTeX Algebra Keypad */}
      {activeCard === 4 && (
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Enter the final reduced numerator and denominator</span>
            <span className="font-mono-num">0.5m</span>
          </div>

          {/* Live Fraction Preview */}
          <div className="rounded-lg bg-slate-900/90 border border-slate-700 p-4 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveKeypadField('num')}
              className={`min-h-[48px] min-w-[180px] px-4 rounded-lg border text-center font-mono-num text-base transition-colors ${
                activeKeypadField === 'num'
                  ? 'bg-sky-500/15 border-sky-400 text-sky-100'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {sub.simplestNumRaw ? (
                <KatexMath latex={sub.simplestNumRaw} />
              ) : (
                <span className="text-xs text-slate-500">Tap numerator (e.g. x - 1)</span>
              )}
            </button>
            <div className="w-44 h-0.5 bg-slate-400" />
            <button
              type="button"
              onClick={() => setActiveKeypadField('den')}
              className={`min-h-[48px] min-w-[180px] px-4 rounded-lg border text-center font-mono-num text-base transition-colors ${
                activeKeypadField === 'den'
                  ? 'bg-sky-500/15 border-sky-400 text-sky-100'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {sub.simplestDenRaw ? (
                <KatexMath latex={sub.simplestDenRaw} />
              ) : (
                <span className="text-xs text-slate-500">Tap denominator (e.g. x + 1)</span>
              )}
            </button>
          </div>

          {/* Touch-First Algebra Keypad (>= 44px keys) */}
          <div className="grid grid-cols-5 gap-2">
            {['x', '+', '-', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => pressAlgebraKey(k)}
                className="min-h-[44px] rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-slate-100 font-mono-num text-base font-semibold active:scale-95 transition-transform"
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => pressAlgebraKey('BACK')}
              className="min-h-[44px] rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center gap-1 text-xs font-medium"
              aria-label="Backspace"
            >
              <Delete className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => pressAlgebraKey('CLEAR')}
              className="min-h-[44px] rounded-lg bg-slate-800 border border-slate-700 text-amber-300 flex items-center justify-center gap-1 text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveCard(3)}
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
