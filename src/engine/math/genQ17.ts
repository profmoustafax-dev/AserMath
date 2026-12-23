import {
  mulberry32,
  pick,
  randInt,
  formatVertexForm,
  formatExpandedQuadratic,
  parseNumericInput,
  approxEq,
} from './prng';
import type { StepMarkItem, WiseFeedback } from './types';

export interface Q17Spec {
  seed: number;
  a: 1 | -1;
  h: number; // in [-3, 3] \ {0}
  k: number; // chosen so all 7 points fit strictly in [-6, 6] x [-9, 9]
  form: 'vertex' | 'standard';
  formulaLatex: string;
  xs: number[]; // 7 integer x-values
  ys: number[]; // corresponding exact integer f(x) values, all in [-9, 9]
  isAsymmetricTransfer: boolean;
  extremeType: 'min' | 'max';
  extremeValue: number;
  authority: 'practice-estimate';
}

export interface Q17Submission {
  tableYsRaw: string[]; // length 7
  plottedPoints: { x: number; y: number }[];
  vertexXRaw: string;
  vertexYRaw: string;
  axisXRaw: string;
  extremeType: 'min' | 'max' | '';
  extremeValRaw: string;
}

export interface Q17GradeResult {
  earnedMarks: number;
  maxMarks: 3;
  steps: StepMarkItem[];
  feedback: WiseFeedback;
  passed: boolean;
  signFlipVertexTrap: boolean;
}

export function genQ17(seed: number, options?: { asymmetricTransfer?: boolean }): Q17Spec {
  const rng = mulberry32(seed ^ 0x17e3a9);
  const a: 1 | -1 = rng() > 0.35 ? 1 : -1;
  const h = pick(rng, [-3, -2, -1, 1, 2, 3]);
  const form: 'vertex' | 'standard' = seed % 2 === 0 ? 'vertex' : 'standard';

  // Ensure all 7 points fit inside [-6, 6] x [-9, 9]
  // For symmetric window [h - 3, h + 3]: (x - h)^2 ranges 0..9
  // If a = 1: y in [k, k + 9] => choose k in [-6, 0] (so y in [-6, 9] ⊆ [-9, 9])
  // If a = -1: y in [k - 9, k] => choose k in [0, 6] (so y in [-9, 6] ⊆ [-9, 9])
  let k = a === 1 ? randInt(rng, -5, 0) : randInt(rng, 0, 5);
  // Avoid k === 0 too often so vertex (h, k) is interesting
  if (k === 0 && rng() > 0.25) {
    k = a === 1 ? -1 : 2;
  }

  let xs: number[];
  let isAsymmetricTransfer = false;
  if (options?.asymmetricTransfer) {
    // Shift window by +1 or -1 while staying strictly inside [-6, 6] and keeping vertex inside interval
    const shift = h <= 0 ? 1 : -1;
    const candidate = Array.from({ length: 7 }, (_, i) => h - 3 + shift + i);
    const fitsX = candidate[0] >= -6 && candidate[6] <= 6;
    // Also check max deviation (<= 4 -> 16) fits in [-9, 9] -> adjust k if needed
    const maxSq = Math.max(...candidate.map((x) => (x - h) * (x - h)));
    if (fitsX && maxSq <= 9) {
      xs = candidate;
      isAsymmetricTransfer = true;
    } else {
      // Keep 7 points in [h-3, h+3] or 6-span shifted if needed — strictly keep maxSq <= 9 so y in [-9, 9]
      xs = Array.from({ length: 7 }, (_, i) => h - 3 + i);
    }
  } else {
    xs = Array.from({ length: 7 }, (_, i) => h - 3 + i);
  }

  const ys = xs.map((x) => a * (x - h) * (x - h) + k);

  const formulaLatex =
    form === 'vertex'
      ? `f(x) = ${formatVertexForm(a, h, k)}`
      : `f(x) = ${formatExpandedQuadratic(a, h, k)}`;

  return {
    seed,
    a,
    h,
    k,
    form,
    formulaLatex,
    xs,
    ys,
    isAsymmetricTransfer,
    extremeType: a === 1 ? 'min' : 'max',
    extremeValue: k,
    authority: 'practice-estimate',
  };
}

export function gradeQ17(spec: Q17Spec, sub: Q17Submission): Q17GradeResult {
  // 1. Table (1.0m: 7/7 => 1.0, 5..6/7 => 0.5)
  const parsedTable = spec.xs.map((_, i) => parseNumericInput(sub.tableYsRaw[i] ?? ''));
  let tableRight = 0;
  for (let i = 0; i < spec.xs.length; i++) {
    if (parsedTable[i] !== null && approxEq(parsedTable[i]!, spec.ys[i], 1e-3)) {
      tableRight++;
    }
  }
  const tableMarks = tableRight === spec.xs.length ? 1.0 : tableRight >= 5 ? 0.5 : 0;

  // 2. Tap-to-Plot (0.5m, ECF evaluated against student's submitted table!)
  const expectedPlotPoints = spec.xs.map((x, i) => ({
    x,
    y: parsedTable[i] !== null ? parsedTable[i]! : spec.ys[i],
  }));
  let plotMatches = 0;
  for (const exp of expectedPlotPoints) {
    if (sub.plottedPoints.some((p) => p.x === exp.x && approxEq(p.y, exp.y, 1e-3))) {
      plotMatches++;
    }
  }
  const plotMarks = plotMatches >= spec.xs.length - 1 ? 0.5 : 0;
  const plotIsEcf = tableRight < spec.xs.length && plotMarks === 0.5;

  // 3. Vertex (0.5m — catches (-h, k) sign-flip trap!)
  const vx = parseNumericInput(sub.vertexXRaw);
  const vy = parseNumericInput(sub.vertexYRaw);
  const vertexExact = vx !== null && vy !== null && approxEq(vx, spec.h) && approxEq(vy, spec.k);
  const signFlipVertexTrap =
    !vertexExact && vx !== null && vy !== null && approxEq(vx, -spec.h) && approxEq(vy, spec.k);
  const vertexMarks = vertexExact ? 0.5 : 0;

  // 4. Axis of symmetry x = h (0.5m — ECF against student's vertex h!)
  const ax = parseNumericInput(sub.axisXRaw);
  const ecfH = vx !== null ? vx : spec.h;
  const axisExact = ax !== null && approxEq(ax, spec.h);
  const axisEcf = !axisExact && ax !== null && approxEq(ax, ecfH);
  const axisMarks = axisExact || axisEcf ? 0.5 : 0;

  // 5. Polarity [Max|Min] + value (0.5m — ECF against student's vertex k!)
  const extVal = parseNumericInput(sub.extremeValRaw);
  const ecfK = vy !== null ? vy : spec.k;
  const polarityOk = sub.extremeType === spec.extremeType;
  const extExact = polarityOk && extVal !== null && approxEq(extVal, spec.k);
  const extEcf = !extExact && polarityOk && extVal !== null && approxEq(extVal, ecfK);
  const extMarks = extExact || extEcf ? 0.5 : 0;

  const earnedMarks =
    Math.round((tableMarks + plotMarks + vertexMarks + axisMarks + extMarks) * 2) / 2;

  const steps: StepMarkItem[] = [
    {
      id: 'q17-table',
      label: 'Value table (7 points)',
      maxMarks: 1.0,
      earnedMarks: tableMarks,
      status: tableMarks === 1 ? 'earned' : tableMarks > 0 ? 'ecf' : 'missed',
      authority: spec.authority,
    },
    {
      id: 'q17-plot',
      label: 'Plot points & parabola curve',
      maxMarks: 0.5,
      earnedMarks: plotMarks,
      status: plotIsEcf ? 'ecf' : plotMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
      noteAr: plotIsEcf ? 'خدت نص الدرجة بـ ECF عشان رسمت نقط جدولك مظبوط.' : undefined,
    },
    {
      id: 'q17-vertex',
      label: 'Vertex (h, k)',
      maxMarks: 0.5,
      earnedMarks: vertexMarks,
      status: signFlipVertexTrap ? 'trap' : vertexMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
      noteAr: signFlipVertexTrap
        ? 'فخ الإشارة جوه القوس: $(x - h)^2$ بتعكس إشارة $h$ لما نطلع الـ Vertex!'
        : undefined,
    },
    {
      id: 'q17-axis',
      label: 'Axis of symmetry x = h',
      maxMarks: 0.5,
      earnedMarks: axisMarks,
      status: axisEcf ? 'ecf' : axisMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
    {
      id: 'q17-ext',
      label: 'Maximum / Minimum value',
      maxMarks: 0.5,
      earnedMarks: extMarks,
      status: extEcf ? 'ecf' : extMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
  ];

  let feedback: WiseFeedback;
  if (earnedMarks === 3 && vertexExact) {
    feedback = {
      creditAr: 'رسمة نضيفة يا آسر — 3 من 3 كاملة في الـ Quadratic Graph.',
      trapAr: 'الـ Value Table والرسم والـ Vertex ومعادلة الـ Axis of Symmetry كلهم تمام.',
      fixAr: 'خلّينا نعدّي على الصيغة التانية (Standard Form / Vertex Form) عشان نضمنها بأي شكل في الامتحان.',
      speechAr:
        'رسمة نضيفة يا آسر، تلاتة من تلاتة كاملة في الـ Quadratic Graph. الجدول والرسم والـ Vertex ومعادلة الـ Axis of Symmetry كلهم مظبوطين.',
    };
  } else if (signFlipVertexTrap) {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — الجدول والرسم ممتازين.`,
      trapAr: `فخ إشارة القوس: كتبت $(${vx}, ${vy})$ بدل $(${spec.h}, ${spec.k})$.`,
      fixAr: 'إشارة الرقم اللي جوه القوس $(x - h)^2$ بتتقلب لما تطلع الـ Vertex، أو بص على أقل أو أعلى نقطة في الجدول مباشرة.',
      speechAr: `بص يا آسر، انت خدت ${earnedMarks} من تلاتة، بس وقعت في فخ إشارة القوس. الرقم اللي جوه القوس بتتعكس إشارته لما تطلع الـ Vertex، وكمان الجدول نفسه بيبينلك نقطة الـ Symmetry بوضوح.`,
      rescueNodeId: 'N1',
      trapCode: 'vertexSignFlip',
    };
  } else if (tableRight < spec.xs.length) {
    feedback = {
      creditAr: `جمعت ${earnedMarks} من 3 لحد دلوقتي.`,
      trapAr: 'فيه خطأ Substitution في الجدول — غالبًا Squaring لرقم Negative.',
      fixAr: 'افتكر إن الجدول لازم يطلع Symmetric حول الـ Vertex. افتح أداة الـ Signs في 90 ثانية ونصلح الخانة الغلط بس.',
      speechAr: `بص يا آسر، جمعت ${earnedMarks} من تلاتة. الجدول بتاع الـ Quadratic Function لازم يطلع Symmetric يمين وشمال الـ Vertex. راجع الـ Substitution للأرقام الـ Negative وهتقفل التلاتة.`,
      rescueNodeId: 'N1',
      trapCode: 'tableSubstitutionError',
    };
  } else {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — الجدول في جيبك.`,
      trapAr: !polarityOk
        ? 'عكست Minimum و Maximum — بص الـ Parabola مفتوحة Upward ولا Downward.'
        : 'راجع تثبيت كل النقط على الـ Grid ومعادلة الـ Axis of Symmetry $x = h$.',
      fixAr:
        spec.a === 1
          ? `الـ Parabola مفتوحة Upward ($+x^2$) فده Minimum $= ${spec.k}$ عند $x = ${spec.h}$.`
          : `الـ Parabola مفتوحة Downward ($-x^2$) فده Maximum $= ${spec.k}$ عند $x = ${spec.h}$.`,
      speechAr: `بص يا آسر، خدت ${earnedMarks} من تلاتة والجدول مظبوط. بص بس الـ Parabola مفتوحة Upward تبقى Minimum، و Downward تبقى Maximum، وثبّت النقط على الـ Grid.`,
      rescueNodeId: 'E1',
      trapCode: !polarityOk ? 'polarityMismatch' : 'graphDetailError',
    };
  }

  return {
    earnedMarks,
    maxMarks: 3,
    steps,
    feedback,
    passed: earnedMarks >= 2.5 && vertexExact,
    signFlipVertexTrap,
  };
}
