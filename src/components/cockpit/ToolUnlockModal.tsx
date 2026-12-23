import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Wrench, X } from 'lucide-react';
import { PREREQ_NODES } from '../../data/prereqs';
import type { PrereqId } from '../../engine/math/types';
import { AudioBriefingBar } from '../common/AudioBriefingBar';
import { ArabicCoachText, InlineMathText, KatexMath } from '../common/KatexMath';
import { ArchetypeWhiteboard } from '../whiteboard/ArchetypeWhiteboard';

interface ToolUnlockModalProps {
  nodeId: PrereqId;
  returnContextLabel?: string;
  onUnlocked: (nodeId: PrereqId) => void;
  onClose: () => void;
}

/**
 * Layer 1 — Backward-Chained Corequisite Tool Unlock
 * Visual-First Color-Coded Whiteboard + Uncapped Cairo Tutor Audio + 2 Quick Micro-Checks.
 * Zero "Grade 6/7/8" or "Remedial" phrasing! Restores Aser's exact suspended RescueCheckpoint upon unlock.
 */
export const ToolUnlockModal: React.FC<ToolUnlockModalProps> = ({
  nodeId,
  returnContextLabel,
  onUnlocked,
  onClose,
}) => {
  const node = PREREQ_NODES[nodeId];
  const [beat, setBeat] = useState<'contrast' | 'checks'>('contrast');
  const [answers, setAnswers] = useState<[number | null, number | null]>([null, null]);
  const [checked, setChecked] = useState(false);

  const check0Ok = answers[0] === node.microChecks[0].correctIndex;
  const check1Ok = answers[1] === node.microChecks[1].correctIndex;
  const allPassed = checked && check0Ok && check1Ok;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm overflow-y-auto p-3 sm:p-6 flex items-start sm:items-center justify-center">
      <div className="w-full max-w-xl rounded-2xl bg-[#1E293B] border border-slate-700 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-4 py-3.5 bg-slate-900/90 border-b border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-400/40 flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4 text-sky-400" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono-num text-sky-400 uppercase tracking-wide">
                Tool Unlock · {node.id}
              </div>
              <h2 className="text-sm font-bold text-slate-100 truncate">{node.titleEn}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center shrink-0"
            aria-label="Close Tool Unlock"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {beat === 'contrast' && (
            <>
              {/* Visual-First Color-Coded Whiteboard */}
              <ArchetypeWhiteboard targetId={node.id} compact />

              {/* Beat 1: Marks at Stake + Deep Cairo Teacher Audio */}
              <div className="rounded-xl bg-slate-900/70 border border-slate-700/80 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-400">Marks at Stake</span>
                  <span className="text-slate-400">{node.examMarksHookEn}</span>
                </div>
                <AudioBriefingBar
                  clipId={node.clipId}
                  transcriptAr={node.marksHookAr}
                  speechAr={node.speechAr}
                  voiceVariant="Charon"
                  labelEn="Cairo Tutor Whiteboard Walkthrough"
                  compact
                />
              </div>

              {/* Beat 2: Worked Contrast (Right vs Trap) */}
              <div className="rounded-xl bg-slate-900/70 border border-slate-700/80 p-3.5 space-y-3">
                <div className="text-xs font-semibold text-sky-400">Exam Rule vs. Classic Trap</div>

                <div className="grid grid-cols-1 gap-2.5">
                  <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/40 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wide">
                      Valid Certificate Method
                    </div>
                    <div className="overflow-x-auto py-0.5">
                      <KatexMath latex={node.contrastRightLatex} block />
                    </div>
                  </div>

                  <div className="rounded-lg bg-amber-500/10 border border-amber-500/40 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-wide">
                      Common Exam Trap
                    </div>
                    <div className="overflow-x-auto py-0.5">
                      <KatexMath latex={node.contrastTrapLatex} block />
                    </div>
                  </div>
                </div>

                <ArabicCoachText text={node.contrastExplainAr} className="text-sm text-slate-200" />
              </div>

              <button
                type="button"
                onClick={() => setBeat('checks')}
                className="w-full min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
              >
                Continue to 40s Verification (2 Quick Checks)
              </button>
            </>
          )}

          {beat === 'checks' && (
            <>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-sky-300">40s · 2 Micro-Checks to Unlock Tool</span>
                <button
                  type="button"
                  onClick={() => setBeat('contrast')}
                  className="text-slate-300 hover:text-sky-300 flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Review Rule
                </button>
              </div>

              {node.microChecks.map((mc, idx) => {
                const chosen = answers[idx];
                const isCorrect = checked && chosen === mc.correctIndex;
                const isWrong = checked && chosen !== null && chosen !== mc.correctIndex;

                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-900/80 border border-slate-700 p-3.5 space-y-2.5"
                  >
                    <div className="text-xs font-mono-num text-slate-400">Check {idx + 1} of 2</div>
                    <div className="text-sm font-medium text-slate-100">
                      <InlineMathText text={mc.promptEn} />
                    </div>
                    {mc.promptLatex && <KatexMath latex={mc.promptLatex} block />}

                    <div className="grid grid-cols-2 gap-2">
                      {mc.choices.map((ch, cIdx) => {
                        const selected = chosen === cIdx;
                        let style = 'bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-500';
                        if (checked && cIdx === mc.correctIndex && isCorrect) {
                          style = 'bg-emerald-500/20 border-emerald-400 text-emerald-100';
                        } else if (checked && selected && !isCorrect) {
                          style = 'bg-amber-500/20 border-amber-400 text-amber-100';
                        } else if (selected) {
                          style = 'bg-sky-500/20 border-sky-400 text-sky-100';
                        }
                        return (
                          <button
                            key={cIdx}
                            type="button"
                            onClick={() => {
                              setChecked(false);
                              setAnswers((prev) => {
                                const next: [number | null, number | null] = [prev[0], prev[1]];
                                next[idx] = cIdx;
                                return next;
                              });
                            }}
                            className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors ${style}`}
                          >
                            <InlineMathText text={ch} />
                          </button>
                        );
                      })}
                    </div>

                    {isWrong && (
                      <div className="rounded-lg bg-amber-500/10 border border-amber-500/40 p-2.5">
                        <ArabicCoachText text={mc.trapExplainAr} className="text-xs text-amber-200" />
                      </div>
                    )}
                  </div>
                );
              })}

              {!allPassed ? (
                <button
                  type="button"
                  disabled={answers[0] === null || answers[1] === null}
                  onClick={() => setChecked(true)}
                  className="w-full min-h-[48px] rounded-xl bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
                >
                  Check Both Answers
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/50 p-3 flex items-center gap-2.5 text-emerald-200 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>Tool {node.id} unlocked. Your prior work is saved and ready.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUnlocked(nodeId)}
                    className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors"
                  >
                    {returnContextLabel ? `Return to ${returnContextLabel}` : 'Return to Suspended Question'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
