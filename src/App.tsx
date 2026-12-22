import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  FilePenLine,
  LayoutGrid,
  Play,
  RotateCcw,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { ARCHETYPES } from './data/archetypes';
import {
  computeArchetypeRoi,
  computeDaysLeftToExam,
  computeTotalSecuredMarks,
  createInitialState,
  getTopTacticalMissions,
  loadAserState,
  recordArchetypeAttempt,
  recordExamAttempt,
  recordPaperDailyCheck,
  recordRescueCompleted,
  saveAserState,
  setActiveCheckpoint,
  setIfThenPlan,
} from './engine/state/aserStore';
import type {
  ArchetypeId,
  AserState,
  ExamAttemptRecord,
  PrereqId,
  RescueCheckpoint,
} from './engine/math/types';
import { ExamRunner } from './components/cockpit/ExamRunner';
import { MissionRunner } from './components/cockpit/MissionRunner';
import { ModelsArchiveTab } from './components/cockpit/ModelsArchiveTab';
import { SkillMapTab } from './components/cockpit/SkillMapTab';
import { ToolUnlockModal } from './components/cockpit/ToolUnlockModal';

type NavTab = 'cockpit' | 'models' | 'mirror' | 'map';

const IF_THEN_CUES = [
  { cue: 'After Maghrib', action: '1 tactical mission (20 min)' },
  { cue: 'After Dinner', action: '1 written archetype + 1 paper check' },
  { cue: 'Before Sleep', action: '1 quick 15-min review mission' },
];

const DAILY_PAPER_ROTATION: ArchetypeId[] = ['M15', 'M13', 'M16', 'M17', 'M14'];

export default function App() {
  const [state, setState] = useState<AserState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<NavTab>('cockpit');

  // Active focused runner overlays (mission or exam)
  const [activeMission, setActiveMission] = useState<{
    archetypeId: ArchetypeId;
    restoredCheckpoint?: RescueCheckpoint | null;
  } | null>(null);
  const [activeExam, setActiveExam] = useState<{
    layer: 'L3_MOCK' | 'L4_MIRROR';
    mirrorModelNumber?: 12 | 13 | 14;
  } | null>(null);
  const [activeToolUnlock, setActiveToolUnlock] = useState<{
    nodeId: PrereqId;
    checkpoint?: RescueCheckpoint;
  } | null>(null);

  useEffect(() => {
    let alive = true;
    loadAserState().then((loaded) => {
      if (alive) {
        setState(loaded);
        setHydrated(true);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      void saveAserState(state);
    }
  }, [state, hydrated]);

  const marks = useMemo(() => computeTotalSecuredMarks(state), [state]);
  const daysLeft = useMemo(() => computeDaysLeftToExam(state.examDateIso), [state.examDateIso]);
  // Anti-Overload Law: surface AT MOST 2 high-ROI 15-25 min tactical missions on Home Cockpit!
  const topTwoMissions = useMemo(() => getTopTacticalMissions(state, 2), [state]);

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayPaperLog = state.paperLogs.find((l) => l.dateIso === todayIso);
  const todayPaperArchetype =
    DAILY_PAPER_ROTATION[new Date().getDate() % DAILY_PAPER_ROTATION.length];

  const handleLaunchArchetype = (id: ArchetypeId, restoredCheckpoint?: RescueCheckpoint | null) => {
    setActiveExam(null);
    setActiveMission({ archetypeId: id, restoredCheckpoint });
  };

  const handleLaunchToolFromMission = (checkpoint: RescueCheckpoint) => {
    setState((prev) => setActiveCheckpoint(prev, checkpoint));
    setActiveToolUnlock({ nodeId: checkpoint.rescueNodeId, checkpoint });
  };

  const handleToolUnlocked = (nodeId: PrereqId) => {
    setState((prev) => recordRescueCompleted(prev, nodeId));
    const cp = activeToolUnlock?.checkpoint ?? state.activeCheckpoint;
    setActiveToolUnlock(null);
    if (cp) {
      setActiveMission({ archetypeId: cp.archetypeId, restoredCheckpoint: cp });
    }
  };

  const handleCompleteExam = (record: ExamAttemptRecord) => {
    setState((prev) => recordExamAttempt(prev, record));
  };

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'cockpit', label: 'Cockpit', icon: <Target className="w-4 h-4" /> },
    { id: 'models', label: 'Models', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'mirror', label: 'Mirror', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'map', label: 'Map', icon: <LayoutGrid className="w-4 h-4" /> },
  ];

  const isRunningFocusedFlow = activeMission !== null || activeExam !== null;

  return (
    <div className="min-h-screen bg-[#0F172A] text-[#F8FAFC] flex flex-col">
      {/* Top 3-Zone Navigation Bar (Clean, single-line, <= 56px height) */}
      <header className="sticky top-0 z-30 h-14 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-800 px-3 sm:px-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setActiveMission(null);
            setActiveExam(null);
            setTab('cockpit');
          }}
          className="flex items-center gap-2 shrink-0 text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/50 flex items-center justify-center font-mono-num text-xs font-extrabold text-sky-400">
            A3
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold text-slate-100 whitespace-nowrap">Project Aser</div>
            <div className="text-[10px] text-slate-400 whitespace-nowrap">Prep 3 Math · Term 1</div>
          </div>
        </button>

        {/* Desktop Nav Tabs */}
        <nav className="hidden sm:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = !isRunningFocusedFlow && tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveMission(null);
                  setActiveExam(null);
                  setTab(item.id);
                }}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-sky-500/15 text-sky-300 border border-sky-400/40'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/70'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Single Right Primary Action */}
        <button
          type="button"
          onClick={() => {
            setActiveMission(null);
            setActiveExam({ layer: 'L4_MIRROR', mirrorModelNumber: 12 });
          }}
          className="min-h-[40px] px-3.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs whitespace-nowrap transition-colors shrink-0"
        >
          Mirror Exam
        </button>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 pt-4 pb-24 sm:pb-10">
        {activeMission ? (
          <MissionRunner
            archetypeId={activeMission.archetypeId}
            state={state}
            restoredCheckpoint={activeMission.restoredCheckpoint}
            onExit={() => setActiveMission(null)}
            onLaunchToolUnlock={handleLaunchToolFromMission}
            onRecordAttempt={(params) =>
              setState((prev) => recordArchetypeAttempt(prev, params))
            }
            onClearCheckpoint={() => setState((prev) => setActiveCheckpoint(prev, null))}
          />
        ) : activeExam ? (
          <ExamRunner
            layer={activeExam.layer}
            mirrorModelNumber={activeExam.mirrorModelNumber}
            governorate={state.governorate}
            onCompleteExam={handleCompleteExam}
            onLaunchRoiMission={(id) => handleLaunchArchetype(id)}
            onExit={() => setActiveExam(null)}
          />
        ) : (
          <>
            {/* === TAB 1: HOME EXAM COCKPIT (ANTI-OVERLOAD LAW) === */}
            {tab === 'cockpit' && (
              <div className="space-y-5">
                {/* 1. Mark-Rescue Tracker (Primary Top Metric) */}
                <section className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-4 sm:p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono-num text-sky-400 uppercase tracking-wide">
                        Mark-Rescue Tracker · 2026–2027 Term 1
                      </div>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-mono-num text-3xl sm:text-4xl font-extrabold text-emerald-400">
                          {marks.total.toFixed(1)}
                        </span>
                        <span className="font-mono-num text-base text-slate-400 font-semibold">
                          / 30.0 Marks Secured
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-900/90 border border-slate-700 px-3 py-2 text-right shrink-0">
                      <div className="font-mono-num text-lg font-bold text-slate-100">{daysLeft}d</div>
                      <div className="text-[11px] text-slate-400">to Jan 20 Exam</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (marks.total / 30) * 100)}%` }}
                    />
                  </div>

                  {/* Written 70% vs MCQ 30% Split */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-slate-900/80 border border-slate-700/70 p-3 flex items-center justify-between">
                      <span className="text-slate-400">Written (Q10–Q17 · 70%)</span>
                      <span className="font-mono-num font-bold text-sky-300">
                        {marks.written.toFixed(1)} / 21
                      </span>
                    </div>
                    <div className="rounded-xl bg-slate-900/80 border border-slate-700/70 p-3 flex items-center justify-between">
                      <span className="text-slate-400">MCQ (Q1–Q9 · 30%)</span>
                      <span className="font-mono-num font-bold text-slate-200">
                        {marks.mcq.toFixed(1)} / 9
                      </span>
                    </div>
                  </div>
                </section>

                {/* Active Suspended Checkpoint Resume Bar (if mid-rescue) */}
                {state.activeCheckpoint && (
                  <section className="rounded-xl bg-amber-500/10 border border-amber-500/50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-amber-100">
                      <strong>Suspended Question Saved:</strong> {ARCHETYPES[state.activeCheckpoint.archetypeId].titleEn} (stopped at {state.activeCheckpoint.failedStepLabel}).
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleLaunchArchetype(
                            state.activeCheckpoint!.archetypeId,
                            state.activeCheckpoint
                          )
                        }
                        className="min-h-[42px] px-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Resume Exact Step
                      </button>
                    </div>
                  </section>
                )}

                {/* 2. Focal Anchor: AT MOST 2 High-ROI 15–25 Min Tactical Missions */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-100">Today’s Top 2 Tactical Missions</h2>
                    <span className="text-xs text-slate-400">Ranked by Marks / Hour</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {topTwoMissions.map((id, idx) => {
                      const meta = ARCHETYPES[id];
                      const prog = state.archetypes[id];
                      const roi = computeArchetypeRoi(state, id);
                      const recoverable = Math.max(0, meta.maxMarks - prog.securedMarks);

                      return (
                        <div
                          key={id}
                          className="rounded-2xl bg-[#1E293B] border border-slate-700/80 hover:border-sky-500/60 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono-num font-bold text-sky-400">
                                {idx === 0 ? 'Priority #1' : 'Priority #2'} · {meta.questionNumber}
                              </span>
                              <span className="font-mono-num font-semibold text-emerald-400">
                                +{recoverable.toFixed(1)}m · {roi.toFixed(1)} m/hr
                              </span>
                            </div>

                            <h3 className="text-base font-bold text-slate-100">{meta.titleEn}</h3>

                            <div className="text-xs text-slate-400 flex items-center gap-3 font-mono-num">
                              <span>15–25 min</span>
                              <span>·</span>
                              <span>{meta.group === 'G1_MCQ' ? 'MCQ' : 'Written Multi-Step'}</span>
                              <span>·</span>
                              <span>Fade L{prog.fadeLevel}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleLaunchArchetype(id)}
                            className="w-full min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            Start Mission
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Daily Paper-Readiness Check (Law 20) + If-Then Cue Plan (Lock A) */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {/* Daily 1 Handwritten 3-Mark Question */}
                  <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                        <FilePenLine className="w-4 h-4 text-sky-400" />
                        Daily Paper-Readiness Check
                      </div>
                      <span className="text-[11px] font-mono-num text-slate-400">1 Q / Day</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      Solve one 3-mark <strong>{ARCHETYPES[todayPaperArchetype].titleEn}</strong> ({ARCHETYPES[todayPaperArchetype].questionNumber}) on real notebook paper today so your exam booklet layout stays sharp.
                    </p>

                    {todayPaperLog?.completed ? (
                      <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 p-2.5 flex items-center gap-2 text-xs text-emerald-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Today’s handwritten check logged ({todayPaperLog.selfScore}/3.0 self-verified).</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {[2, 2.5, 3].map((score) => (
                          <button
                            key={score}
                            type="button"
                            onClick={() =>
                              setState((prev) =>
                                recordPaperDailyCheck(prev, {
                                  dateIso: todayIso,
                                  archetypeId: todayPaperArchetype,
                                  completed: true,
                                  selfScore: score,
                                  maxMarks: 3,
                                })
                              )
                            }
                            className="flex-1 min-h-[44px] rounded-lg bg-slate-900 hover:bg-emerald-500/20 border border-slate-700 hover:border-emerald-400 text-xs font-mono-num font-semibold text-slate-200 transition-colors"
                          >
                            Log {score}/3
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* If-Then Implementation Plan + Optional Cloud Coach Toggle */}
                  <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                        <Calendar className="w-4 h-4 text-sky-400" />
                        If-Then Session Cue
                      </div>
                      <span className="text-[11px] text-slate-400">Zero guilt restarts</span>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5">
                      {IF_THEN_CUES.map((item) => {
                        const selected = state.ifThenPlan?.cue === item.cue;
                        return (
                          <button
                            key={item.cue}
                            type="button"
                            onClick={() =>
                              setState((prev) =>
                                setIfThenPlan(prev, {
                                  cue: item.cue,
                                  action: item.action,
                                  setAt: Date.now(),
                                })
                              )
                            }
                            className={`min-h-[42px] px-3 rounded-lg border text-left text-xs flex items-center justify-between transition-colors ${
                              selected
                                ? 'bg-sky-500/15 border-sky-400 text-sky-100'
                                : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                            }`}
                          >
                            <span className="font-semibold">{item.cue}</span>
                            <span className="text-slate-400">{item.action}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Quiet Parent/Student Cloud Enrichment Toggle */}
                    <div className="pt-2 border-t border-slate-700/70 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-400">Live Cairo Cloud Coach (Optional)</span>
                      <button
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            cloudCoachEnabled: !prev.cloudCoachEnabled,
                          }))
                        }
                        className={`min-h-[36px] px-3 rounded-lg border font-semibold transition-colors ${
                          state.cloudCoachEnabled
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : 'bg-slate-900 border-slate-700 text-slate-400'
                        }`}
                      >
                        {state.cloudCoachEnabled ? 'On' : 'Offline Core'}
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* === TAB 2: OFFICIAL 13 MODELS ARCHIVE === */}
            {tab === 'models' && (
              <ModelsArchiveTab
                onLaunchArchetype={(id) => handleLaunchArchetype(id)}
                onLaunchSealedMirror={(modelNumber) =>
                  setActiveExam({ layer: 'L4_MIRROR', mirrorModelNumber: modelNumber })
                }
              />
            )}

            {/* === TAB 3: LAYER 3 MOCK & LAYER 4 SEALED MIRRORS === */}
            {tab === 'mirror' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-100">Layer 4 · Sealed Mirror Exams (120 Min)</h2>
                    <span className="text-xs font-mono-num text-amber-400">100% English · Zero Hints</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Hermetic certificate simulations built from held-out Guiding Models 12, 13, and 14 with ≥60% unseen parametric clones. Blank submissions score 0.0 / 30.0. Ends with an ROI Debrief ranking missed marks per hour.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {([12, 13, 14] as const).map((mNum) => (
                      <button
                        key={mNum}
                        type="button"
                        onClick={() => setActiveExam({ layer: 'L4_MIRROR', mirrorModelNumber: mNum })}
                        className="min-h-[54px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Sealed Mirror {mNum}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Layer 3 Scaffolded Practice Mock */}
                <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono-num text-sky-400">Layer 3 · Supported Blueprint</div>
                    <h3 className="text-sm font-bold text-slate-100">Scaffolded Mock Practice Exam (30 Marks)</h3>
                    <p className="text-xs text-slate-400">
                      Full 17-question blueprint with priced step unlocks (−0.5m cap) and Cairo trap notes. Marked explicitly as Practice Estimate — Supported.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveExam({ layer: 'L3_MOCK' })}
                    className="min-h-[48px] px-5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sky-300 font-semibold text-sm flex items-center justify-center gap-2 shrink-0 transition-colors"
                  >
                    <Compass className="w-4 h-4" />
                    Start Layer 3 Mock
                  </button>
                </div>

                {/* Recent Exam History */}
                {state.examHistory.length > 0 && (
                  <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-2.5">
                    <h3 className="text-sm font-bold text-slate-100">Recent Blueprint Attempts</h3>
                    <div className="space-y-2">
                      {state.examHistory.map((ex) => (
                        <div
                          key={ex.id}
                          className="rounded-lg bg-slate-900/80 border border-slate-700 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-slate-100">{ex.modelLabel}</div>
                            <div className="text-slate-400 font-mono-num">
                              MCQ {ex.mcqEarned}/9 · Written {ex.writtenEarned}/21
                            </div>
                          </div>
                          <div className="font-mono-num text-base font-bold text-emerald-400">
                            {ex.earnedMarks.toFixed(1)} / 30
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* === TAB 4: FULL SKILL MAP & 18 TOOL UNLOCKS === */}
            {tab === 'map' && (
              <SkillMapTab
                state={state}
                onLaunchArchetype={(id) => handleLaunchArchetype(id)}
                onOpenToolUnlock={(nodeId) => setActiveToolUnlock({ nodeId })}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Bottom Thumb Tab Bar (Zero overflow on 390×844, >= 48px touch targets) */}
      <nav
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-4 px-1 pb-safe"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const active = !isRunningFocusedFlow && tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveMission(null);
                setActiveExam(null);
                setTab(item.id);
              }}
              className={`min-h-[54px] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                active ? 'text-sky-400' : 'text-slate-400'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Layer 1 — 90-Second Tool Unlock Modal */}
      {activeToolUnlock && (
        <ToolUnlockModal
          nodeId={activeToolUnlock.nodeId}
          returnContextLabel={
            activeToolUnlock.checkpoint
              ? ARCHETYPES[activeToolUnlock.checkpoint.archetypeId].questionNumber
              : undefined
          }
          onUnlocked={handleToolUnlocked}
          onClose={() => setActiveToolUnlock(null)}
        />
      )}
    </div>
  );
}
