import React, { useMemo } from 'react';
import { ARCHETYPES } from '../data/archetypes';
import { OFFICIAL_MODELS, type OfficialModelQuestionSummary } from '../data/officialModels';
import {
  genMcq,
  genShortSolve,
  gradeShortSolve,
  type McqSpec,
  type ShortSolveSpec,
} from '../engine/math/genM01toM12';
import { approxEq, parseNumericInput } from '../engine/math/prng';
import { ArchetypeWhiteboard } from '../components/whiteboard/ArchetypeWhiteboard';
import { RightTriangleSvg } from '../components/widgets/RightTriangleSvg';
import { AudioBriefingBar } from '../components/common/AudioBriefingBar';
import { ArabicCoachText, InlineMathText, KatexMath } from '../components/common/KatexMath';
import { parseDrop } from './contract';
import {
  GuidedMissionWizard,
  pickDiverseQuestions,
  shuffleMcqOptions,
  type WizardAnswer,
  type WizardLessonBundle,
  type WizardQuestion,
} from './GuidedMissionWizard';
import type { ArchetypeId } from '../engine/math/types';

const MCQ_IDS: ArchetypeId[] = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09'];
const SHORT_SOLVE_IDS: Array<'M10' | 'M11' | 'M12' | 'M14'> = ['M10', 'M11', 'M12', 'M14'];

function isShortSolveId(id: ArchetypeId): id is 'M10' | 'M11' | 'M12' | 'M14' {
  return id === 'M10' || id === 'M11' || id === 'M12' || id === 'M14';
}

function normalizeMathSymbolic(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/−/g, '-')
    .replace(/√\s*(\d+)/g, 'sqrt($1)')
    .replace(/\\text\{[^}]*\}/g, '')
    .replace(/\\mathbb\{r\}\s*\\setminus/g, '')
    .replace(/^r\s*[-\\]\s*/i, '')
    .replace(/\\left|\\right|\\;|\\,|\\quad/g, '')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')
    .replace(/\\sqrt\{([^}]+)\}/g, 'sqrt($1)')
    .replace(/\s+/g, '')
    .replace(/^(x|a|y|m|θ|theta|ec|bc|ef|k|h)=/i, (m, v) => (raw.includes('y') && raw.includes('x') ? m : ''))
    .replace(/^\{|\}$/g, '')
    .replace(/(cm|°|\^\{\\circ\})$/i, '')
    .trim();
}

function evalLinearExpr(expr: string, x: number, y: number): number | null {
  const s = expr.replace(/\s+/g, '').replace(/−/g, '-').toLowerCase();
  if (!/^[0-9xy+\-./()]+$/.test(s)) return null;
  let total = 0;
  let idx = 0;
  while (idx < s.length) {
    let sign = 1;
    if (s[idx] === '+') idx++;
    else if (s[idx] === '-') { sign = -1; idx++; }
    const start = idx;
    while (idx < s.length && s[idx] !== '+' && s[idx] !== '-') idx++;
    const term = s.slice(start, idx);
    if (!term) return null;
    const hasX = term.includes('x');
    const hasY = term.includes('y');
    if (hasX && hasY) return null;
    const numStr = term.replace(/[xy]/g, '');
    const coeff = numStr === '' ? 1 : parseNumericInput(numStr);
    if (coeff === null) return null;
    total += sign * coeff * (hasX ? x : hasY ? y : 1);
  }
  return total;
}

function areEquivalentLineEquations(eqA: string, eqB: string): boolean {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/−/g, '-')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')
      .replace(/\s+/g, '');
  const aParts = clean(eqA).split('=');
  const bParts = clean(eqB).split('=');
  if (aParts.length !== 2 || bParts.length !== 2) return false;
  // Evaluate f(x,y) = LHS - RHS for both equations at (0,0), (1,0), (0,1)
  const getABC = (lhs: string, rhs: string): [number, number, number] | null => {
    const f00 = (evalLinearExpr(lhs, 0, 0) ?? NaN) - (evalLinearExpr(rhs, 0, 0) ?? NaN);
    const f10 = (evalLinearExpr(lhs, 1, 0) ?? NaN) - (evalLinearExpr(rhs, 1, 0) ?? NaN);
    const f01 = (evalLinearExpr(lhs, 0, 1) ?? NaN) - (evalLinearExpr(rhs, 0, 1) ?? NaN);
    if (!Number.isFinite(f00) || !Number.isFinite(f10) || !Number.isFinite(f01)) return null;
    return [f10 - f00, f01 - f00, f00]; // A*x + B*y + C = 0
  };
  const abc1 = getABC(aParts[0], aParts[1]);
  const abc2 = getABC(bParts[0], bParts[1]);
  if (!abc1 || !abc2) return false;
  const [a1, b1, c1] = abc1;
  const [a2, b2, c2] = abc2;
  if ((Math.abs(a1) < 1e-9 && Math.abs(b1) < 1e-9) || (Math.abs(a2) < 1e-9 && Math.abs(b2) < 1e-9)) return false;
  return (
    Math.abs(a1 * b2 - a2 * b1) < 1e-6 &&
    Math.abs(a1 * c2 - a2 * c1) < 1e-6 &&
    Math.abs(b1 * c2 - b2 * c1) < 1e-6
  );
}

function parseRadicalNumeric(s: string): number | null {
  const m = s.match(/^(-?\d*\.?\d*)\*?sqrt\((\d+(?:\.\d+)?)\)$/);
  if (!m) return parseNumericInput(s);
  const coeff = m[1] === '' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
  const rad = Number(m[2]);
  if (!Number.isFinite(coeff) || !Number.isFinite(rad) || rad < 0) return null;
  return coeff * Math.sqrt(rad);
}

function matchOfficialMathAnswer(rawInput: string, h: OfficialModelQuestionSummary): boolean {
  const trimmed = rawInput.trim();
  if (!trimmed) return false;

  const normInput = normalizeMathSymbolic(trimmed);
  const normEcho = normalizeMathSymbolic(h.bookletEcho);
  const normLatex = normalizeMathSymbolic(h.officialAnswerLatex);

  if (normInput === normEcho || normInput === normLatex) return true;

  // Equivalent linear equations: e.g. "y = -1/2x + 7" == "x + 2y = 14"
  if (h.archetypeId === 'M12') {
    const rhsA = trimmed.includes('=') ? trimmed : `y=${trimmed}`;
    const rhsB = h.bookletEcho.includes('=') ? h.bookletEcho : `y=${h.bookletEcho}`;
    if (areEquivalentLineEquations(rhsA, rhsB)) return true;
  }

  // Numeric equivalence with relative tolerance (prevents 0 from passing for 1/343!)
  const numIn = parseRadicalNumeric(normInput);
  const numEcho = parseRadicalNumeric(normEcho);
  if (numIn !== null && numEcho !== null) {
    const eps = Math.max(1e-4, Math.abs(numEcho) * 0.025);
    if (approxEq(numIn, numEcho, eps)) return true;
  }

  // Ordered pairs (x, y) MUST preserve order — NEVER sort!
  if (normEcho.startsWith('(') && normEcho.endsWith(')')) {
    const inTuple = normInput.replace(/^[(]|[)]$/g, '').split(',').map((s) => parseNumericInput(s.trim()));
    const exTuple = normEcho.replace(/^[(]|[)]$/g, '').split(',').map((s) => parseNumericInput(s.trim()));
    if (
      inTuple.length === exTuple.length &&
      inTuple.every((v, i) => v !== null && exTuple[i] !== null && approxEq(v, exTuple[i]!, 1e-4))
    ) {
      return true;
    }
    return false;
  }

  // Unordered sets (e.g. roots "-3, 3" or excluded domain "-7, 3, 7")
  if (normEcho.includes(',') && normInput.includes(',')) {
    const aParts = normInput
      .replace(/[{}()]/g, '')
      .split(',')
      .map((s) => s.trim())
      .sort()
      .join(',');
    const bParts = normEcho
      .replace(/[{}()]/g, '')
      .split(',')
      .map((s) => s.trim())
      .sort()
      .join(',');
    if (aParts === bParts) return true;
  }

  return false;
}

function mcqToWizardQuestion(spec: McqSpec, key: string): WizardQuestion {
  const correctIdx = Math.max(
    0,
    spec.options.findIndex((o) => o.id === spec.correctOptionId),
  );
  const trapNote = spec.options.find((o) => !o.isCorrect && o.trapNoteAr)?.trapNoteAr;
  const correctOpt = spec.options[correctIdx];

  return {
    id: key,
    baseId: `mcq-${spec.archetypeId}-${spec.seed}`,
    formatBadge: `MCQ (${spec.archetypeId})`,
    kind: 'mcq',
    dir: 'ltr',
    context: spec.stemLeaf ? (
      <div className="space-y-1.5 font-mono text-xs" dir="ltr">
        <div className="font-bold text-amber-300">Stem-and-Leaf Diagram</div>
        {spec.stemLeaf.rows.map((r) => (
          <div key={r.stem} className="flex items-center gap-2">
            <span className="w-6 text-right font-bold text-sky-300 border-r border-slate-600 pr-2">
              {r.stem}
            </span>
            <span className="tracking-widest text-white">{r.leaves.join('  ')}</span>
          </div>
        ))}
        <div className="text-[11px] text-slate-400 pt-1">{spec.stemLeaf.keyText}</div>
      </div>
    ) : undefined,
    prompt: (
      <div className="space-y-2" dir="ltr">
        <div>
          <InlineMathText text={spec.promptEn} />
        </div>
        {spec.promptLatex && <KatexMath latex={spec.promptLatex} block />}
      </div>
    ),
    options: spec.options.map((o) =>
      o.labelLatex ? <KatexMath latex={o.labelLatex} /> : <span>{o.id}</span>,
    ),
    correctIndex: correctIdx,
    hint: <ArabicCoachText text={trapNote ?? spec.solutionSpeechAr} />,
    grade: (ans: WizardAnswer) => {
      const ok = ans.mcqIndex === correctIdx;
      const pickedOpt = typeof ans.mcqIndex === 'number' ? spec.options[ans.mcqIndex] : undefined;
      return {
        isCorrect: ok,
        userAnswerDisplay: pickedOpt ? <KatexMath latex={pickedOpt.labelLatex} /> : '—',
        modelAnswerDisplay: <KatexMath latex={correctOpt.labelLatex} />,
        whyRight: <ArabicCoachText text={spec.solutionAr} />,
        whyWrong: (
          <div className="space-y-1">
            {pickedOpt?.trapNoteAr && <ArabicCoachText text={pickedOpt.trapNoteAr} />}
            <ArabicCoachText text={spec.solutionAr} />
          </div>
        ),
        explanation: <ArabicCoachText text={spec.solutionAr} />,
      };
    },
  };
}

function shortSolveToWizardQuestion(spec: ShortSolveSpec, key: string): WizardQuestion {
  return {
    id: key,
    baseId: `ss-${spec.archetypeId}-${spec.seed}`,
    formatBadge: `Short Solve (${spec.archetypeId})`,
    kind: 'multi_input',
    dir: 'ltr',
    visual: spec.rightTriangle ? <RightTriangleSvg diagram={spec.rightTriangle} /> : undefined,
    prompt: (
      <div className="space-y-2" dir="ltr">
        <div>
          <InlineMathText text={spec.promptEn} />
        </div>
        <KatexMath latex={spec.promptLatex} block />
      </div>
    ),
    inputs: spec.stepsSpec.map((st) => ({
      id: st.id,
      label: <InlineMathText text={st.labelEn} />,
      placeholder: st.placeholder,
      unit: st.unit,
      dir: 'ltr' as const,
    })),
    hint: <ArabicCoachText text={spec.solutionAr} />,
    grade: (ans: WizardAnswer) => {
      const inputs = ans.multiInput ?? {};
      const res = gradeShortSolve(spec, inputs);
      const userParts = spec.stepsSpec.map((st) => `${st.placeholder} ${inputs[st.id] || '—'}`).join(' , ');
      return {
        isCorrect: res.passed,
        userAnswerDisplay: <span dir="ltr">{userParts}</span>,
        modelAnswerDisplay: <KatexMath latex={spec.solutionLatex} />,
        whyRight: <ArabicCoachText text={spec.solutionAr} />,
        whyWrong: (
          <div className="space-y-1">
            <ArabicCoachText text={res.feedback.creditAr} />
            <ArabicCoachText text={spec.solutionAr} />
          </div>
        ),
        explanation: <ArabicCoachText text={spec.solutionAr} />,
      };
    },
  };
}

function firstMoveToWizardQuestion(archId: ArchetypeId, key: string): WizardQuestion {
  const meta = ARCHETYPES[archId];
  const rawIdx = Math.max(
    0,
    meta.firstMoveOptions.findIndex((o) => o.isCorrect),
  );
  const { options, correctIndex } = shuffleMcqOptions(meta.firstMoveOptions, rawIdx);
  return {
    id: key,
    baseId: `fm-${archId}`,
    formatBadge: 'First-Move Strategy',
    kind: 'mcq',
    dir: 'ltr',
    prompt: (
      <div dir="ltr">
        For <strong>{meta.titleEn}</strong>, what is the exact FIRST step to solve it?
      </div>
    ),
    options: options.map((o) => <InlineMathText text={o.labelEn} />),
    correctIndex,
    hint: <ArabicCoachText text={meta.briefingAr} />,
    grade: (ans: WizardAnswer) => {
      const ok = ans.mcqIndex === correctIndex;
      const picked = typeof ans.mcqIndex === 'number' ? options[ans.mcqIndex] : undefined;
      return {
        isCorrect: ok,
        userAnswerDisplay: picked ? <InlineMathText text={picked.labelEn} /> : '—',
        modelAnswerDisplay: <InlineMathText text={options[correctIndex].labelEn} />,
        whyRight: <ArabicCoachText text={meta.briefingAr} />,
        whyWrong: <ArabicCoachText text={meta.briefingAr} />,
        explanation: <ArabicCoachText text={meta.briefingAr} />,
      };
    },
  };
}

function officialModelWrittenQuestion(
  h: OfficialModelQuestionSummary,
  modelNum: number,
  key: string,
): WizardQuestion {
  const meta = ARCHETYPES[h.archetypeId];
  return {
    id: key,
    baseId: `om-${modelNum}-q${h.qNum}-${h.archetypeId}`,
    formatBadge: `MOE Model Written`,
    kind: 'text',
    dir: 'ltr',
    inputDir: 'ltr',
    context: `Official MOE Guiding Model ${modelNum} · ${meta.shortLabel} (${h.marks} marks)`,
    prompt: (
      <div className="space-y-2" dir="ltr">
        <div>Solve and type your final answer:</div>
        <KatexMath latex={h.stemLatex} block />
      </div>
    ),
    placeholder: 'Type answer (e.g. 2, -1/2, 2x+1)...',
    hint: <ArabicCoachText text={meta.briefingAr} />,
    grade: (ans: WizardAnswer) => {
      const raw = (ans.text ?? '').trim();
      const ok = matchOfficialMathAnswer(raw, h);
      return {
        isCorrect: ok,
        userAnswerDisplay: <span dir="ltr">{raw || '—'}</span>,
        modelAnswerDisplay: <KatexMath latex={h.officialAnswerLatex} />,
        whyRight: <ArabicCoachText text={meta.briefingAr} />,
        whyWrong: <ArabicCoachText text={meta.briefingAr} />,
        explanation: <ArabicCoachText text={meta.briefingAr} />,
      };
    },
  };
}

export const GuidedMissionHost: React.FC = () => {
  const params = useMemo(() => parseDrop(window.location.search), []);

  // Fresh random seed every session so Aser NEVER sees the exact same numbers twice!
  const sessionSeed = useMemo(
    () => (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0,
    [],
  );

  const lesson = useMemo<WizardLessonBundle | null>(() => {
    if (!params) return null;
    const archId = (params.archetypeId in ARCHETYPES ? params.archetypeId : 'M15') as ArchetypeId;
    const meta = ARCHETYPES[archId];
    const dropNoise = Number(params.dropId.replace(/\D/g, '').slice(-5) || '2026');
    const baseSeed = ((sessionSeed + dropNoise * 131) >>> 0) || 4242;

    // Collect unsealed Official MOE Guiding Model highlights (Models 1–11; 12–14 remain sealed!)
    const unsealedHighlights: Array<{ modelNum: number; h: OfficialModelQuestionSummary }> = [];
    for (const m of OFFICIAL_MODELS) {
      if (m.isSealedMirror) continue;
      for (const h of m.highlights) {
        if (h.selfContained === false) continue;
        unsealedHighlights.push({ modelNum: m.modelNumber, h });
      }
    }

    const matchingOfficial = unsealedHighlights.filter((x) => x.h.archetypeId === archId);
    const otherOfficial = unsealedHighlights.filter((x) => x.h.archetypeId !== archId);

    const officialQuestionsP = [...matchingOfficial, ...otherOfficial].map((x, idx) =>
      officialModelWrittenQuestion(x.h, x.modelNum, `om-p-${idx}`),
    );
    const officialQuestionsE = [...matchingOfficial, ...otherOfficial].map((x, idx) =>
      officialModelWrittenQuestion(x.h, x.modelNum, `om-e-${idx}`),
    );

    // Pick fresh Short Solve & MCQ archetypes dynamically
    const primarySs: 'M10' | 'M11' | 'M12' | 'M14' = isShortSolveId(archId)
      ? archId
      : SHORT_SOLVE_IDS[baseSeed % SHORT_SOLVE_IDS.length];
    const altSs1 = SHORT_SOLVE_IDS[(SHORT_SOLVE_IDS.indexOf(primarySs) + 1) % SHORT_SOLVE_IDS.length];
    const altSs2 = SHORT_SOLVE_IDS[(SHORT_SOLVE_IDS.indexOf(primarySs) + 2) % SHORT_SOLVE_IDS.length];

    const primaryMcq: ArchetypeId = MCQ_IDS.includes(archId)
      ? archId
      : MCQ_IDS[baseSeed % MCQ_IDS.length];
    const altMcq1 = MCQ_IDS[(MCQ_IDS.indexOf(primaryMcq) + 1) % MCQ_IDS.length];
    const altMcq2 = MCQ_IDS[(MCQ_IDS.indexOf(primaryMcq) + 3) % MCQ_IDS.length];
    const altMcq3 = MCQ_IDS[(MCQ_IDS.indexOf(primaryMcq) + 5) % MCQ_IDS.length];

    // === PAGE 2: 5 DYNAMIC PRACTICE QUESTIONS (5 distinct MOE ideas) ===
    const pOfficial = pickDiverseQuestions(officialQuestionsP, 'math', 1)[0];
    const practice5: WizardQuestion[] = [
      // 1) Target archetype core item
      MCQ_IDS.includes(archId)
        ? mcqToWizardQuestion(genMcq(archId, baseSeed + 11), `${archId}-p1`)
        : isShortSolveId(archId)
          ? shortSolveToWizardQuestion(genShortSolve(archId, baseSeed + 11), `${archId}-p1`)
          : firstMoveToWizardQuestion(archId, `${archId}-p1`),
      // 2) Parametric Short Solve (multi-step native inputs)
      shortSolveToWizardQuestion(
        genShortSolve(isShortSolveId(archId) ? altSs1 : primarySs, baseSeed + 29),
        `${archId}-p2`,
      ),
      // 3) Official MOE Model Written Solve (native input + KaTeX)
      pOfficial,
      // 4) First-Move Strategy check (or second parametric MCQ if #1 was First-Move)
      !MCQ_IDS.includes(archId) && !isShortSolveId(archId)
        ? mcqToWizardQuestion(genMcq(primaryMcq, baseSeed + 47), `${archId}-p4`)
        : firstMoveToWizardQuestion(archId, `${archId}-p4`),
      // 5) Fresh Parametric MCQ (fresh seed)
      mcqToWizardQuestion(genMcq(altMcq1, baseSeed + 67), `${archId}-p5`),
    ];

    // === PAGE 3: 5 OFFICIAL MOE-FORMAT EXAM QUESTIONS (fresh seeds, mixed written + MCQ) ===
    const usedOfficialIds = new Set(practice5.map((q) => q.baseId ?? q.id));
    const eOfficial = pickDiverseQuestions(officialQuestionsE, 'math', 1, usedOfficialIds)[0];

    const exam5: WizardQuestion[] = [
      // Q1: Target archetype written / exam item (fresh seed)
      isShortSolveId(archId)
        ? shortSolveToWizardQuestion(genShortSolve(archId, baseSeed + 101), `${archId}-e1`)
        : MCQ_IDS.includes(archId)
          ? mcqToWizardQuestion(genMcq(archId, baseSeed + 101), `${archId}-e1`)
          : eOfficial,
      // Q2: Parametric Short Solve (native <input> steps, fresh seed)
      shortSolveToWizardQuestion(genShortSolve(altSs2, baseSeed + 137), `${archId}-e2`),
      // Q3: Official MOE Model Written Solve (or another Short Solve if Q1 was eOfficial)
      !isShortSolveId(archId) && !MCQ_IDS.includes(archId)
        ? shortSolveToWizardQuestion(genShortSolve(primarySs, baseSeed + 163), `${archId}-e3`)
        : eOfficial,
      // Q4: Fresh Parametric MCQ #1
      mcqToWizardQuestion(genMcq(altMcq2, baseSeed + 199), `${archId}-e4`),
      // Q5: Fresh Parametric MCQ #2
      mcqToWizardQuestion(genMcq(altMcq3, baseSeed + 241), `${archId}-e5`),
    ];

    return {
      subjectId: 'math',
      subjectLabelEn: 'Mathematics',
      archetypeId: archId,
      title: meta.titleEn,
      titleDir: 'ltr',
      keyRule: <ArabicCoachText text={meta.briefingAr} />,
      keyRuleDir: 'rtl',
      whiteboard: <ArchetypeWhiteboard targetId={archId} />,
      audioPlayer: (
        <AudioBriefingBar
          clipId={meta.briefingClipId}
          transcriptAr={meta.briefingAr}
          speechAr={meta.briefingSpeechAr}
          labelEn="Listen to Cairo Explanation"
          englishTerms={meta.examEnglishTerms}
        />
      ),
      practice5,
      exam5,
    };
  }, [params, sessionSeed]);

  if (!params || !lesson) return null;
  return <GuidedMissionWizard params={params} lesson={lesson} />;
};
