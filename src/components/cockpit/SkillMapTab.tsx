import React from 'react';
import { AlertTriangle, CheckCircle2, Play, Wrench } from 'lucide-react';
import { ARCHETYPE_LIST } from '../../data/archetypes';
import { PREREQ_LIST } from '../../data/prereqs';
import { computeArchetypeRoi } from '../../engine/state/aserStore';
import type { ArchetypeId, AserState, PrereqId } from '../../engine/math/types';

interface SkillMapTabProps {
  state: AserState;
  onLaunchArchetype: (id: ArchetypeId) => void;
  onOpenToolUnlock: (nodeId: PrereqId) => void;
}

/**
 * Full 17-Archetype 3-Axis Competency Vector + 18 Corequisite Tool Unlocks (FIRe credits).
 */
export const SkillMapTab: React.FC<SkillMapTabProps> = ({
  state,
  onLaunchArchetype,
  onOpenToolUnlock,
}) => {
  return (
    <div className="space-y-6">
      {/* 17 Blueprint Archetypes with 3-Axis Competency */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-100">17 Blueprint Archetypes (30 Marks)</h2>
          <span className="text-xs text-slate-400">3-Axis Independent Mastery</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ARCHETYPE_LIST.map((meta) => {
            const prog = state.archetypes[meta.id];
            const roi = computeArchetypeRoi(state, meta.id);
            const isLocked = prog.securedMarks >= meta.maxMarks;

            return (
              <div
                key={meta.id}
                className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono-num font-bold text-sky-400">{meta.id}</span>
                      <span>·</span>
                      <span>{meta.questionNumber}</span>
                      <span>·</span>
                      <span>{meta.group === 'G1_MCQ' ? 'MCQ' : 'Written'}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-100 mt-0.5">{meta.titleEn}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono-num text-sm font-bold ${
                        isLocked ? 'text-emerald-400' : 'text-slate-100'
                      }`}
                    >
                      {prog.securedMarks.toFixed(1)} / {meta.maxMarks}.0m
                    </div>
                    <div className="text-[11px] font-mono-num text-slate-400">
                      {roi > 0 ? `ROI ${roi.toFixed(1)} m/hr` : 'Secured'}
                    </div>
                  </div>
                </div>

                {/* Memorization Illusion Calm Notice (Law 11) */}
                {prog.memorization.flaggedIllusion && (
                  <div className="rounded-lg bg-amber-500/10 border border-amber-500/40 p-2.5 flex items-start gap-2 text-xs text-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      Transfer lock active: pass 2 unseen clones independently (fade 0) to confirm this mark.
                    </span>
                  </div>
                )}

                {/* 3 Independent Competency Axes */}
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  {[
                    { label: 'Conceptual', val: prog.competency.conceptualPrereq },
                    { label: 'Procedural', val: prog.competency.proceduralExecution },
                    { label: 'Exam English', val: prog.competency.examEnglishPhrasing },
                  ].map((axis) => (
                    <div key={axis.label} className="space-y-1">
                      <div className="flex items-center justify-between text-slate-400">
                        <span>{axis.label}</span>
                        <span className="font-mono-num text-slate-200">{Math.round(axis.val * 100)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-sky-400 rounded-full"
                          style={{ width: `${Math.round(axis.val * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="text-[11px] text-slate-400 font-mono-num">
                    Fade: L{prog.fadeLevel} · Unseen streak: {prog.memorization.consecutiveUnseenPasses}
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchArchetype(meta.id)}
                    className="min-h-[40px] px-3.5 rounded-lg bg-slate-800 hover:bg-sky-500 hover:text-slate-950 border border-slate-600 text-sky-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    {isLocked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verify
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Train
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 18 Backward-Chained Corequisite Tool Unlocks + FIRe Credits */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-100">Exam Tool Unlocks (90s Each)</h2>
          <span className="text-xs text-slate-400">Auto-credited via FIRe when unseen clones pass</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {PREREQ_LIST.map((node) => {
            const p = state.prereqs[node.id];
            const pct = Math.round(p.mastery * 100);
            return (
              <div
                key={node.id}
                className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num font-bold text-sky-400">{node.id}</span>
                    <span className="font-mono-num text-slate-400">
                      {pct}% · FIRe +{p.fireCredits}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-100">{node.titleEn}</div>
                  <div className="text-xs text-slate-400">{node.examMarksHookEn}</div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenToolUnlock(node.id)}
                  className="w-full min-h-[40px] rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  Open 90s Tool Unlock
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
