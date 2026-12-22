import { ARCHETYPES, BLUEPRINT_ORDER } from '../../data/archetypes';
import { PREREQ_LIST } from '../../data/prereqs';
import type {
  ArchetypeId,
  ArchetypeProgress,
  AserState,
  ExamAttemptRecord,
  FadeLevel,
  IfThenPlan,
  PaperDailyLog,
  PrereqId,
  PrereqProgress,
  RescueCheckpoint,
} from '../math/types';

const STORAGE_KEY = 'aser_math_prep3_state_v1';
const IDB_NAME = 'AserMathPrep3DB';
const IDB_STORE = 'state';

export function createInitialState(): AserState {
  const archetypes = {} as Record<ArchetypeId, ArchetypeProgress>;
  for (const id of BLUEPRINT_ORDER) {
    const meta = ARCHETYPES[id];
    archetypes[id] = {
      archetypeId: id,
      securedMarks: 0,
      maxMarks: meta.maxMarks,
      fadeLevel: 2,
      consecutiveFails: 0,
      competency: {
        conceptualPrereq: 0.45,
        proceduralExecution: 0.35,
        examEnglishPhrasing: 0.55,
      },
      memorization: {
        gmAttempts: 0,
        gmPassed: 0,
        cloneAttempts: 0,
        clonePassed: 0,
        consecutiveUnseenPasses: 0,
        delayedRetrievalPassed: false,
        flaggedIllusion: false,
        pickedEchoCount: 0,
      },
    };
  }

  const prereqs = {} as Record<PrereqId, PrereqProgress>;
  for (const node of PREREQ_LIST) {
    prereqs[node.id] = {
      nodeId: node.id,
      mastery: 0.4,
      rescuesCompleted: 0,
      fireCredits: 0,
    };
  }

  return {
    studentAlias: 'Aser',
    governorate: 'Cairo (Official Language)',
    examDateIso: '2027-01-20',
    cloudCoachEnabled: false,
    archetypes,
    prereqs,
    activeCheckpoint: null,
    examHistory: [],
    paperLogs: [],
    ifThenPlan: null,
    recentTraps: [],
  };
}

/** IndexedDB + localStorage dual persistence so Aser's progress never vanishes offline */
export async function loadAserState(): Promise<AserState> {
  const base = createInitialState();
  try {
    const idbData = await readIdb();
    if (idbData) return mergeWithBase(base, idbData);
  } catch {
    // Fallback to localStorage
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return mergeWithBase(base, JSON.parse(raw) as Partial<AserState>);
    }
  } catch {
    // Ignore storage errors
  }
  return base;
}

export async function saveAserState(state: AserState): Promise<void> {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota error
  }
  try {
    await writeIdb(state);
  } catch {
    // Ignore IDB error
  }
}

function mergeWithBase(base: AserState, saved: Partial<AserState>): AserState {
  const mergedArchetypes = { ...base.archetypes };
  if (saved.archetypes) {
    for (const id of BLUEPRINT_ORDER) {
      if (saved.archetypes[id]) {
        mergedArchetypes[id] = {
          ...base.archetypes[id],
          ...saved.archetypes[id],
          competency: {
            ...base.archetypes[id].competency,
            ...(saved.archetypes[id].competency ?? {}),
          },
          memorization: {
            ...base.archetypes[id].memorization,
            ...(saved.archetypes[id].memorization ?? {}),
          },
        };
      }
    }
  }
  const mergedPrereqs = { ...base.prereqs };
  if (saved.prereqs) {
    for (const node of PREREQ_LIST) {
      if (saved.prereqs[node.id]) {
        mergedPrereqs[node.id] = {
          ...base.prereqs[node.id],
          ...saved.prereqs[node.id],
        };
      }
    }
  }
  return {
    ...base,
    ...saved,
    archetypes: mergedArchetypes,
    prereqs: mergedPrereqs,
    examHistory: saved.examHistory ?? [],
    paperLogs: saved.paperLogs ?? [],
    recentTraps: Array.isArray(saved.recentTraps) ? saved.recentTraps.slice(0, 10) : [],
  };
}

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('No IDB'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readIdb(): Promise<Partial<AserState> | null> {
  const db = await openIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const store = tx.objectStore(IDB_STORE);
    const req = store.get('main');
    req.onsuccess = () => resolve((req.result as Partial<AserState>) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function writeIdb(state: AserState): Promise<void> {
  const db = await openIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(state, 'main');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * ROI Formula (Law 05):
 * ROI(a) = ((MaxMarks_a - EarnedMarks_a) * P(Appear_a)) / EstHoursToMastery_a
 * Written priority tie-break ensures Q10-Q17 (70% written) always lead!
 */
export function computeArchetypeRoi(state: AserState, id: ArchetypeId): number {
  const meta = ARCHETYPES[id];
  const prog = state.archetypes[id];
  const recoverable = Math.max(0, meta.maxMarks - prog.securedMarks);
  const now = Date.now();
  // Parked items (3-fail circuit breaker) deprioritized cleanly until tomorrow
  if (prog.parkedUntil && prog.parkedUntil > now) {
    return -1;
  }
  const baseRoi = (recoverable * meta.appearProb) / meta.estHoursToMastery;
  // Boost written archetypes slightly so 70% written ceiling dominates ROI
  const writtenBonus = meta.group === 'G2B_HEAVY' ? 1.25 : meta.group === 'G2A_SHORT' ? 1.15 : 1.0;
  // Boost items flagged by Memorization Detector so Aser verifies transfer
  const memBonus = prog.memorization.flaggedIllusion ? 1.35 : 1.0;
  return Number((baseRoi * writtenBonus * memBonus).toFixed(2));
}

export function getTopTacticalMissions(state: AserState, limit = 2): ArchetypeId[] {
  const ranked = [...BLUEPRINT_ORDER]
    .map((id) => ({ id, roi: computeArchetypeRoi(state, id) }))
    .filter((x) => x.roi > 0)
    .sort((a, b) => b.roi - a.roi);
  if (ranked.length === 0) {
    const fallback: ArchetypeId[] = ['M15', 'M13'];
    return fallback.slice(0, limit);
  }
  return ranked.slice(0, limit).map((x) => x.id);
}

export function computeTotalSecuredMarks(state: AserState): {
  total: number;
  mcq: number;
  written: number;
  maxTotal: 30;
} {
  let mcq = 0;
  let written = 0;
  for (const id of BLUEPRINT_ORDER) {
    const p = state.archetypes[id];
    if (ARCHETYPES[id].group === 'G1_MCQ') mcq += p.securedMarks;
    else written += p.securedMarks;
  }
  return {
    total: Number((mcq + written).toFixed(1)),
    mcq: Number(mcq.toFixed(1)),
    written: Number(written.toFixed(1)),
    maxTotal: 30,
  };
}

export function computeDaysLeftToExam(examDateIso: string): number {
  const target = new Date(`${examDateIso}T09:00:00Z`).getTime();
  const now = Date.now();
  const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * Records an attempt on an archetype, enforcing:
 * - Law 07: 2-Fail Circuit Breaker + Worked-Example Fading (3 -> 2 -> 1 -> 0)
 * - Law 08: Supported passes NEVER increment independent mastery!
 * - Law 11: Memorization Detector (Transfer Gap >= 0.40 or pickedEcho) + FIRe downward credit!
 */
export function recordArchetypeAttempt(
  state: AserState,
  params: {
    archetypeId: ArchetypeId;
    earnedMarks: number;
    maxMarks: number;
    passed: boolean;
    wasSupported: boolean;
    isOfficialModel: boolean;
    pickedEcho?: boolean;
    englishPhrasingOk?: boolean;
    conceptualIssue?: boolean;
    trapCode?: string;
  }
): AserState {
  const {
    archetypeId,
    earnedMarks,
    maxMarks,
    passed,
    wasSupported,
    isOfficialModel,
    pickedEcho,
    englishPhrasingOk = true,
    conceptualIssue = false,
    trapCode,
  } = params;

  const meta = ARCHETYPES[archetypeId];
  const prev = state.archetypes[archetypeId];
  const now = Date.now();

  const mem = { ...prev.memorization };
  if (isOfficialModel) {
    mem.gmAttempts += 1;
    if (passed) mem.gmPassed += 1;
  } else {
    mem.cloneAttempts += 1;
    if (passed && !wasSupported) {
      mem.clonePassed += 1;
      mem.consecutiveUnseenPasses += 1;
      if (mem.lastPassedAt && now - mem.lastPassedAt >= 48 * 3600 * 1000) {
        mem.delayedRetrievalPassed = true;
      }
      mem.lastPassedAt = now;
    } else if (!passed) {
      mem.consecutiveUnseenPasses = 0;
    }
  }

  if (pickedEcho) {
    mem.pickedEchoCount += 1;
  }

  // Memorization Detector: Transfer Gap >= 0.40 or pickedEcho
  const gmAcc = mem.gmAttempts > 0 ? mem.gmPassed / mem.gmAttempts : 0;
  const cloneAcc = mem.cloneAttempts > 0 ? mem.clonePassed / mem.cloneAttempts : 1;
  const transferGap = mem.gmAttempts > 0 && mem.cloneAttempts > 0 ? gmAcc - cloneAcc : 0;
  if ((gmAcc >= 0.8 && cloneAcc < 0.5 && transferGap >= 0.4) || pickedEcho) {
    mem.flaggedIllusion = true;
  }
  // Clear memorization illusion lock only after 2 consecutive independent unseen passes (fadeLevel === 0)
  if (mem.flaggedIllusion && mem.consecutiveUnseenPasses >= 2 && prev.fadeLevel === 0) {
    mem.flaggedIllusion = false;
  }

  // 2-Fail Circuit Breaker & Adaptive Worked-Example Fading (3 -> 2 -> 1 -> 0)
  let consecutiveFails = passed ? 0 : prev.consecutiveFails + 1;
  let fadeLevel: FadeLevel = prev.fadeLevel;
  let parkedUntil = prev.parkedUntil;

  if (passed && !wasSupported) {
    fadeLevel = Math.max(0, prev.fadeLevel - 1) as FadeLevel;
    parkedUntil = undefined;
  } else if (!passed) {
    if (consecutiveFails >= 3) {
      // Park cleanly for 18 hours so Aser returns fresh tomorrow
      parkedUntil = now + 18 * 3600 * 1000;
      fadeLevel = 3;
    } else if (consecutiveFails >= 2) {
      // Auto-step down to Faded Worked Example
      fadeLevel = Math.min(3, prev.fadeLevel + 1) as FadeLevel;
    }
  }

  // 3-Axis Competency Vector update (independent axes!)
  const comp = { ...prev.competency };
  if (passed && !wasSupported) {
    comp.proceduralExecution = Math.min(1, Number((comp.proceduralExecution + 0.22).toFixed(2)));
    comp.conceptualPrereq = Math.min(1, Number((comp.conceptualPrereq + 0.15).toFixed(2)));
  } else if (!passed) {
    if (conceptualIssue) {
      comp.conceptualPrereq = Math.max(0.1, Number((comp.conceptualPrereq - 0.12).toFixed(2)));
    } else {
      comp.proceduralExecution = Math.max(0.1, Number((comp.proceduralExecution - 0.08).toFixed(2)));
    }
  }
  if (englishPhrasingOk) {
    comp.examEnglishPhrasing = Math.min(1, Number((comp.examEnglishPhrasing + 0.08).toFixed(2)));
  }

  // Secured Marks Lock (Law 11 & Law 08):
  // Supported passes NEVER raise independent secured marks above 50% provisional credit;
  // Unseen independent pass unlocks proportional marks, and full lock requires unseen transfer!
  let nextSecured = prev.securedMarks;
  if (!wasSupported && !isOfficialModel && !mem.flaggedIllusion) {
    const roundedEarned = Math.min(maxMarks, Math.round(earnedMarks * 2) / 2);
    // Require 2 consecutive unseen passes for the final 0.5m full lock
    const cap = mem.consecutiveUnseenPasses >= 2 ? maxMarks : Math.max(0, maxMarks - 0.5);
    nextSecured = Math.max(prev.securedMarks, Math.min(cap, roundedEarned));
  } else if (mem.flaggedIllusion) {
    // Freeze mark-rescue tile calmly until unseen transfer clears
    nextSecured = Math.min(prev.securedMarks, Math.max(0, maxMarks - 1));
  }

  // FIRe Downward Implicit Review Credit when unseen Prep 3 clone passes independently!
  const nextPrereqs = { ...state.prereqs };
  if (passed && !wasSupported && !isOfficialModel) {
    for (const [nodeId, weight] of Object.entries(meta.encompassingWeights)) {
      const pid = nodeId as PrereqId;
      const cur = nextPrereqs[pid];
      if (cur && typeof weight === 'number') {
        nextPrereqs[pid] = {
          ...cur,
          mastery: Math.min(1, Number((cur.mastery + 0.18 * weight).toFixed(2))),
          fireCredits: cur.fireCredits + 1,
        };
      }
    }
  }

  const nextRecentTraps =
    trapCode && !passed
      ? [
          `${archetypeId}:${trapCode}`,
          ...(state.recentTraps ?? []).filter((t) => t !== `${archetypeId}:${trapCode}`),
        ].slice(0, 10)
      : (state.recentTraps ?? []);

  return {
    ...state,
    archetypes: {
      ...state.archetypes,
      [archetypeId]: {
        ...prev,
        securedMarks: nextSecured,
        fadeLevel,
        consecutiveFails,
        parkedUntil,
        competency: comp,
        memorization: mem,
        lastAttemptAt: now,
        nextReviewAt: passed && !wasSupported ? now + 48 * 3600 * 1000 : now + 4 * 3600 * 1000,
      },
    },
    prereqs: nextPrereqs,
    recentTraps: nextRecentTraps,
  };
}

export function recordRescueCompleted(state: AserState, nodeId: PrereqId): AserState {
  const cur = state.prereqs[nodeId];
  return {
    ...state,
    prereqs: {
      ...state.prereqs,
      [nodeId]: {
        ...cur,
        mastery: Math.min(1, Number((cur.mastery + 0.3).toFixed(2))),
        rescuesCompleted: cur.rescuesCompleted + 1,
      },
    },
  };
}

export function setActiveCheckpoint(
  state: AserState,
  checkpoint: RescueCheckpoint | null
): AserState {
  return { ...state, activeCheckpoint: checkpoint };
}

export function recordExamAttempt(state: AserState, record: ExamAttemptRecord): AserState {
  return {
    ...state,
    examHistory: [record, ...state.examHistory].slice(0, 20),
  };
}

export function recordPaperDailyCheck(state: AserState, log: PaperDailyLog): AserState {
  const filtered = state.paperLogs.filter((l) => l.dateIso !== log.dateIso);
  return {
    ...state,
    paperLogs: [log, ...filtered].slice(0, 45),
  };
}

export function setIfThenPlan(state: AserState, plan: IfThenPlan): AserState {
  return { ...state, ifThenPlan: plan };
}
