import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Lock, Play, ShieldCheck } from 'lucide-react';
import { OFFICIAL_MODELS } from '../../data/officialModels';
import type { ArchetypeId } from '../../engine/math/types';
import { KatexMath } from '../common/KatexMath';

interface ModelsArchiveTabProps {
  onLaunchArchetype: (id: ArchetypeId) => void;
  onLaunchSealedMirror: (modelNumber: 12 | 13 | 14) => void;
}

/**
 * Secondary Models Archive Tab (Law 05 & Law 12):
 * Keeps all 13 Official Guiding Models tucked neatly away from the anti-overload Home Cockpit.
 * Models 1-9 & 11 are inspectable with official MOE keys + 1-tap Unseen Clone tester;
 * Models 12, 13, 14 remain strictly SEALED for Layer 4 Hermetic Mirror Exams!
 */
export const ModelsArchiveTab: React.FC<ModelsArchiveTabProps> = ({
  onLaunchArchetype,
  onLaunchSealedMirror,
}) => {
  const [expandedModel, setExpandedModel] = useState<number | null>(1);

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-100">Official 2026–2027 Guiding Models (13 Papers)</h2>
          <span className="text-xs font-mono-num text-emerald-400">Official Key</span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Models 1–9 &amp; 11 are available for blueprint reference and unseen clone verification. Models 12, 13, and 14 are held back as Sealed Layer 4 Mirror Exams so your readiness score measures genuine unseen transfer.
        </p>
      </div>

      <div className="space-y-2.5">
        {OFFICIAL_MODELS.map((model) => {
          const isOpen = expandedModel === model.modelNumber;

          if (model.isSealedMirror) {
            return (
              <div
                key={model.modelNumber}
                className="rounded-xl bg-slate-900/80 border border-slate-700/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-100">{model.titleEn}</div>
                    <div className="text-xs text-slate-400">
                      {model.broadcastLabel} · {model.pagesLabel}
                    </div>
                    <div className="text-xs text-amber-300 mt-1">
                      Sealed Holdout — opens only inside 120-minute Hermetic Layer 4 Mirror Exam.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchSealedMirror(model.modelNumber as 12 | 13 | 14)}
                  className="min-h-[44px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Start Sealed Mirror {model.modelNumber}
                </button>
              </div>
            );
          }

          return (
            <div
              key={model.modelNumber}
              className="rounded-xl bg-[#1E293B] border border-slate-700/80 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedModel(isOpen ? null : model.modelNumber)}
                className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-mono-num text-sm font-bold text-sky-400 shrink-0">
                    M{model.modelNumber}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100 truncate">{model.titleEn}</div>
                    <div className="text-xs text-slate-400 truncate">
                      {model.broadcastLabel} · {model.pagesLabel}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono-num text-slate-400">
                    {model.highlights.length} written
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-700/70 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Official Source Keys · Never memorize — tap Test Unseen Clone to lock marks</span>
                  </div>

                  <div className="space-y-2">
                    {model.highlights.map((q) => (
                      <div
                        key={`${model.modelNumber}-${q.qNum}`}
                        className="rounded-lg bg-slate-900/80 border border-slate-700/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono-num font-bold text-sky-400">Q{q.qNum}</span>
                            <span className="text-slate-400">·</span>
                            <span className="font-mono-num text-slate-300">{q.archetypeId}</span>
                            <span className="text-slate-400">·</span>
                            <span className="font-mono-num text-emerald-400">{q.marks}.0m</span>
                          </div>
                          <div className="overflow-x-auto text-sm">
                            <KatexMath latex={q.stemLatex} />
                          </div>
                          <div className="text-xs text-slate-400 flex items-center gap-1.5 flex-wrap">
                            <span>Official Key:</span>
                            <span className="text-emerald-300">
                              <KatexMath latex={q.officialAnswerLatex} />
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onLaunchArchetype(q.archetypeId)}
                          className="min-h-[42px] px-3.5 rounded-lg bg-slate-800 hover:bg-sky-500 hover:text-slate-950 border border-slate-600 text-sky-300 text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Unseen Clone
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
