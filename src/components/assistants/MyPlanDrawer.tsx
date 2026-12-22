import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Loader2,
  RefreshCw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { ARCHETYPES, BLUEPRINT_ORDER } from '../../data/archetypes';
import type { ArchetypeId, AserState } from '../../engine/math/types';
import {
  computeDaysLeftToExam,
  computeTotalSecuredMarks,
  getTopTacticalMissions,
} from '../../engine/state/aserStore';
import { audioArbitrator, type AudioStatus } from '../../lib/audioArbitrator';
import { ArabicCoachText } from '../common/KatexMath';

export interface DailyPlanMission {
  archetypeId: ArchetypeId;
  titleEn: string;
  actionType: 'mission' | 'rescue' | 'mock';
  marksGain: number;
  estMinutes: number;
  reasonAr: string;
}

export interface DailyPlanData {
  headlineAr: string;
  summaryAr: string;
  speakableScriptAr: string;
  missions: DailyPlanMission[];
  generatedAt: number;
  source: 'cloud' | 'deterministic';
}

export function buildPlanDiagnostics(state: AserState) {
  const daysLeft = computeDaysLeftToExam(state.examDateIso);
  const marks = computeTotalSecuredMarks(state);

  const weakArchetypes: Array<{ id: ArchetypeId; secured: number; max: number }> = [];
  const unstudiedArchetypes: Array<{ id: ArchetypeId; max: number }> = [];

  for (const id of BLUEPRINT_ORDER) {
    const p = state.archetypes[id];
    const attempted =
      p.memorization.cloneAttempts > 0 || p.memorization.gmAttempts > 0 || Boolean(p.lastAttemptAt);
    if (!attempted) {
      unstudiedArchetypes.push({ id, max: p.maxMarks });
    } else if (p.securedMarks < p.maxMarks || p.memorization.flaggedIllusion) {
      weakArchetypes.push({ id, secured: p.securedMarks, max: p.maxMarks });
    }
  }

  return {
    daysLeft,
    securedMarks: marks.total,
    totalMarks: 30,
    weakArchetypes,
    unstudiedArchetypes,
    recentTraps: state.recentTraps ?? [],
  };
}

/**
 * Deterministic ROI fallback ensuring My Plan ALWAYS delivers 3 actionable 1-tap missions
 * even offline or if the cloud API returns an empty list.
 */
export function buildDeterministicFallbackPlan(state: AserState): DailyPlanData {
  const diag = buildPlanDiagnostics(state);
  const topIds = getTopTacticalMissions(state, 3);
  const missions: DailyPlanMission[] = topIds.map((id) => {
    const meta = ARCHETYPES[id];
    const prog = state.archetypes[id];
    const marksGain = Number(Math.max(0.5, meta.maxMarks - prog.securedMarks).toFixed(1));
    const attempted = prog.memorization.cloneAttempts > 0 || Boolean(prog.lastAttemptAt);
    return {
      archetypeId: id,
      titleEn: `${meta.questionNumber} · ${meta.shortLabel}`,
      actionType: prog.consecutiveFails >= 2 ? 'rescue' : 'mission',
      marksGain,
      estMinutes: Math.max(12, Math.round(meta.estHoursToMastery * 45)),
      reasonAr: attempted
        ? `نقطة محتاجة تثبيت عشان نقفل +${marksGain} درجة في ${meta.questionNumber} من غير ما نقع في الفخ تاني.`
        : `لسه ما بدأناهوش وعليه ${meta.maxMarks} درجات مضمونين في المقالي بأعلى عائد في الساعة.`,
    };
  });

  const headlineAr = `خطة النهاردة: اقفل +${missions.reduce((s, m) => s + m.marksGain, 0).toFixed(1)} درجة`;
  const summaryAr = `بص يا آسر، فاضل ${diag.daysLeft} يوم على الامتحان ومضمّن ${diag.securedMarks.toFixed(1)} من 30 درجة. عندك ${diag.weakArchetypes.length} نقاط محتاجة تثبيت و ${diag.unstudiedArchetypes.length} أسئلة لسه ما اتفتحتش — التلات مهام دول مترتبين بأعلى درجات في الساعة عشان ترفع مجموعك أسرع ما يمكن.`;

  return {
    headlineAr,
    summaryAr,
    speakableScriptAr: `بص يا آسر، فاضل ${diag.daysLeft} يوم على الامتحان، ومضمّن ${diag.securedMarks} من 30 درجة. ركز النهاردة على التلات مهام دول بالترتيب عشان نقفل أعلى درجات مقالي في أسرع وقت.`,
    missions,
    generatedAt: Date.now(),
    source: 'deterministic',
  };
}

interface MyPlanDrawerProps {
  open: boolean;
  state: AserState;
  plan: DailyPlanData | null;
  loading: boolean;
  onRefresh: () => void;
  onLaunchMission: (mission: DailyPlanMission) => void;
  onClose: () => void;
}

export const MyPlanDrawer: React.FC<MyPlanDrawerProps> = ({
  open,
  state,
  plan,
  loading,
  onRefresh,
  onLaunchMission,
  onClose,
}) => {
  const [audioStatus, setAudioStatus] = useState<AudioStatus>('idle');
  const diag = buildPlanDiagnostics(state);
  const activePlan = plan ?? buildDeterministicFallbackPlan(state);

  useEffect(() => {
    if (!open) {
      audioArbitrator.stop();
      setAudioStatus('idle');
    }
  }, [open]);

  const handleToggleAudio = async () => {
    if (audioStatus === 'playing' || audioStatus === 'loading') {
      audioArbitrator.stop();
      setAudioStatus('idle');
      return;
    }
    await audioArbitrator.play({
      speechText: activePlan.speakableScriptAr || activePlan.summaryAr,
      mode: 'ar-EG-male',
      voiceVariant: 'Orus',
      onStatus: setAudioStatus,
    });
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[65] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="My Study Plan"
    >
      <div className="w-full max-w-xl max-h-[86dvh] rounded-t-2xl sm:rounded-2xl bg-[#1E293B] border-t sm:border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 bg-slate-900/95 border-b border-slate-700 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-100 truncate">My Plan · Daily Exam Strategy</div>
              <div className="text-[11px] font-mono-num text-slate-400 truncate">
                {diag.daysLeft}d left · {diag.securedMarks.toFixed(1)}/30 Secured ·{' '}
                {diag.weakArchetypes.length} Weak · {diag.unstudiedArchetypes.length} Unstudied
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={loading}
              onClick={onRefresh}
              className="min-h-[38px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sky-300 text-xs font-semibold flex items-center gap-1"
              aria-label="Refresh study plan"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh Plan</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] min-w-[38px] rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center"
              aria-label="Close My Plan"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Coach Headline + Summary + Listen */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-700 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-400">
                {loading ? 'Updating Daily Strategy…' : 'Today’s Coach Brief'}
              </span>
              <button
                type="button"
                onClick={handleToggleAudio}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                  audioStatus === 'playing'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-sky-500/15 border-sky-400/60 text-sky-200 hover:bg-sky-500/25'
                }`}
              >
                {audioStatus === 'loading' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Loading…
                  </>
                ) : audioStatus === 'playing' ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    Listen
                  </>
                )}
              </button>
            </div>

            <ArabicCoachText
              text={activePlan.headlineAr}
              className="text-base font-bold text-slate-100"
            />
            <ArabicCoachText
              text={activePlan.summaryAr}
              className="text-sm text-slate-300 leading-relaxed"
            />

            {/* Coverage snapshot */}
            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-2.5 py-2">
                <div className="text-[10px] font-semibold uppercase text-amber-300">Needs Repair</div>
                <div className="font-mono-num text-sm font-bold text-slate-100">
                  {diag.weakArchetypes.length} Archetypes
                </div>
              </div>
              <div className="rounded-lg bg-sky-500/10 border border-sky-500/30 px-2.5 py-2">
                <div className="text-[10px] font-semibold uppercase text-sky-300">Unstudied Yet</div>
                <div className="font-mono-num text-sm font-bold text-slate-100">
                  {diag.unstudiedArchetypes.length} Archetypes
                </div>
              </div>
            </div>
          </div>

          {/* 3 Concrete Priority Missions */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Priority Queue · Top 3 Missions
            </div>

            {activePlan.missions.map((mission, idx) => (
              <div
                key={`${mission.archetypeId}-${idx}`}
                className="rounded-xl bg-slate-900/90 border border-slate-700/90 p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-mono-num">
                      <span className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-400/40 text-sky-300 font-bold">
                        #{idx + 1} · {mission.archetypeId}
                      </span>
                      <span className="text-emerald-400 font-semibold">
                        +{mission.marksGain}m
                      </span>
                      <span className="text-slate-400">· ~{mission.estMinutes}m</span>
                    </div>
                    <div className="text-sm font-bold text-slate-100 mt-1 truncate">
                      {mission.titleEn}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLaunchMission(mission);
                    }}
                    className="min-h-[42px] px-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1 shrink-0 transition-colors"
                  >
                    <span>Start</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <ArabicCoachText
                  text={mission.reasonAr}
                  className="text-xs text-slate-300 leading-relaxed"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
