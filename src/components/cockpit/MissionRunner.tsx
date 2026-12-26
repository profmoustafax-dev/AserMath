import React, { useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  HelpCircle,
  RefreshCw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ARCHETYPES } from '../../data/archetypes';
import { genMcq, genShortSolve, gradeShortSolve } from '../../engine/math/genM01toM12';
import { genQ13, gradeQ13, type Q13Submission } from '../../engine/math/genQ13';
import { genSD, gradeSD, type Q15Submission } from '../../engine/math/genQ15';
import { genQ16, gradeProof, type ProofSubmission } from '../../engine/math/genQ16';
import { genQ17, gradeQ17, type Q17Submission } from '../../engine/math/genQ17';
import type {
  ArchetypeId,
  AserState,
  FadeLevel,
  PrereqId,
  RescueCheckpoint,
  StepMarkItem,
  StudyStage,
  WiseFeedback,
} from '../../engine/math/types';
import { apiUrl, STUDENT_ALIAS, SUBJECT_ID } from '../../lib/apiConfig';
import { AudioBriefingBar } from '../common/AudioBriefingBar';
import { ArabicCoachText, InlineMathText, KatexMath } from '../common/KatexMath';
import { ArchetypeWhiteboard } from '../whiteboard/ArchetypeWhiteboard';
import { M13RationalWidget } from '../widgets/M13RationalWidget';
import { M15StdDevWidget } from '../widgets/M15StdDevWidget';
import { M16ProofWidget } from '../widgets/M16ProofWidget';
import { M17QuadraticWidget } from '../widgets/M17QuadraticWidget';
import { McqWidget, ShortSolveWidget } from '../widgets/McqAndShortWidgets';

interface MissionRunnerProps {
  archetypeId: ArchetypeId;
  state: AserState;
  restoredCheckpoint?: RescueCheckpoint | null;
  onExit: () => void;
  onLaunchToolUnlock: (checkpoint: RescueCheckpoint) => void;
  onRecordAttempt: (params: {
    archetypeId: ArchetypeId;
    earnedMarks: number;
    maxMarks: number;
    passed: boolean;
    wasSupported: boolean;
    isOfficialModel: boolean;
    pickedEcho?: boolean;
    conceptualIssue?: boolean;
    trapCode?: string;
  }) => void;
  onClearCheckpoint: () => void;
}

interface UnifiedGradeOutput {
  earnedMarks: number;
  maxMarks: number;
  steps: StepMarkItem[];
  feedback: WiseFeedback;
  passed: boolean;
  conceptualIssue?: boolean;
  pickedEcho?: boolean;
}

export const MissionRunner: React.FC<MissionRunnerProps> = ({
  archetypeId,
  state,
  restoredCheckpoint,
  onExit,
  onLaunchToolUnlock,
  onRecordAttempt,
  onClearCheckpoint,
}) => {
  const meta = ARCHETYPES[archetypeId];
  const prog = state.archetypes[archetypeId];

  const isRestoring =
    restoredCheckpoint !== null &&
    restoredCheckpoint !== undefined &&
    restoredCheckpoint.archetypeId === archetypeId;

  const [stage, setStage] = useState<StudyStage>(isRestoring ? 'SELF_CORRECTION' : 'BRIEFING');
  const [seed, setSeed] = useState<number>(() =>
    isRestoring ? restoredCheckpoint.seed : Math.floor(Date.now() % 100000) + archetypeId.charCodeAt(2) * 13
  );
  const [asymmetricTransfer, setAsymmetricTransfer] = useState<boolean>(false);
  const [activeFade, setActiveFade] = useState<FadeLevel>(() =>
    isRestoring ? 1 : prog.fadeLevel
  );
  const [wasSupportedRound, setWasSupportedRound] = useState<boolean>(isRestoring);

  // Stage 2 Thinking controls (optional 1-tap plan + Sure/Unsure)
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<'sure' | 'unsure' | null>(null);

  // Live draft state preserved across 90-sec Tool Unlock (RescueCheckpoint!)
  const [draftState, setDraftState] = useState<unknown>(() =>
    isRestoring ? restoredCheckpoint.savedState : undefined
  );
  const [mcqChoice, setMcqChoice] = useState<string>('');
  const [widgetKey, setWidgetKey] = useState<number>(1);

  // Latest grading output
  const [gradeResult, setGradeResult] = useState<UnifiedGradeOutput | null>(null);
  const [cloudTipAr, setCloudTipAr] = useState<string | null>(null);
  const [cloudLoading, setCloudLoading] = useState<boolean>(false);
  const [showInlineWhiteboard, setShowInlineWhiteboard] = useState<boolean>(false);

  // Generate deterministic problem spec for the current archetype + seed
  const spec = useMemo(() => {
    if (archetypeId === 'M13') return { kind: 'M13' as const, data: genQ13(seed) };
    if (archetypeId === 'M15') return { kind: 'M15' as const, data: genSD(seed) };
    if (archetypeId === 'M16') return { kind: 'M16' as const, data: genQ16(seed) };
    if (archetypeId === 'M17') return { kind: 'M17' as const, data: genQ17(seed, { asymmetricTransfer }) };
    if (archetypeId === 'M10' || archetypeId === 'M11' || archetypeId === 'M12' || archetypeId === 'M14') {
      return { kind: 'SHORT' as const, data: genShortSolve(archetypeId, seed) };
    }
    return { kind: 'MCQ' as const, data: genMcq(archetypeId, seed) };
  }, [archetypeId, seed, asymmetricTransfer]);

  const handleDraftChange = useCallback((val: unknown) => {
    setDraftState(val);
  }, []);

  const finishGrading = (res: UnifiedGradeOutput) => {
    setGradeResult(res);
    setCloudTipAr(null);
    const supported = wasSupportedRound || stage === 'SELF_CORRECTION' || activeFade >= 2;
    onRecordAttempt({
      archetypeId,
      earnedMarks: res.earnedMarks,
      maxMarks: res.maxMarks,
      passed: res.passed,
      wasSupported: supported,
      isOfficialModel: false,
      pickedEcho: res.pickedEcho,
      conceptualIssue: res.conceptualIssue,
      trapCode: res.feedback.trapCode,
    });
    if (res.passed && isRestoring) {
      onClearCheckpoint();
    }
    setStage('DIAGNOSIS');
  };

  const handleSubmitM13 = (sub: Q13Submission) => {
    if (spec.kind !== 'M13') return;
    setDraftState(sub);
    const g = gradeQ13(spec.data, sub);
    finishGrading({
      ...g,
      conceptualIssue: Boolean(g.feedback.rescueNodeId),
    });
  };

  const handleSubmitM15 = (sub: Q15Submission) => {
    if (spec.kind !== 'M15') return;
    setDraftState(sub);
    const g = gradeSD(spec.data, sub);
    finishGrading({
      ...g,
      conceptualIssue: g.negativeSquareTrapDetected || Boolean(g.feedback.rescueNodeId),
    });
  };

  const handleSubmitM16 = (sub: ProofSubmission) => {
    if (spec.kind !== 'M16') return;
    setDraftState(sub);
    const g = gradeProof(spec.data, sub);
    finishGrading({
      ...g,
      conceptualIssue: Boolean(g.vertexOrderRejected || g.feedback.rescueNodeId),
    });
  };

  const handleSubmitM17 = (sub: Q17Submission) => {
    if (spec.kind !== 'M17') return;
    setDraftState(sub);
    const g = gradeQ17(spec.data, sub);
    finishGrading({
      ...g,
      conceptualIssue: g.signFlipVertexTrap || Boolean(g.feedback.rescueNodeId),
    });
  };

  const handleSubmitShort = (vals: Record<string, string>) => {
    if (spec.kind !== 'SHORT') return;
    setDraftState(vals);
    const g = gradeShortSolve(spec.data, vals);
    finishGrading({
      ...g,
      conceptualIssue: !g.passed,
    });
  };

  const handleSubmitMcq = () => {
    if (spec.kind !== 'MCQ' || !mcqChoice) return;
    const chosen = spec.data.options.find((o) => o.id === mcqChoice);
    const correct = chosen?.isCorrect ?? false;
    const earned = correct ? 1 : 0;
    const feedback: WiseFeedback = correct
      ? {
          creditAr: 'ممتاز يا آسر — درجة كاملة على سؤال الـ MCQ ده.',
          trapAr: 'لقطت الفكرة من غير ما تقع في الاختيارات الخادعة.',
          fixAr: 'كمّل على نسخة تانية بأرقام مختلفة عشان نثبّت الدرجة.',
          speechAr: 'تمام يا آسر، إجابة مظبوطة وخدت الدرجة كاملة. يلا نأكدها بسؤال جديد.',
        }
      : {
          creditAr: 'وقوفك على الفخ ده دلوقتي هيحميك منه في ورقة الامتحان.',
          trapAr: chosen?.trapNoteAr ?? 'راجع خطوة التعويض والإشارات في السؤال ده.',
          fixAr: spec.data.solutionAr,
          speechAr: spec.data.solutionSpeechAr,
          rescueNodeId: spec.data.rescueNodeId,
          trapCode: chosen?.trapCode ?? 'mcq_trap',
        };

    finishGrading({
      earnedMarks: earned,
      maxMarks: 1,
      steps: [
        {
          id: 'mcq-ans',
          label: 'Final MCQ Selection',
          maxMarks: 1,
          earnedMarks: earned,
          status: correct ? 'earned' : 'trap',
          authority: 'practice-estimate',
        },
      ],
      feedback,
      passed: correct,
      pickedEcho: chosen?.isBookletEcho,
      conceptualIssue: !correct,
    });
  };

  const handleRequestCloudTip = async () => {
    if (!state.cloudCoachEnabled || !gradeResult) return;
    setCloudLoading(true);
    try {
      const res = await fetch(apiUrl('/api/coach'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: SUBJECT_ID,
          studentAlias: STUDENT_ALIAS,
          archetypeId,
          archetypeTitle: meta.titleEn,
          earnedMarks: gradeResult.earnedMarks,
          maxMarks: gradeResult.maxMarks,
          trapCode: gradeResult.feedback.trapCode ?? 'general_step',
          failedStep:
            gradeResult.steps.find((s) => s.status === 'trap' || s.status === 'missed')?.label ??
            'Verification step',
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { tipAr?: string };
        if (data.tipAr) setCloudTipAr(data.tipAr);
      }
    } catch {
      // Offline core remains completely unaffected
    } finally {
      setCloudLoading(false);
    }
  };

  const startSelfCorrection = () => {
    setWasSupportedRound(true);
    setGradeResult(null);
    setStage('SELF_CORRECTION');
  };

  const startUnseenClone = (isTransfer = false) => {
    setSeed((s) => s + 137);
    setAsymmetricTransfer(isTransfer);
    setDraftState(undefined);
    setMcqChoice('');
    setGradeResult(null);
    setCloudTipAr(null);
    setWasSupportedRound(false);
    // Unseen independent practice runs at fadeLevel = 0!
    setActiveFade(0);
    setWidgetKey((k) => k + 1);
    setStage(isTransfer ? 'TRANSFER' : 'INDEPENDENT');
  };

  const triggerFadedStepDown = () => {
    setSeed((s) => s + 53);
    setDraftState(undefined);
    setMcqChoice('');
    setGradeResult(null);
    setWasSupportedRound(true);
    setActiveFade(3);
    setWidgetKey((k) => k + 1);
    setStage('QUESTION');
  };

  const openRescueWithCheckpoint = (nodeId: PrereqId) => {
    const failedStep =
      gradeResult?.steps.find((s) => s.status === 'trap' || s.status === 'missed')?.label ??
      meta.titleEn;
    onLaunchToolUnlock({
      archetypeId,
      seed,
      savedState: draftState,
      failedStepLabel: failedStep,
      rescueNodeId: nodeId,
      createdAt: Date.now(),
    });
  };

  const stageLabel: Record<StudyStage, string> = {
    BRIEFING: 'Stage 1 · Visual Briefing',
    THINKING: 'Stage 2 · First-Move Plan',
    QUESTION: `Solve · Fade L${activeFade}`,
    DIAGNOSIS: 'Stage 3–4 · Wise Feedback',
    RESCUE: '90s Tool Unlock',
    SELF_CORRECTION: 'Stage 5 · Fix Failed Step',
    INDEPENDENT: 'Stage 6 · Unseen Clone (Fade 0)',
    TRANSFER: 'Stage 7 · Knowledge Transfer',
    DELAYED_CHECK: 'Stage 8 · Delayed Mastery',
  };

  // 2-Fail Circuit Breaker & 3-Fail Park Status
  const hitTwoFailBreaker = gradeResult && !gradeResult.passed && prog.consecutiveFails === 2;
  const hitThreeFailPark = gradeResult && !gradeResult.passed && prog.consecutiveFails >= 3;

  return (
    <div className="space-y-4 pb-8">
      {/* Mission Header */}
      <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] min-w-[44px] rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center shrink-0 hover:border-sky-400"
            aria-label="Back to Exam Cockpit"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="text-[11px] font-mono-num text-sky-400">
              {meta.id} · {meta.questionNumber} · {stageLabel[stage]}
            </div>
            <h1 className="text-sm sm:text-base font-bold text-slate-100 truncate">{meta.titleEn}</h1>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono-num text-sm font-bold text-emerald-400">
            {prog.securedMarks.toFixed(1)}/{meta.maxMarks}.0m
          </div>
          <div className="text-[10px] text-slate-400">Secured</div>
        </div>
      </div>

      {/* Restored Checkpoint Banner */}
      {isRestoring && stage === 'SELF_CORRECTION' && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/40 p-3 text-xs text-emerald-200 flex items-center justify-between gap-2">
          <span>
            Tool unlocked — your exact work on <strong>{meta.id}</strong> has been restored. Fix the flagged step and tap Check Step.
          </span>
        </div>
      )}

      {/* STAGE 1: Visual Whiteboard + Deep Cairo Tutor Briefing */}
      {stage === 'BRIEFING' && (
        <div className="space-y-4">
          <ArchetypeWhiteboard targetId={archetypeId} />

          <AudioBriefingBar
            clipId={meta.briefingClipId}
            transcriptAr={meta.briefingAr}
            speechAr={meta.briefingSpeechAr}
            voiceVariant="Orus"
            labelEn={`Cairo Tutor Walkthrough · ${meta.questionNumber}`}
            englishTerms={meta.examEnglishTerms}
          />

          <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Unseen Mastery Gate</span>
              <span className="font-mono-num text-sky-400">Fade Level {activeFade}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every problem is freshly generated from clean roots so you lock genuine exam skill — never booklet memorization. Need a quick tool? You can pause mid-question for a 90-second Tool Unlock without losing your work.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => setStage('THINKING')}
                className="flex-1 min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Compass className="w-4 h-4" />
                Plan First Move (10s)
              </button>
              <button
                type="button"
                onClick={() => setStage('QUESTION')}
                className="min-h-[48px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-semibold text-sm transition-colors"
              >
                Jump Straight to Solve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2: Optional 1-Tap First-Move Plan + Sure/Unsure */}
      {stage === 'THINKING' && (
        <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-mono-num text-sky-400">Stage 2 · Strategic Thinking</div>
            <h2 className="text-sm font-bold text-slate-100">
              Before touching numbers, what is your exact first move on {meta.questionNumber}?
            </h2>
          </div>

          <div className="space-y-2">
            {meta.firstMoveOptions.map((opt) => {
              const chosen = selectedPlanId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedPlanId(opt.id)}
                  className={`w-full min-h-[48px] p-3 rounded-xl border text-left text-xs sm:text-sm font-medium transition-colors ${
                    chosen
                      ? opt.isCorrect
                        ? 'bg-emerald-500/15 border-emerald-400 text-emerald-100'
                        : 'bg-amber-500/15 border-amber-400 text-amber-100'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <InlineMathText text={opt.labelEn} />
                </button>
              );
            })}
          </div>

          {selectedPlanId && (
            <div className="rounded-lg bg-slate-900/90 border border-slate-700 p-3 text-xs text-slate-300">
              {meta.firstMoveOptions.find((o) => o.id === selectedPlanId)?.isCorrect
                ? 'Solid plan — locked in. Now execute step by step.'
                : 'Watch out — that move falls into the classic exam trap. Pick the first-step rule from the briefing above.'}
            </div>
          )}

          {/* Confidence Check */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-400">Current confidence:</span>
            <div className="flex gap-2">
              {(['sure', 'unsure'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setConfidence(c)}
                  className={`min-h-[40px] px-4 rounded-lg border text-xs font-semibold capitalize transition-colors ${
                    confidence === c
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStage('QUESTION')}
            className="w-full min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            Start Solving
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ACTIVE SOLVE WIDGET (Stages: QUESTION, SELF_CORRECTION, INDEPENDENT, TRANSFER) */}
      {(stage === 'QUESTION' ||
        stage === 'SELF_CORRECTION' ||
        stage === 'INDEPENDENT' ||
        stage === 'TRANSFER') && (
        <div className="space-y-3">
          {/* Quick Mid-Question Whiteboard & Tool Unlock Bar */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-400 truncate">
              {stage === 'INDEPENDENT'
                ? 'Unseen clone (independent — full mark credit)'
                : stage === 'TRANSFER'
                  ? 'Transfer variant (flipped / asymmetric check)'
                  : stage === 'SELF_CORRECTION'
                    ? 'Edit only the flagged step — prior work preserved'
                    : `Worked-example scaffold: Level ${activeFade}`}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {stage !== 'INDEPENDENT' && stage !== 'TRANSFER' && (
                <button
                  type="button"
                  onClick={() => setShowInlineWhiteboard((v) => !v)}
                  className={`min-h-[36px] px-2.5 rounded-lg border font-semibold flex items-center gap-1 transition-colors ${
                    showInlineWhiteboard
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-800 border-slate-700 hover:border-sky-400 text-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Board
                </button>
              )}
              {meta.prereqIds[0] && (
                <button
                  type="button"
                  onClick={() => openRescueWithCheckpoint(meta.prereqIds[0])}
                  className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 border border-slate-700 hover:border-sky-400 text-sky-300 font-semibold flex items-center gap-1 shrink-0"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  Tool ({meta.prereqIds[0]})
                </button>
              )}
            </div>
          </div>

          {showInlineWhiteboard && stage !== 'INDEPENDENT' && stage !== 'TRANSFER' && (
            <ArchetypeWhiteboard targetId={archetypeId} compact />
          )}

          {spec.kind === 'M13' && (
            <M13RationalWidget
              key={`m13-${widgetKey}-${seed}`}
              spec={spec.data}
              fadeLevel={activeFade}
              initialState={draftState as Q13Submission | undefined}
              onStateChange={handleDraftChange}
              onSubmit={handleSubmitM13}
            />
          )}

          {spec.kind === 'M15' && (
            <M15StdDevWidget
              key={`m15-${widgetKey}-${seed}`}
              spec={spec.data}
              fadeLevel={activeFade}
              initialState={draftState as Q15Submission | undefined}
              onStateChange={handleDraftChange}
              onSubmit={handleSubmitM15}
            />
          )}

          {spec.kind === 'M16' && (
            <M16ProofWidget
              key={`m16-${widgetKey}-${seed}`}
              spec={spec.data}
              fadeLevel={activeFade}
              initialState={draftState as ProofSubmission | undefined}
              onStateChange={handleDraftChange}
              onSubmit={handleSubmitM16}
            />
          )}

          {spec.kind === 'M17' && (
            <M17QuadraticWidget
              key={`m17-${widgetKey}-${seed}`}
              spec={spec.data}
              fadeLevel={activeFade}
              initialState={draftState as Q17Submission | undefined}
              onStateChange={handleDraftChange}
              onSubmit={handleSubmitM17}
            />
          )}

          {spec.kind === 'SHORT' && (
            <ShortSolveWidget
              key={`short-${widgetKey}-${seed}`}
              spec={spec.data}
              fadeLevel={activeFade}
              initialInputs={draftState as Record<string, string> | undefined}
              onInputsChange={handleDraftChange}
              onSubmit={handleSubmitShort}
            />
          )}

          {spec.kind === 'MCQ' && (
            <McqWidget
              key={`mcq-${widgetKey}-${seed}`}
              spec={spec.data}
              selectedOptionId={mcqChoice}
              onSelect={setMcqChoice}
              onSubmit={handleSubmitMcq}
            />
          )}
        </div>
      )}

      {/* STAGE 3–4: DIAGNOSTIC 0.5-MARK ECF BREAKDOWN & 3-BEAT WISE FEEDBACK */}
      {stage === 'DIAGNOSIS' && gradeResult && (
        <div className="space-y-4">
          {/* Score Banner (Emerald for pass, Calm Amber for diagnostic trap — NEVER harsh red!) */}
          <div
            className={`rounded-xl p-4 border ${
              gradeResult.passed
                ? 'bg-emerald-500/10 border-emerald-500/50'
                : 'bg-amber-500/10 border-amber-500/50'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {gradeResult.passed ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
                )}
                <div>
                  <div className="text-sm font-bold text-slate-100">
                    {gradeResult.passed
                      ? 'Checkpoint Passed'
                      : 'Diagnostic Trap Located — Easy Fix'}
                  </div>
                  <div className="text-xs text-slate-400">
                    Authority: Practice Estimate (0.5m Positive ECF)
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div
                  className={`font-mono-num text-xl font-bold ${
                    gradeResult.passed ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {gradeResult.earnedMarks.toFixed(1)} / {gradeResult.maxMarks}.0
                </div>
                <div className="text-[11px] text-slate-400">Marks</div>
              </div>
            </div>
          </div>

          {/* 3-Beat Masculine Cairo Wise Feedback Card + Voice */}
          <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3">
            <AudioBriefingBar
              transcriptAr={`${gradeResult.feedback.creditAr} ${gradeResult.feedback.trapAr} ${gradeResult.feedback.fixAr}`}
              speechAr={gradeResult.feedback.speechAr}
              voiceVariant="Orus"
              labelEn="3-Beat Wise Feedback"
              compact
            />

            <div className="grid grid-cols-1 gap-2 text-xs">
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-400 block mb-0.5">
                  1. Earned Credit
                </span>
                <ArabicCoachText text={gradeResult.feedback.creditAr} className="text-slate-100" />
              </div>
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-400 block mb-0.5">
                  2. Exact Trap
                </span>
                <ArabicCoachText text={gradeResult.feedback.trapAr} className="text-slate-100" />
              </div>
              <div className="rounded-lg bg-sky-500/10 border border-sky-500/30 p-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-sky-400 block mb-0.5">
                  3. Immediate Fix
                </span>
                <ArabicCoachText text={gradeResult.feedback.fixAr} className="text-slate-100" />
              </div>
            </div>

            {/* Optional Cloud Coach Deeper Cairo Explanation (Strictly Opt-in) */}
            {state.cloudCoachEnabled && !gradeResult.passed && (
              <div className="pt-1">
                {cloudTipAr ? (
                  <div className="rounded-lg bg-slate-900 border border-sky-500/40 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-sky-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Extra Cairo Breakdown
                    </div>
                    <ArabicCoachText text={cloudTipAr} className="text-xs text-slate-200" />
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={cloudLoading}
                    onClick={handleRequestCloudTip}
                    className="min-h-[40px] px-3 rounded-lg bg-slate-800 border border-slate-700 hover:border-sky-400 text-xs font-semibold text-sky-300 flex items-center gap-1.5"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {cloudLoading ? 'Preparing Cairo note…' : 'Need a different Cairo explanation?'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 0.5-Mark Step Breakdown Table */}
          <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-300">Step-by-Step ECF Breakdown</div>
            <div className="space-y-1.5">
              {gradeResult.steps.map((st) => (
                <div
                  key={st.id}
                  className="rounded-lg bg-slate-900/80 border border-slate-700/70 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="text-slate-200 font-medium"><InlineMathText text={st.label} /></div>
                    {st.noteAr && <ArabicCoachText text={st.noteAr} className="text-[11px] text-amber-300 mt-0.5" />}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[10px] font-semibold uppercase ${
                        st.status === 'earned'
                          ? 'text-emerald-400'
                          : st.status === 'ecf'
                            ? 'text-sky-400'
                            : 'text-amber-400'
                      }`}
                    >
                      {st.status === 'ecf' ? 'ECF' : st.status}
                    </span>
                    <span className="font-mono-num font-bold text-slate-100">
                      {st.earnedMarks.toFixed(1)}/{st.maxMarks.toFixed(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Verified Final Reference Key for Self-Check */}
            {spec.kind === 'M13' && (
              <div className="pt-2 border-t border-slate-700/70 text-xs text-slate-300 flex flex-wrap items-center gap-2">
                <span>Key:</span>
                <KatexMath
                  latex={`D_f = \\mathbb{R} \\setminus \\{${spec.data.excludedDomain.join(', ')}\\},\\quad ${spec.data.simplifiedLatex}`}
                />
              </div>
            )}
            {spec.kind === 'M15' && (
              <div className="pt-2 border-t border-slate-700/70 text-xs text-slate-300 flex flex-wrap items-center gap-2">
                <span>Key:</span>
                <KatexMath
                  latex={`\\bar{x} = ${spec.data.mean},\\; \\Sigma(x-\\bar{x})^2 = ${spec.data.sumSquaredDeviations},\\; \\sigma = ${spec.data.sigma}`}
                />
              </div>
            )}
            {spec.kind === 'M16' && (
              <div className="pt-2 border-t border-slate-700/70 text-xs text-slate-300 flex flex-wrap items-center gap-2">
                <span>Key:</span>
                <KatexMath
                  latex={`\\triangle ABE \\sim \\triangle CDE\\text{ (AA)},\\; EC = ${spec.data.ec}\\text{ cm}`}
                />
              </div>
            )}
            {spec.kind === 'M17' && (
              <div className="pt-2 border-t border-slate-700/70 text-xs text-slate-300 flex flex-wrap items-center gap-2">
                <span>Key:</span>
                <KatexMath
                  latex={`\\text{Vertex } (${spec.data.h}, ${spec.data.k}),\\; x = ${spec.data.h},\\; ${spec.data.extremeType} = ${spec.data.extremeValue}`}
                />
              </div>
            )}
            {spec.kind === 'SHORT' && (
              <div className="pt-2 border-t border-slate-700/70 text-xs text-slate-300 overflow-x-auto">
                <KatexMath latex={spec.data.solutionLatex} />
              </div>
            )}
          </div>

          {/* 2-Fail Circuit Breaker / 3-Fail Calm Park / Next Stage Actions */}
          {hitThreeFailPark ? (
            <div className="rounded-xl bg-[#1E293B] border border-amber-500/50 p-4 space-y-3">
              <div className="text-sm font-bold text-slate-100">Parked Cleanly for Tomorrow</div>
              <ArabicCoachText
                text="بص يا آسر، دماغك شغالة تمام بس التكرار ورا بعض على نفس النقطة بيقفل التركيز. هنركن السؤال ده لبكرة ونقفل دلوقتي بنقطة أسهل تثبّت ثقتك."
                className="text-sm text-slate-200"
              />
              <div className="flex flex-col sm:flex-row gap-2">
                {gradeResult.feedback.rescueNodeId && (
                  <button
                    type="button"
                    onClick={() => openRescueWithCheckpoint(gradeResult.feedback.rescueNodeId!)}
                    className="flex-1 min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Wrench className="w-4 h-4" />
                    Quick 90s Tool Unlock ({gradeResult.feedback.rescueNodeId})
                  </button>
                )}
                <button
                  type="button"
                  onClick={onExit}
                  className="min-h-[48px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
                >
                  Return to Cockpit (Winnable Mission)
                </button>
              </div>
            </div>
          ) : hitTwoFailBreaker ? (
            <div className="rounded-xl bg-[#1E293B] border border-amber-500/50 p-4 space-y-3">
              <div className="text-sm font-bold text-amber-300">
                2-Fail Circuit Breaker — Stepping Down to Faded Example
              </div>
              <ArabicCoachText
                text="مش هنعيد نفس المحاولة على البارد يا آسر. افتح أداة الـ 90 ثانية أو حل نسخة بنص الخطوات متجاوبة الأول عشان تمسك الإيقاع."
                className="text-sm text-slate-200"
              />
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() =>
                    openRescueWithCheckpoint(gradeResult.feedback.rescueNodeId ?? meta.prereqIds[0])
                  }
                  className="flex-1 min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Wrench className="w-4 h-4" />
                  Launch 90s Tool Unlock
                </button>
                <button
                  type="button"
                  onClick={triggerFadedStepDown}
                  className="flex-1 min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm"
                >
                  Try Faded Worked Example (L3)
                </button>
              </div>
            </div>
          ) : !gradeResult.passed ? (
            <div className="flex flex-col sm:flex-row gap-2">
              {gradeResult.feedback.rescueNodeId && (
                <button
                  type="button"
                  onClick={() => openRescueWithCheckpoint(gradeResult.feedback.rescueNodeId!)}
                  className="flex-1 min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Wrench className="w-4 h-4" />
                  90s Tool Unlock ({gradeResult.feedback.rescueNodeId})
                </button>
              )}
              <button
                type="button"
                onClick={startSelfCorrection}
                className="flex-1 min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Fix Only Failed Step
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => startUnseenClone(false)}
                className="flex-1 min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2"
              >
                <ArrowRight className="w-4 h-4" />
                Stage 6: Solve Unseen Clone (Fade 0)
              </button>
              {(archetypeId === 'M17' || archetypeId === 'M13' || archetypeId === 'M16') && (
                <button
                  type="button"
                  onClick={() => startUnseenClone(true)}
                  className="min-h-[48px] px-4 rounded-xl bg-sky-500/15 border border-sky-400 text-sky-200 hover:bg-sky-500/25 font-semibold text-sm"
                >
                  Stage 7: Transfer Variant
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
