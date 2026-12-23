import { mulberry32, pick, randInt, shuffle, parseNumericInput, approxEq } from './prng';
import type { StepMarkItem, WiseFeedback } from './types';

export interface Q15Spec {
  seed: number;
  values: number[];
  mean: number;
  deviations: number[];
  squaredDeviations: number[];
  sumSquaredDeviations: number;
  sigma: number;
  authority: 'practice-estimate';
}

export interface Q15Submission {
  meanRaw: string;
  deviationsRaw: string[];
  squaredRaw: string[];
  sumSquaredRaw: string;
  sigmaRaw: string;
}

export interface Q15GradeResult {
  earnedMarks: number;
  maxMarks: 3;
  steps: StepMarkItem[];
  feedback: WiseFeedback;
  passed: boolean;
  negativeSquareTrapDetected: boolean;
}

/**
 * Curated zero-sum integer deviation sets guaranteed to yield EXACT integer mean AND EXACT integer sigma!
 * Checked mathematically: sum(d) === 0 and sum(d^2) / n === sigma^2 (perfect square).
 */
const ZERO_SUM_INTEGER_SIGMA_SETS: ReadonlyArray<{ devs: readonly number[]; sigma: number }> = [
  // n = 5, sigma = 2 (sum d^2 = 20)
  { devs: [-3, -1, 0, 1, 3], sigma: 2 },
  { devs: [-4, 1, 1, 1, 1], sigma: 2 },
  { devs: [-1, -1, -1, -1, 4], sigma: 2 },
  // n = 5, sigma = 4 (sum d^2 = 80)
  { devs: [-6, -2, 0, 2, 6], sigma: 4 },
  { devs: [-7, -1, 1, 2, 5], sigma: 4 },
  { devs: [-5, -2, -1, 1, 7], sigma: 4 },
  { devs: [-5, -3, -1, 3, 6], sigma: 4 },
  { devs: [-6, -3, 1, 3, 5], sigma: 4 },
  // n = 5, sigma = 6 (sum d^2 = 180)
  { devs: [-9, -3, 0, 3, 9], sigma: 6 },
  { devs: [-8, -5, 1, 3, 9], sigma: 6 },
  { devs: [-9, -3, -1, 5, 8], sigma: 6 },
  // n = 6, sigma = 2 (sum d^2 = 24)
  { devs: [-3, -2, 0, 1, 1, 3], sigma: 2 },
  { devs: [-3, -1, -1, 0, 2, 3], sigma: 2 },
  // n = 6, sigma = 3 (sum d^2 = 54)
  { devs: [-5, -1, -1, 1, 1, 5], sigma: 3 },
  { devs: [-4, -3, 0, 0, 2, 5], sigma: 3 },
  { devs: [-5, -2, 0, 0, 3, 4], sigma: 3 },
  // n = 6, sigma = 4 (sum d^2 = 96)
  { devs: [-6, -4, 0, 2, 2, 6], sigma: 4 },
  { devs: [-6, -2, -2, 0, 4, 6], sigma: 4 },
  { devs: [-6, -4, -1, 3, 3, 5], sigma: 4 },
  { devs: [-5, -3, -3, 1, 4, 6], sigma: 4 },
];

export function genSD(seed: number): Q15Spec {
  const rng = mulberry32(seed ^ 0x15b4c2);
  const chosen = pick(rng, ZERO_SUM_INTEGER_SIGMA_SETS);
  const minDev = Math.min(...chosen.devs);
  // Pick mean so every x value is strictly positive (between 2 and 35)
  const minMean = Math.max(8, Math.abs(minDev) + 2);
  const maxMean = Math.min(26, minMean + 12);
  const mean = randInt(rng, minMean, maxMean);

  const shuffledDevs = shuffle(rng, chosen.devs);
  const values = shuffledDevs.map((d) => mean + d);
  const squaredDeviations = shuffledDevs.map((d) => d * d);
  const sumSquaredDeviations = squaredDeviations.reduce((acc, v) => acc + v, 0);

  return {
    seed,
    values,
    mean,
    deviations: shuffledDevs,
    squaredDeviations,
    sumSquaredDeviations,
    sigma: chosen.sigma,
    authority: 'practice-estimate',
  };
}

export function gradeSD(spec: Q15Spec, sub: Q15Submission): Q15GradeResult {
  const n = spec.values.length;
  const studentMean = parseNumericInput(sub.meanRaw);
  const meanCorrect = studentMean !== null && approxEq(studentMean, spec.mean, 1e-4);
  const meanMarks = meanCorrect ? 0.5 : 0;

  // ECF base mean: use student's entered mean if numeric so downstream steps can earn full ECF!
  const ecfMean = studentMean !== null ? studentMean : spec.mean;

  const studentDevs = spec.values.map((_, i) => parseNumericInput(sub.deviationsRaw[i] ?? ''));
  let devCorrectCount = 0;
  for (let i = 0; i < n; i++) {
    const expectedDev = spec.values[i] - ecfMean;
    if (studentDevs[i] !== null && approxEq(studentDevs[i]!, expectedDev, 1e-2)) {
      devCorrectCount++;
    }
  }
  const devMarks = devCorrectCount === n ? 0.5 : 0;
  const devIsEcf = !meanCorrect && studentMean !== null && devMarks === 0.5;

  // Column 3: (x - x̄)^2 with ECF against student's entered deviation + explicit (-a)^2 = -a^2 trap detection
  const studentSqs = spec.values.map((_, i) => parseNumericInput(sub.squaredRaw[i] ?? ''));
  let sqCorrectCount = 0;
  let negativeSquareTrapDetected = false;

  for (let i = 0; i < n; i++) {
    const baseDev = studentDevs[i] !== null ? studentDevs[i]! : spec.values[i] - ecfMean;
    const expectedSq = baseDev * baseDev;
    const gotSq = studentSqs[i];
    if (gotSq !== null) {
      if (approxEq(gotSq, expectedSq, 1e-2)) {
        sqCorrectCount++;
      } else if (baseDev < 0 && approxEq(gotSq, -expectedSq, 1e-2)) {
        negativeSquareTrapDetected = true;
      }
    }
  }
  const sqMarks = sqCorrectCount === n ? 1.0 : sqCorrectCount >= n - 1 ? 0.5 : 0;
  const sqIsEcf = (!meanCorrect || devMarks === 0) && sqMarks > 0;

  // Sum Σ(x - x̄)^2 with ECF against student's entered squared column
  const allSqsNumeric = studentSqs.every((v) => v !== null);
  const ecfSumTarget = allSqsNumeric
    ? studentSqs.reduce((acc, v) => acc + (v ?? 0), 0)
    : spec.sumSquaredDeviations;
  const studentSum = parseNumericInput(sub.sumSquaredRaw);
  const sumCorrect = studentSum !== null && approxEq(studentSum, ecfSumTarget, 1e-2);
  const sumMarks = sumCorrect ? 0.5 : 0;
  const sumIsEcf = (!meanCorrect || sqMarks < 1.0) && sumMarks === 0.5 && !approxEq(ecfSumTarget, spec.sumSquaredDeviations, 1e-2);

  // Final σ = √(Σ / n) with ECF against student's entered Σ
  const ecfSigmaBase = studentSum !== null && studentSum >= 0 ? studentSum : spec.sumSquaredDeviations;
  const expectedSigma = Math.sqrt(ecfSigmaBase / n);
  const studentSigma = parseNumericInput(sub.sigmaRaw);
  const sigmaCorrect = studentSigma !== null && approxEq(studentSigma, expectedSigma, 0.06);
  const sigmaMarks = sigmaCorrect ? 0.5 : 0;
  const sigmaIsEcf = (!meanCorrect || !approxEq(ecfSigmaBase, spec.sumSquaredDeviations, 1e-2)) && sigmaMarks === 0.5;

  const earnedMarks = Math.round((meanMarks + devMarks + sqMarks + sumMarks + sigmaMarks) * 2) / 2;

  const steps: StepMarkItem[] = [
    {
      id: 'q15-mean',
      label: 'Arithmetic mean x̄ = Σx / n',
      maxMarks: 0.5,
      earnedMarks: meanMarks,
      status: meanMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
    {
      id: 'q15-dev',
      label: 'Deviations column (x − x̄)',
      maxMarks: 0.5,
      earnedMarks: devMarks,
      status: devIsEcf ? 'ecf' : devMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
      noteAr: devIsEcf ? 'خدت نص الدرجة بـ ECF عشان طرحت صح على الـ Mean بتاعك.' : undefined,
    },
    {
      id: 'q15-sq',
      label: 'Squared deviations (x − x̄)²',
      maxMarks: 1.0,
      earnedMarks: sqMarks,
      status: negativeSquareTrapDetected ? 'trap' : sqIsEcf ? 'ecf' : sqMarks === 1 ? 'earned' : 'missed',
      authority: spec.authority,
      noteAr: negativeSquareTrapDetected
        ? 'فخ الـ Calculator: $(-a)^2$ لازم تطلع Positive دايماً مش Negative!'
        : undefined,
    },
    {
      id: 'q15-sum',
      label: 'Total Σ(x − x̄)²',
      maxMarks: 0.5,
      earnedMarks: sumMarks,
      status: sumIsEcf ? 'ecf' : sumMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
    {
      id: 'q15-sigma',
      label: 'Standard deviation σ = √(Σ / n)',
      maxMarks: 0.5,
      earnedMarks: sigmaMarks,
      status: sigmaIsEcf ? 'ecf' : sigmaMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
  ];

  let feedback: WiseFeedback;
  if (earnedMarks === 3 && meanCorrect) {
    feedback = {
      creditAr: '3 من 3 مضمونة يا آسر — أسهل 3 درجات في الامتحان بقوا في جيبك.',
      trapAr: 'ولا غلطة في الـ Signs ولا في الـ Squaring ولا في الـ Square Root.',
      fixAr: 'خلّينا نقفل نسخة جديدة لوحدك عشان نثبّت الـ Standard Deviation للأبد.',
      speechAr:
        'تلاتة من تلاتة كاملة يا آسر، أسهل تلات درجات في الامتحان بقوا في جيبك. الجدول والـ Signs والـ Square Root كلهم مظبوطين. يلا نأكدها بسؤال تاني.',
    };
  } else if (negativeSquareTrapDetected) {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — الـ Mean والطرح تمام.`,
      trapAr: 'فخ الـ Negative Square: كتبت مربع رقم Negative بإشارة Negative.',
      fixAr: 'أي رقم في عمود $(x - \\bar{x})^2$ لازم يطلع Positive دايماً. افتح أداة الـ 90 ثانية عشان الفخ ده ما يرجعش تاني.',
      speechAr: `بص يا آسر، انت خدت ${earnedMarks} من تلاتة، بس وقعت في فخ الـ Negative Square. لما تعمل Square لرقم Negative لازم يطلع Positive دايماً. افتح أداة الـ Signs في تسعين ثانية ونرجع نصلح نفس العمود.`,
      rescueNodeId: 'N1',
      trapCode: 'negativeSquareTrap',
    };
  } else if (!meanCorrect && earnedMarks >= 2.0) {
    feedback = {
      creditAr: `شوف جمال الـ ECF: خدت ${earnedMarks} من 3 عشان باقي الجدول ماشي صح.`,
      trapAr: 'الغلطة الوحيدة كانت في حساب الـ Mean في أول سطر.',
      fixAr: `اجمع القيم واقسم على $${n}$ تطلع $\\bar{x} = ${spec.mean}$، وعدّل السطر الأول بس وهتاخد الـ 3 كاملة.`,
      speechAr: `بص يا آسر، انت خدت ${earnedMarks} من تلاتة عشان خطوات الجدول اللي تحت صح. الغلطة الوحيدة كانت في حساب الـ Mean في أول سطر. اجمع الأرقام واقسم على ${n} وهتجيب التلاتة من تلاتة.`,
      rescueNodeId: 'S1',
      trapCode: 'meanSlipEcfSaved',
    };
  } else if (!meanCorrect) {
    feedback = {
      creditAr: `جمعت ${earnedMarks} من 3 لحد دلوقتي.`,
      trapAr: 'الوقعة بدأت من حساب الـ Mean $\\bar{x}$ في أول خطوة.',
      fixAr: `مجموع القيم على عددهم ($${n}$) يديك $\\bar{x} = ${spec.mean}$. افتح أداة الـ Mean في 90 ثانية ونرجع للجدول.`,
      speechAr: `بص يا آسر، جمعت ${earnedMarks} من تلاتة، بس محتاجين نظبط حساب الـ Mean في أول سطر. افتح أداة الـ Mean في تسعين ثانية ونرجع نكمل نفس الجدول.`,
      rescueNodeId: 'S1',
      trapCode: 'meanError',
    };
  } else {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — الـ Mean تمام في جيبك.`,
      trapAr:
        sigmaMarks === 0
          ? 'نسيت تقسم على $n$ أو تاخد الـ Square Root في آخر سطر.'
          : 'فيه رقم واحد في الطرح أو الجمع محتاج مراجعة سريعة.',
      fixAr: `تأكد إن مجموع عمود $(x - \\bar{x})$ يساوي $0$، واقسم الـ Total على $${n}$ وبعدين خد الـ Square Root.`,
      speechAr: `بص يا آسر، انت خدت ${earnedMarks} من تلاتة والـ Mean صح. راجع بس إن مجموع عمود الـ Deviations يساوي zero، وبعدين اقسم الـ Total على ${n} وخد الـ Square Root.`,
      rescueNodeId: sigmaMarks === 0 ? 'N4' : 'S1',
      trapCode: sigmaMarks === 0 ? 'sigmaFormulaError' : 'tableArithmeticSlip',
    };
  }

  return {
    earnedMarks,
    maxMarks: 3,
    steps,
    feedback,
    passed: earnedMarks >= 2.5 && meanCorrect,
    negativeSquareTrapDetected,
  };
}
