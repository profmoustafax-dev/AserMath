import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { ARCHETYPES, BLUEPRINT_ORDER } from '../../data/archetypes';
import { SEALED_MIRROR_SEEDS } from '../../data/officialModels';
import { genMcq, genShortSolve, gradeShortSolve, type McqSpec, type ShortSolveSpec } from '../../engine/math/genM01toM12';
import { genQ13, gradeQ13, type Q13Spec, type Q13Submission } from '../../engine/math/genQ13';
import { genSD, gradeSD, type Q15Spec, type Q15Submission } from '../../engine/math/genQ15';
import { genQ16, gradeProof, type ProofSubmission, type Q16Spec } from '../../engine/math/genQ16';
import { genQ17, gradeQ17, type Q17Spec, type Q17Submission } from '../../engine/math/genQ17';
import type { ArchetypeId, ExamAttemptRecord } from '../../engine/math/types';
import { ArabicCoachText } from '../common/KatexMath';
import { createEmptyQ13Submission, M13RationalWidget } from '../widgets/M13RationalWidget';
import { createEmptyQ15Submission, M15StdDevWidget } from '../widgets/M15StdDevWidget';
import { createEmptyProofSubmission, M16ProofWidget } from '../widgets/M16ProofWidget';
import { createEmptyQ17Submission, M17QuadraticWidget } from '../widgets/M17QuadraticWidget';
import { McqWidget, ShortSolveWidget } from '../widgets/McqAndShortWidgets';

interface ExamRunnerProps {
  layer: 'L3_MOCK' | 'L4_MIRROR';
  mirrorModelNumber?: 12 | 13 | 14;
  governorate: string;
  onCompleteExam: (record: ExamAttemptRecord) => void;
  onLaunchRoiMission: (id: ArchetypeId) => void;
  onExit: () => void;
}

type ExamQuestionItem =
  | { id: ArchetypeId; qNum: number; kind: 'MCQ'; spec: McqSpec }
  | { id: ArchetypeId; qNum: number; kind: 'SHORT'; spec: ShortSolveSpec }
  | { id: 'M13'; qNum: 13; kind: 'M13'; spec: Q13Spec }
  | { id: 'M15'; qNum: 15; kind: 'M15'; spec: Q15Spec }
  | { id: 'M16'; qNum: 16; kind: 'M16'; spec: Q16Spec }
  | { id: 'M17'; qNum: 17; kind: 'M17'; spec: Q17Spec };

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Layer 3 Scaffolded Mock (L3_MOCK) & Layer 4 Hermetic 120-Minute Sealed Mirror Exam (L4_MIRROR) + ROI Debrief.
 * - L4_MIRROR is 100% English, zero hints, zero Arabic voice, >= 60% unseen parametric clones + Held-Out Models 12/13/14.
 * - Blank submit strictly scores 0.0 / 30.0 (0%)!
 * - ROI Debrief ranks missed archetypes by ((Max - Earned) * P(Appear)) / EstHoursToMastery.
 */
export const ExamRunner: React.FC<ExamRunnerProps> = ({
  layer,
  mirrorModelNumber = 12,
  governorate,
  onCompleteExam,
  onLaunchRoiMission,
  onExit,
}) => {
  const isHermetic = layer === 'L4_MIRROR';
  const baseSeed = useMemo(() => {
    if (isHermetic) {
      return SEALED_MIRROR_SEEDS[mirrorModelNumber] ?? 202712;
    }
    return 9000 + Math.floor(Date.now() / 60000);
  }, [isHermetic, mirrorModelNumber]);

  // Build full 17-question Prep 3 Certificate Blueprint (30 Marks: 9 MCQ + 6 Short + 15 Heavy = 70% Written!)
  const questions: ExamQuestionItem[] = useMemo(() => {
    return BLUEPRINT_ORDER.map((id, idx) => {
      const qNum = idx + 1;
      const qSeed = baseSeed + qNum * 7919;
      if (id === 'M13') return { id: 'M13', qNum: 13, kind: 'M13', spec: genQ13(qSeed) };
      if (id === 'M15') return { id: 'M15', qNum: 15, kind: 'M15', spec: genSD(qSeed) };
      if (id === 'M16') return { id: 'M16', qNum: 16, kind: 'M16', spec: genQ16(qSeed) };
      if (id === 'M17') return { id: 'M17', qNum: 17, kind: 'M17', spec: genQ17(qSeed) };
      if (id === 'M10' || id === 'M11' || id === 'M12' || id === 'M14') {
        return { id, qNum, kind: 'SHORT', spec: genShortSolve(id, qSeed) };
      }
      return { id, qNum, kind: 'MCQ', spec: genMcq(id, qSeed) };
    });
  }, [baseSeed]);

  const [startedAt] = useState<number>(() => Date.now());
  const [secondsLeft, setSecondsLeft] = useState<number>(120 * 60);
  const [activeIdx, setActiveIdx] = useState<number>(0);

  // Answers stored cleanly per archetype — all blank initially so blank submit scores 0.0 / 30.0 (0%)!
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [shortAnswers, setShortAnswers] = useState<Record<string, Record<string, string>>>({});
  const [m13Sub, setM13Sub] = useState<Q13Submission>(() => createEmptyQ13Submission());
  const [m15Sub, setM15Sub] = useState<Q15Submission>(() => {
    const q15 = questions.find((q) => q.kind === 'M15');
    return createEmptyQ15Submission(q15 && q15.kind === 'M15' ? q15.spec.values.length : 5);
  });
  const [m16Sub, setM16Sub] = useState<ProofSubmission>(() => createEmptyProofSubmission());
  const [m17Sub, setM17Sub] = useState<Q17Submission>(() => createEmptyQ17Submission());

  // Layer 3 Priced Step Unlocks (-0.5m cap per unlocked question)
  const [unlockedHints, setUnlockedHints] = useState<Record<string, boolean>>({});
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState<boolean>(false);
  const [resultRecord, setResultRecord] = useState<ExamAttemptRecord | null>(null);

  useEffect(() => {
    if (resultRecord) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [resultRecord]);

  const activeQ = questions[activeIdx];

  const handleGradeFullExam = () => {
    const byArchetype = {} as Record<ArchetypeId, { earned: number; max: number; trapCode?: string }>;
    let mcqEarned = 0;
    let writtenEarned = 0;

    for (const q of questions) {
      const hintPenalty = !isHermetic && unlockedHints[q.id] ? 0.5 : 0;
      const maxMarks = ARCHETYPES[q.id].maxMarks;
      let rawEarned = 0;
      let trapCode: string | undefined;

      if (q.kind === 'MCQ') {
        const chosenId = mcqAnswers[q.id];
        if (chosenId) {
          const opt = q.spec.options.find((o) => o.id === chosenId);
          rawEarned = opt?.isCorrect ? 1 : 0;
          if (!opt?.isCorrect) trapCode = opt?.trapCode;
        }
      } else if (q.kind === 'SHORT') {
        const vals = shortAnswers[q.id] ?? {};
        const hasAnyInput = Object.values(vals).some((v) => v.trim() !== '');
        if (hasAnyInput) {
          const g = gradeShortSolve(q.spec, vals);
          rawEarned = g.earnedMarks;
          trapCode = g.feedback.trapCode;
        }
      } else if (q.kind === 'M13') {
        const hasAny =
          m13Sub.selectedDomainExcluded.length > 0 ||
          m13Sub.simplestNumRaw.trim() !== '' ||
          m13Sub.n1Roots.some((r) => r !== null);
        if (hasAny) {
          const g = gradeQ13(q.spec, m13Sub);
          rawEarned = g.earnedMarks;
          trapCode = g.feedback.trapCode;
        }
      } else if (q.kind === 'M15') {
        const hasAny =
          m15Sub.meanRaw.trim() !== '' ||
          m15Sub.sigmaRaw.trim() !== '' ||
          m15Sub.deviationsRaw.some((v) => v.trim() !== '');
        if (hasAny) {
          const g = gradeSD(q.spec, m15Sub);
          rawEarned = g.earnedMarks;
          trapCode = g.feedback.trapCode;
        }
      } else if (q.kind === 'M16') {
        const hasAny = m16Sub.lines.length > 0 || m16Sub.ecRaw.trim() !== '' || m16Sub.proportionChoiceId !== '';
        if (hasAny) {
          const g = gradeProof(q.spec, m16Sub);
          rawEarned = g.earnedMarks;
          trapCode = g.feedback.trapCode;
        }
      } else if (q.kind === 'M17') {
        const hasAny =
          m17Sub.tableYsRaw.some((v) => v.trim() !== '') ||
          m17Sub.plottedPoints.length > 0 ||
          m17Sub.vertexXRaw.trim() !== '';
        if (hasAny) {
          const g = gradeQ17(q.spec, m17Sub);
          rawEarned = g.earnedMarks;
          trapCode = g.feedback.trapCode;
        }
      }

      const capped = Math.max(0, Math.min(maxMarks - hintPenalty, rawEarned));
      const rounded = Math.round(capped * 2) / 2;
      byArchetype[q.id] = { earned: rounded, max: maxMarks, trapCode };
      if (ARCHETYPES[q.id].group === 'G1_MCQ') mcqEarned += rounded;
      else writtenEarned += rounded;
    }

    const record: ExamAttemptRecord = {
      id: `exam-${Date.now()}`,
      layer,
      modelLabel: isHermetic
        ? `Sealed Mirror Model ${mirrorModelNumber} (≥60% Unseen Clones)`
        : 'Layer 3 Scaffolded Practice Mock',
      startedAt,
      submittedAt: Date.now(),
      earnedMarks: Number((mcqEarned + writtenEarned).toFixed(1)),
      maxMarks: 30,
      mcqEarned: Number(mcqEarned.toFixed(1)),
      writtenEarned: Number(writtenEarned.toFixed(1)),
      byArchetype,
    };

    setConfirmSubmitOpen(false);
    setResultRecord(record);
    onCompleteExam(record);
  };

  // === ROI DEBRIEF VIEW AFTER SUBMISSION ===
  if (resultRecord) {
    const pct = Math.round((resultRecord.earnedMarks / resultRecord.maxMarks) * 100);
    const rankedMissed = BLUEPRINT_ORDER.map((id) => {
      const entry = resultRecord.byArchetype[id];
      const meta = ARCHETYPES[id];
      const missed = Math.max(0, entry.max - entry.earned);
      const roi = Number(((missed * meta.appearProb) / meta.estHoursToMastery).toFixed(2));
      return { id, meta, entry, missed, roi };
    })
      .filter((x) => x.missed > 0)
      .sort((a, b) => b.roi - a.roi);

    return (
      <div className="space-y-4 pb-8">
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-mono-num text-sky-400 uppercase tracking-wide">
                ROI Exam Debrief · {resultRecord.layer === 'L4_MIRROR' ? 'Sealed Mirror' : 'Practice Estimate — Supported'}
              </div>
              <h1 className="text-lg font-bold text-slate-100 mt-0.5">{resultRecord.modelLabel}</h1>
              <p className="text-xs text-slate-400 mt-1">
                Blueprint Readiness ({governorate} · Term 1 2026–2027). Governorate exams vary in wording — this score measures transfer readiness on the national specification, not a guaranteed grade.
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono-num text-3xl font-extrabold text-emerald-400">
                {resultRecord.earnedMarks.toFixed(1)}
                <span className="text-base text-slate-400 font-semibold"> / 30</span>
              </div>
              <div className="font-mono-num text-xs text-slate-300">{pct}% Readiness</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg bg-slate-900/90 border border-slate-700 p-3">
              <div className="text-xs text-slate-400">Group 1 · MCQ (30%)</div>
              <div className="font-mono-num text-lg font-bold text-slate-100 mt-0.5">
                {resultRecord.mcqEarned.toFixed(1)} / 9.0
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-700 p-3">
              <div className="text-xs text-slate-400">Group 2 · Written (70%)</div>
              <div className="font-mono-num text-lg font-bold text-sky-400 mt-0.5">
                {resultRecord.writtenEarned.toFixed(1)} / 21.0
              </div>
            </div>
          </div>
        </div>

        {/* ROI Priority Recovery Queue */}
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Highest-ROI Marks to Recover Next</h2>
            <span className="text-xs font-mono-num text-amber-400">Marks Recoverable / Hr</span>
          </div>

          {rankedMissed.length === 0 ? (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/40 p-4 flex items-center gap-2.5 text-sm text-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>30.0 / 30.0 full blueprint secured on this unseen paper.</span>
            </div>
          ) : (
            <div className="space-y-2">
              {rankedMissed.slice(0, 6).map((item, rank) => (
                <div
                  key={item.id}
                  className="rounded-lg bg-slate-900/90 border border-slate-700 p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono-num font-bold text-amber-400">#{rank + 1}</span>
                      <span className="font-mono-num text-sky-400">{item.meta.questionNumber}</span>
                      <span className="text-slate-100 font-semibold truncate">{item.meta.titleEn}</span>
                    </div>
                    <div className="text-[11px] font-mono-num text-slate-400 mt-0.5">
                      Earned {item.entry.earned.toFixed(1)}/{item.entry.max}.0m · +{item.missed.toFixed(1)}m recoverable · ROI {item.roi} m/hr
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchRoiMission(item.id)}
                    className="min-h-[42px] px-3.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1 shrink-0 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Recover
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={onExit}
            className="w-full min-h-[48px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-sm transition-colors"
          >
            Return to Exam Cockpit
          </button>
        </div>
      </div>
    );
  }

  // === ACTIVE EXAM WORKSPACE ===
  return (
    <div className="space-y-4 pb-8">
      {/* Top Exam Header Bar (Hermetic 100% English in Layer 4!) */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center shrink-0"
            aria-label="Exit exam"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="text-[11px] font-mono-num text-sky-400 flex items-center gap-1">
              {isHermetic ? <Lock className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
              {isHermetic ? `Sealed Mirror · Model ${mirrorModelNumber}` : 'Scaffolded Practice Mock'}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-100 truncate">
              Q{activeQ.qNum} / 17 · {ARCHETYPES[activeQ.id].titleEn}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 font-mono-num text-xs font-bold text-slate-100 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            {formatTimer(secondsLeft)}
          </div>
          <button
            type="button"
            onClick={() => setConfirmSubmitOpen(true)}
            className="min-h-[40px] px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors"
          >
            Submit Exam
          </button>
        </div>
      </div>

      {/* Compact 17-Question Navigator Grid */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>Q1–Q9 MCQ (9m) · Q10–Q12 Short (6m) · Q13–Q17 Heavy (15m)</span>
          <span className="font-mono-num">120 Min</span>
        </div>
        <div className="grid grid-cols-9 gap-1.5">
          {questions.map((q, idx) => {
            const isActive = idx === activeIdx;
            const isWritten = q.qNum >= 10;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`min-h-[38px] rounded-md font-mono-num text-xs font-semibold border transition-colors ${
                  isActive
                    ? 'bg-sky-500 border-sky-400 text-slate-950'
                    : isWritten
                      ? 'bg-slate-900 border-slate-600 text-sky-200 hover:border-sky-400'
                      : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {q.qNum}
              </button>
            );
          })}
        </div>
      </div>

      {/* Layer 3 Priced Step Unlock Control (STRICTLY HIDDEN in Hermetic Layer 4!) */}
      {!isHermetic && (
        <div className="rounded-xl bg-slate-900/90 border border-slate-700 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          {unlockedHints[activeQ.id] ? (
            <div className="space-y-1">
              <div className="text-[11px] font-mono-num text-amber-400">
                Checkpoint Unlocked (Max credit capped at {(ARCHETYPES[activeQ.id].maxMarks - 0.5).toFixed(1)}/{ARCHETYPES[activeQ.id].maxMarks}.0m)
              </div>
              <ArabicCoachText text={ARCHETYPES[activeQ.id].briefingAr} className="text-xs text-slate-200" />
            </div>
          ) : (
            <>
              <span className="text-xs text-slate-400">
                Layer 3 Practice Estimate — Supported: need a checkpoint hint on Q{activeQ.qNum}?
              </span>
              <button
                type="button"
                onClick={() => setUnlockedHints((p) => ({ ...p, [activeQ.id]: true }))}
                className="min-h-[40px] px-3 rounded-lg bg-amber-500/15 border border-amber-500/50 text-amber-200 text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                <Unlock className="w-3.5 h-3.5" />
                Unlock Next Checkpoint (−0.5m cap)
              </button>
            </>
          )}
        </div>
      )}

      {/* Active Question Renderer */}
      {activeQ.kind === 'MCQ' && (
        <McqWidget
          key={activeQ.id}
          spec={activeQ.spec}
          selectedOptionId={mcqAnswers[activeQ.id] ?? ''}
          onSelect={(optId) => setMcqAnswers((p) => ({ ...p, [activeQ.id]: optId }))}
          hideSubmitButton
        />
      )}

      {activeQ.kind === 'SHORT' && (
        <ShortSolveWidget
          key={activeQ.id}
          spec={activeQ.spec}
          fadeLevel={0}
          hermeticMode={isHermetic}
          initialInputs={shortAnswers[activeQ.id]}
          onInputsChange={(vals) => setShortAnswers((p) => ({ ...p, [activeQ.id]: vals }))}
          onSubmit={(vals) => {
            setShortAnswers((p) => ({ ...p, [activeQ.id]: vals }));
            setActiveIdx((i) => Math.min(questions.length - 1, i + 1));
          }}
          hideSubmitButton
        />
      )}

      {activeQ.kind === 'M13' && (
        <M13RationalWidget
          key="exam-m13"
          spec={activeQ.spec}
          fadeLevel={0}
          hermeticMode={isHermetic}
          initialState={m13Sub}
          onStateChange={setM13Sub}
          onSubmit={(s) => {
            setM13Sub(s);
            setActiveIdx((i) => Math.min(questions.length - 1, i + 1));
          }}
        />
      )}

      {activeQ.kind === 'M15' && (
        <M15StdDevWidget
          key="exam-m15"
          spec={activeQ.spec}
          fadeLevel={0}
          hermeticMode={isHermetic}
          initialState={m15Sub}
          onStateChange={setM15Sub}
          onSubmit={(s) => {
            setM15Sub(s);
            setActiveIdx((i) => Math.min(questions.length - 1, i + 1));
          }}
        />
      )}

      {activeQ.kind === 'M16' && (
        <M16ProofWidget
          key="exam-m16"
          spec={activeQ.spec}
          fadeLevel={0}
          hermeticMode={isHermetic}
          initialState={m16Sub}
          onStateChange={setM16Sub}
          onSubmit={(s) => {
            setM16Sub(s);
            setActiveIdx((i) => Math.min(questions.length - 1, i + 1));
          }}
        />
      )}

      {activeQ.kind === 'M17' && (
        <M17QuadraticWidget
          key="exam-m17"
          spec={activeQ.spec}
          fadeLevel={0}
          hermeticMode={isHermetic}
          initialState={m17Sub}
          onStateChange={setM17Sub}
          onSubmit={(s) => {
            setM17Sub(s);
            setConfirmSubmitOpen(true);
          }}
        />
      )}

      {/* Prev / Next Navigation Footer */}
      <div className="flex items-center justify-between gap-2 pt-2">
        <button
          type="button"
          disabled={activeIdx === 0}
          onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
          className="min-h-[48px] px-5 rounded-xl bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 font-semibold text-sm"
        >
          Previous
        </button>
        {activeIdx < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setActiveIdx((i) => Math.min(questions.length - 1, i + 1))}
            className="flex-1 min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
          >
            Next Question (Q{activeQ.qNum + 1})
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmSubmitOpen(true)}
            className="flex-1 min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors"
          >
            Finish &amp; Open ROI Debrief
          </button>
        )}
      </div>

      {/* Submit Confirmation Modal */}
      {confirmSubmitOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#1E293B] border border-slate-700 p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <h3 className="text-base font-bold text-slate-100">Submit Blueprint Paper?</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Unanswered questions score 0.0 marks. Submitting locks this attempt and generates your deterministic 0.5-mark ECF breakdown and ROI Debrief.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(false)}
                className="flex-1 min-h-[48px] rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm"
              >
                Keep Working
              </button>
              <button
                type="button"
                onClick={handleGradeFullExam}
                className="flex-1 min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
              >
                Grade Paper Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
