import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import type { McqSpec, ShortSolveSpec } from '../../engine/math/genM01toM12';
import type { FadeLevel } from '../../engine/math/types';
import { InlineMathText, KatexMath } from '../common/KatexMath';

interface McqWidgetProps {
  spec: McqSpec;
  selectedOptionId: string;
  onSelect: (optionId: string) => void;
  onSubmit?: () => void;
  hideSubmitButton?: boolean;
}

export const McqWidget: React.FC<McqWidgetProps> = ({
  spec,
  selectedOptionId,
  onSelect,
  onSubmit,
  hideSubmitButton = false,
}) => {
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Choose the correct answer</span>
          <span className="font-mono-num text-sky-400">1.0 Mark</span>
        </div>
        <p className="text-sm text-slate-100 leading-relaxed">
          <InlineMathText text={spec.promptEn} />
        </p>
        {spec.promptLatex && (
          <div className="py-1">
            <KatexMath latex={spec.promptLatex} block />
          </div>
        )}

        {/* Stem-and-Leaf Table for M09 */}
        {spec.stemLeaf && (
          <div className="rounded-lg bg-slate-900 border border-slate-700 overflow-hidden max-w-xs mx-auto">
            <table className="w-full text-sm font-mono-num">
              <thead>
                <tr className="bg-slate-800 text-xs text-slate-300 border-b border-slate-700">
                  <th className="py-2 px-3 text-center w-20 border-r border-slate-700">Stem</th>
                  <th className="py-2 px-3 text-left">Leaves</th>
                </tr>
              </thead>
              <tbody>
                {spec.stemLeaf.rows.map((r) => (
                  <tr key={r.stem} className="border-b border-slate-800 last:border-0">
                    <td className="py-2 px-3 text-center font-bold text-sky-300 border-r border-slate-700">
                      {r.stem}
                    </td>
                    <td className="py-2 px-3 text-slate-100 tracking-widest">
                      {r.leaves.join('  ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-3 py-1.5 text-[11px] text-slate-400 bg-slate-950/60 text-center">
              {spec.stemLeaf.keyText}
            </div>
          </div>
        )}
      </div>

      {/* 4 Option Buttons (>= 48px touch targets) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {spec.options.map((opt) => {
          const active = selectedOptionId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt.id)}
              className={`min-h-[52px] px-4 py-3 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                active
                  ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                  : 'bg-[#1E293B] border-slate-700 text-slate-200 hover:border-slate-500'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-md font-mono-num text-xs font-bold flex items-center justify-center shrink-0 uppercase ${
                  active ? 'bg-sky-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {opt.id}
              </span>
              <div className="overflow-x-auto">
                <KatexMath latex={opt.labelLatex} />
              </div>
            </button>
          );
        })}
      </div>

      {!hideSubmitButton && onSubmit && (
        <button
          type="button"
          disabled={!selectedOptionId}
          onClick={onSubmit}
          className="w-full min-h-[48px] rounded-xl bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Check className="w-4 h-4" />
          Check Step
        </button>
      )}
    </div>
  );
};

interface ShortSolveWidgetProps {
  spec: ShortSolveSpec;
  fadeLevel: FadeLevel;
  hermeticMode?: boolean;
  initialInputs?: Record<string, string>;
  onInputsChange?: (vals: Record<string, string>) => void;
  onSubmit: (vals: Record<string, string>) => void;
  hideSubmitButton?: boolean;
}

export const ShortSolveWidget: React.FC<ShortSolveWidgetProps> = ({
  spec,
  fadeLevel,
  hermeticMode = false,
  initialInputs,
  onInputsChange,
  onSubmit,
  hideSubmitButton = false,
}) => {
  const [inputs, setInputs] = useState<Record<string, string>>(() => {
    if (initialInputs) return initialInputs;
    const init: Record<string, string> = {};
    if (!hermeticMode && fadeLevel >= 3 && spec.stepsSpec.length > 1) {
      init[spec.stepsSpec[0].id] = String(spec.stepsSpec[0].expectedValue);
    }
    return init;
  });

  useEffect(() => {
    onInputsChange?.(inputs);
  }, [inputs, onInputsChange]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Show step-by-step values</span>
          <span className="font-mono-num text-sky-400">{spec.maxMarks}.0 Marks</span>
        </div>
        <p className="text-sm text-slate-100 leading-relaxed">
          <InlineMathText text={spec.promptEn} />
        </p>
        <KatexMath latex={spec.promptLatex} block />

        {/* Right Triangle Interactive SVG for M14 */}
        {spec.rightTriangle && (
          <svg
            viewBox="0 0 320 175"
            className="w-full max-h-[175px] rounded-lg bg-[#0B1221] border border-slate-700/80"
            role="img"
            aria-label="Right triangle diagram"
          >
            <polygon
              points="55,142 265,142 55,34"
              fill="rgba(56, 189, 248, 0.08)"
              stroke="#38BDF8"
              strokeWidth="2.2"
            />
            {/* Right angle marker */}
            <polyline points="55,126 71,126 71,142" fill="none" stroke="#94A3B8" strokeWidth="1.6" />
            {/* Angle arc */}
            <path d="M 225 142 A 40 40 0 0 1 232 124" fill="none" stroke="#F59E0B" strokeWidth="2" />
            <text x="210" y="133" fill="#F59E0B" fontSize="12" fontWeight="700" className="font-mono-num">
              {spec.rightTriangle.angleDeg}°
            </text>
            {/* Labels */}
            <text x="40" y="92" fill="#7DD3FC" fontSize="11.5" fontWeight="600" textAnchor="end" className="font-mono-num">
              {spec.rightTriangle.knownSideRole === 'opp' ? spec.rightTriangle.knownSideLabel : ''}
            </text>
            <text x="175" y="76" fill="#E2E8F0" fontSize="12" fontWeight="600" className="font-mono-num">
              {spec.rightTriangle.unknownSideRole === 'hyp' ? 'x cm' : spec.rightTriangle.exactLatex.replace(/\\text\{[^}]+\}/g, ' cm')}
            </text>
            <text x="160" y="160" fill="#94A3B8" fontSize="11.5" fontWeight="600" textAnchor="middle" className="font-mono-num">
              {spec.rightTriangle.unknownSideRole === 'adj' ? 'EF = ?' : ''}
            </text>
          </svg>
        )}
      </div>

      {/* Step Inputs */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3">
        {spec.stepsSpec.map((st, idx) => (
          <div key={st.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor={st.id} className="text-slate-200 font-medium">
                {idx + 1}. <InlineMathText text={st.labelEn} />
              </label>
              <span className="font-mono-num text-slate-400 shrink-0 ml-2">{st.maxMarks}m</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id={st.id}
                type="text"
                inputMode="decimal"
                placeholder={st.placeholder}
                value={inputs[st.id] ?? ''}
                onChange={(e) => setInputs((prev) => ({ ...prev, [st.id]: e.target.value }))}
                className="flex-1 min-h-[48px] px-3 rounded-lg bg-slate-900 border border-slate-600 focus:border-sky-400 font-mono-num text-base text-slate-100 outline-none"
              />
              {st.unit && <span className="text-xs font-mono-num text-slate-400">{st.unit}</span>}
            </div>
          </div>
        ))}

        {!hideSubmitButton && (
          <button
            type="button"
            onClick={() => onSubmit(inputs)}
            className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors mt-2"
          >
            <Check className="w-4 h-4" />
            Check Step
          </button>
        )}
      </div>
    </div>
  );
};
