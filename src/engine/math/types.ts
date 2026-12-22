export type ArchetypeId =
  | 'M01' | 'M02' | 'M03' | 'M04' | 'M05' | 'M06' | 'M07' | 'M08' | 'M09'
  | 'M10' | 'M11' | 'M12'
  | 'M13' | 'M14' | 'M15' | 'M16' | 'M17';

export type PrereqId =
  | 'N1' | 'N2' | 'N3' | 'N4' | 'N5'
  | 'E1'
  | 'F1' | 'F2' | 'F3'
  | 'R1'
  | 'D1' | 'D2'
  | 'G1' | 'G2' | 'G3' | 'G4'
  | 'S1' | 'S2';

export type BlueprintGroup = 'G1_MCQ' | 'G2A_SHORT' | 'G2B_HEAVY';

export type AuthorityBadge = 'official' | 'practice-estimate';

export type FadeLevel = 3 | 2 | 1 | 0;

export type StudyStage =
  | 'BRIEFING'
  | 'QUESTION'
  | 'THINKING'
  | 'DIAGNOSIS'
  | 'RESCUE'
  | 'SELF_CORRECTION'
  | 'INDEPENDENT'
  | 'TRANSFER'
  | 'DELAYED_CHECK';

export interface StepMarkItem {
  id: string;
  label: string;
  maxMarks: number;
  earnedMarks: number;
  status: 'earned' | 'ecf' | 'trap' | 'missed';
  authority: AuthorityBadge;
  noteAr?: string;
}

export interface WiseFeedback {
  /** Beat 1: Credit earned steps/marks first */
  creditAr: string;
  /** Beat 2: Exact exam trap name */
  trapAr: string;
  /** Beat 3: Concrete immediate fix */
  fixAr: string;
  /** Full <= 45 word masculine Cairo Egyptian Arabic spoken script (zero raw LaTeX) */
  speechAr: string;
  /** Suggested prerequisite node for 90s Tool Unlock if applicable */
  rescueNodeId?: PrereqId;
  trapCode?: string;
}

export interface CompetencyVector {
  /** 0..1 conceptual prerequisite strength */
  conceptualPrereq: number;
  /** 0..1 procedural execution strength */
  proceduralExecution: number;
  /** 0..1 exam English phrasing familiarity */
  examEnglishPhrasing: number;
}

export interface MemorizationMetrics {
  gmAttempts: number;
  gmPassed: number;
  cloneAttempts: number;
  clonePassed: number;
  consecutiveUnseenPasses: number;
  delayedRetrievalPassed: boolean;
  lastPassedAt?: number;
  flaggedIllusion: boolean;
  pickedEchoCount: number;
}

export interface ArchetypeProgress {
  archetypeId: ArchetypeId;
  securedMarks: number;
  maxMarks: number;
  fadeLevel: FadeLevel;
  consecutiveFails: number;
  parkedUntil?: number;
  competency: CompetencyVector;
  memorization: MemorizationMetrics;
  unlockedAt?: number;
  lastAttemptAt?: number;
  nextReviewAt?: number;
}

export interface PrereqProgress {
  nodeId: PrereqId;
  mastery: number; // 0..1
  rescuesCompleted: number;
  fireCredits: number;
}

export interface RescueCheckpoint {
  archetypeId: ArchetypeId;
  seed: number;
  savedState: unknown;
  failedStepLabel: string;
  rescueNodeId: PrereqId;
  createdAt: number;
}

export interface ExamAttemptRecord {
  id: string;
  layer: 'L3_MOCK' | 'L4_MIRROR';
  modelLabel: string;
  startedAt: number;
  submittedAt: number;
  earnedMarks: number;
  maxMarks: number;
  mcqEarned: number;
  writtenEarned: number;
  byArchetype: Record<ArchetypeId, { earned: number; max: number; trapCode?: string }>;
}

export interface PaperDailyLog {
  dateIso: string; // YYYY-MM-DD
  archetypeId: ArchetypeId;
  completed: boolean;
  selfScore: number;
  maxMarks: number;
}

export interface IfThenPlan {
  cue: string;
  action: string;
  setAt: number;
}

export interface AserState {
  studentAlias: 'Aser';
  governorate: string;
  examDateIso: string; // 2027-01-20
  cloudCoachEnabled: boolean;
  archetypes: Record<ArchetypeId, ArchetypeProgress>;
  prereqs: Record<PrereqId, PrereqProgress>;
  activeCheckpoint: RescueCheckpoint | null;
  examHistory: ExamAttemptRecord[];
  paperLogs: PaperDailyLog[];
  ifThenPlan: IfThenPlan | null;
  recentTraps: string[];
}

export interface ArchetypeMeta {
  id: ArchetypeId;
  questionNumber: string; // Q1..Q17
  group: BlueprintGroup;
  titleEn: string;
  shortLabel: string;
  maxMarks: number;
  appearProb: number; // 0.7..1.0
  estHoursToMastery: number;
  prereqIds: PrereqId[];
  encompassingWeights: Partial<Record<PrereqId, number>>;
  briefingClipId: string;
  briefingAr: string;
  briefingSpeechAr: string;
  examEnglishTerms: string[];
  firstMoveOptions: { id: string; labelEn: string; isCorrect: boolean }[];
}

export interface PrereqNode {
  id: PrereqId;
  titleEn: string;
  examMarksHookEn: string;
  clipId: string;
  /** 15s marks-at-stake hook */
  marksHookAr: string;
  /** 35s worked contrast: right way vs classic trap */
  contrastRightLatex: string;
  contrastTrapLatex: string;
  contrastExplainAr: string;
  speechAr: string;
  /** 40s 2 quick micro-checks */
  microChecks: [
    {
      promptEn: string;
      promptLatex?: string;
      choices: string[];
      correctIndex: number;
      trapExplainAr: string;
    },
    {
      promptEn: string;
      promptLatex?: string;
      choices: string[];
      correctIndex: number;
      trapExplainAr: string;
    }
  ];
}
