import {
  mulberry32,
  pick,
  randInt,
  shuffle,
  formatFracLatex,
  parseNumericInput,
  approxEq,
} from './prng';
import type { ArchetypeId, PrereqId, StepMarkItem, WiseFeedback } from './types';

export interface McqOption {
  id: string;
  labelLatex: string;
  isCorrect: boolean;
  trapCode?: string;
  trapNoteAr?: string;
  isBookletEcho?: boolean;
}

export interface McqSpec {
  archetypeId: ArchetypeId;
  seed: number;
  promptEn: string;
  promptLatex?: string;
  /** Optional stem-and-leaf or mini SVG metadata */
  stemLeaf?: { rows: { stem: number; leaves: number[] }[]; keyText: string };
  options: McqOption[];
  correctOptionId: string;
  rescueNodeId: PrereqId;
  solutionAr: string;
  solutionSpeechAr: string;
  authority: 'practice-estimate';
}

export interface ShortSolveSpec {
  archetypeId: 'M10' | 'M11' | 'M12' | 'M14';
  seed: number;
  maxMarks: 2 | 3;
  promptEn: string;
  promptLatex: string;
  stepsSpec: {
    id: string;
    labelEn: string;
    placeholder: string;
    expectedValue: number;
    maxMarks: number;
    unit?: string;
  }[];
  /** Optional M14 right triangle SVG diagram */
  rightTriangle?: {
    angleDeg: 30 | 45 | 60;
    knownSideLabel: string;
    knownSideRole: 'opp' | 'adj' | 'hyp';
    unknownSideRole: 'opp' | 'adj' | 'hyp';
    exactLatex: string;
  };
  rescueNodeId: PrereqId;
  solutionLatex: string;
  solutionAr: string;
  authority: 'practice-estimate';
}

export interface ShortSolveGradeResult {
  earnedMarks: number;
  maxMarks: number;
  steps: StepMarkItem[];
  feedback: WiseFeedback;
  passed: boolean;
}

function makeUniqueMcqOptions(
  rng: () => number,
  correct: Omit<McqOption, 'id' | 'isCorrect'>,
  distractors: Omit<McqOption, 'id' | 'isCorrect'>[]
): { options: McqOption[]; correctOptionId: string } {
  const seen = new Set<string>([correct.labelLatex]);
  const filtered: Omit<McqOption, 'id' | 'isCorrect'>[] = [];
  for (const d of distractors) {
    if (!seen.has(d.labelLatex)) {
      seen.add(d.labelLatex);
      filtered.push(d);
    }
    if (filtered.length === 3) break;
  }
  const letters = ['a', 'b', 'c', 'd'];
  const all = shuffle(rng, [
    { ...correct, isCorrect: true },
    ...filtered.map((d) => ({ ...d, isCorrect: false })),
  ]);
  const options: McqOption[] = all.map((o, idx) => ({
    ...o,
    id: letters[idx],
  }));
  const correctOptionId = options.find((o) => o.isCorrect)!.id;
  return { options, correctOptionId };
}

export function genMcq(archetypeId: ArchetypeId, seed: number): McqSpec {
  const rng = mulberry32(seed ^ (archetypeId.charCodeAt(1) * 9973 + archetypeId.charCodeAt(2) * 313));

  switch (archetypeId) {
    case 'M01': {
      // Laws of exponents: (x^a)^b / (x^c)^d where ab - cd = -1 or +1 or positive integer
      const mode = seed % 2;
      if (mode === 0) {
        const a = randInt(rng, 2, 5);
        const b = randInt(rng, 3, 6);
        const totalTop = a * b;
        const c = randInt(rng, 2, 5);
        const d = Math.max(2, Math.round((totalTop + 1) / c));
        const diff = totalTop - c * d;
        const ansLatex = diff === -1 ? '\\frac{1}{x}' : diff === 1 ? 'x' : diff === 0 ? '1' : `x^{${diff}}`;
        const { options, correctOptionId } = makeUniqueMcqOptions(
          rng,
          { labelLatex: ansLatex },
          [
            {
              labelLatex: `x^{${totalTop + c * d}}`,
              trapCode: 'addedInsteadOfSubtracted',
              trapNoteAr: 'في القسمة بنطرح الأسس مش بنجمعها.',
            },
            {
              labelLatex: `x^{${a + b - (c + d)}}`,
              trapCode: 'addedPowerOfPower',
              trapNoteAr: 'قوة القوة (x^a)^b بنضرب الأسس مش بنجمعها.',
            },
            {
              labelLatex: diff === -1 ? 'x' : `x^{${diff + 2}}`,
              trapCode: 'signError',
              trapNoteAr: 'راجع إشارة طرح الأسس (اللي فوق ناقص اللي تحت).',
            },
          ]
        );
        return {
          archetypeId: 'M01',
          seed,
          promptEn: 'What is the simplest form of the expression (for x ≠ 0)?',
          promptLatex: `\\frac{(x^{${a}})^{${b}}}{(x^{${c}})^{${d}}}`,
          options,
          correctOptionId,
          rescueNodeId: 'N2',
          solutionAr: `قوة القوة بنضرب الأسس: فوق x^{${totalTop}} وتحت x^{${c * d}}، وفي القسمة بنطرح الأسس يطلع الناتج ${diff === -1 ? '1/x' : `x^${diff}`}.`,
          solutionSpeechAr: `بص يا آسر، لما تلاقي قوس مرفوع لأس بنضرب الأسس، وبعدين في القسمة بنطرح أس البسط ناقص أس المقام.`,
          authority: 'practice-estimate',
        };
      } else {
        const p = randInt(rng, 2, 5);
        const q = randInt(rng, 2, 4);
        const r = randInt(rng, 2, 5);
        const ans = p * q + r;
        const { options, correctOptionId } = makeUniqueMcqOptions(
          rng,
          { labelLatex: `a^{${ans}}` },
          [
            { labelLatex: `a^{${p + q + r}}`, trapCode: 'addedPowerOfPower', trapNoteAr: 'ضرب القوس في الأس الأول: p×q مش p+q.' },
            { labelLatex: `a^{${p * q * r}}`, trapCode: 'multipliedExponents', trapNoteAr: 'في الضرب بنجمع الأسس مش بنضربها.' },
            { labelLatex: `a^{${ans + 2}}`, trapCode: 'arithmeticSlip', trapNoteAr: 'راجع الجمع.' },
          ]
        );
        return {
          archetypeId: 'M01',
          seed,
          promptEn: 'Write the expression in simplest form:',
          promptLatex: `(a^{${p}})^{${q}} \\times a^{${r}}`,
          options,
          correctOptionId,
          rescueNodeId: 'N2',
          solutionAr: `أولاً (a^${p})^${q} = a^${p * q}، وبعدين نجمع الأسس مع a^${r} تطلع a^${ans}.`,
          solutionSpeechAr: `أول خطوة نفك القوس بضرب الأسس، وبعدين في الضرب لنفس الأساس بنجمع الأسس.`,
          authority: 'practice-estimate',
        };
      }
    }

    case 'M02': {
      // Vertex x-coordinate h = -b/(2a) of f(x) = a x^2 + b x + c
      const a = pick(rng, [1, 2, 3]);
      const h = pick(rng, [-3, -2, -1, 1, 2, 3, 4]);
      const b = -2 * a * h;
      const c = randInt(rng, 1, 9);
      const bTerm = b > 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
      const { options, correctOptionId } = makeUniqueMcqOptions(
        rng,
        { labelLatex: `${h}` },
        [
          { labelLatex: `${-h}`, trapCode: 'droppedNegativeInVertex', trapNoteAr: 'القانون h = -b / (2a) فيه سالب في البسط!' },
          { labelLatex: `${2 * h}`, trapCode: 'forgotDivideBy2', trapNoteAr: 'نسيت تضرب a في 2 في المقام (2a).' },
          { labelLatex: `${c}`, trapCode: 'pickedConstant', trapNoteAr: 'الثابت c ده تقاطع محور الصادات مش إحداثي الرأس h.' },
        ]
      );
      return {
        archetypeId: 'M02',
        seed,
        promptEn: 'If (h, k) is the vertex of the curve of f, what is the value of h?',
        promptLatex: `f(x) = ${a === 1 ? '' : a}x^2 ${bTerm} + ${c}`,
        options,
        correctOptionId,
        rescueNodeId: 'N1',
        solutionAr: `إحداثي الرأس h = -b/(2a) = ${-b}/(${2 * a}) = ${h}.`,
        solutionSpeechAr: `قانون الرأس إتش بيساوي سالب بي على اتنين إيه. عوض بالإشارات صح هيطلعلك ${h}.`,
        authority: 'practice-estimate',
      };
    }

    case 'M03': {
      // Dilation scale factor k from A(x, y) to B(kx, ky)
      const pairs: [number, number][] = [
        [1, 2],
        [1, 3],
        [2, 3],
        [3, 2],
        [2, 1],
        [3, 1],
      ];
      const [num, den] = pick(rng, pairs);
      const xBase = pick(rng, [2, 3, 4]) * den;
      const yBase = pick(rng, [-1, -2, 1, 2]) * den;
      const xImg = (xBase * num) / den;
      const yImg = (yBase * num) / den;
      const ansLatex = formatFracLatex(num, den);
      const { options, correctOptionId } = makeUniqueMcqOptions(
        rng,
        { labelLatex: ansLatex },
        [
          { labelLatex: formatFracLatex(den, num), trapCode: 'invertedScaleFactor', trapNoteAr: 'معامل التمدد = الصورة ÷ الأصل مش الأصل ÷ الصورة!' },
          { labelLatex: formatFracLatex(-num, den), trapCode: 'signError', trapNoteAr: 'الإشارتين زي بعض فالمعامل موجب.' },
          { labelLatex: `${Math.abs(xBase - xImg)}`, trapCode: 'subtractedCoords', trapNoteAr: 'التمدد قسمة مش طرح.' },
        ]
      );
      return {
        archetypeId: 'M03',
        seed,
        promptEn: 'Find the dilation factor centered at the origin O(0, 0) mapping A to B:',
        promptLatex: `A(${xBase}, ${yBase}) \\longrightarrow B(${xImg}, ${yImg})`,
        options,
        correctOptionId,
        rescueNodeId: 'N3',
        solutionAr: `معامل التمدد k = الصورة ÷ الأصل = ${xImg}/${xBase}.`,
        solutionSpeechAr: `معامل التمدد دايماً بيساوي إحداثي الصورة على إحداثي الأصل، يعني نقسم إكس بتاعة بي على إكس بتاعة إيه.`,
        authority: 'practice-estimate',
      };
    }

    case 'M04': {
      // Similar polygons perimeter ratio
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [5, 6, 7],
        [4, 5, 6],
        [6, 8, 10],
      ];
      const [s1, s2, s3] = pick(rng, triples);
      const k = pick(rng, [2, 3, 4]);
      const pSmall = s1 + s2 + s3;
      const pBig = pSmall * k;
      const sideBig = s1 * k;
      const { options, correctOptionId } = makeUniqueMcqOptions(
        rng,
        { labelLatex: `${pBig}\\text{ cm}` },
        [
          { labelLatex: `${pSmall * k * k}\\text{ cm}`, trapCode: 'squaredScaleFactor', trapNoteAr: 'نسبة المحيطين = معامل التشابه k (المساحة هي اللي k²).' },
          { labelLatex: `${pSmall}\\text{ cm}`, trapCode: 'forgotScale', trapNoteAr: 'ده محيط المثلث الصغير بس.' },
          { labelLatex: `${pSmall + sideBig}\\text{ cm}`, trapCode: 'addedSide', trapNoteAr: 'المحيط بيضرب في معامل التشابه مش بيتجمع.' },
        ]
      );
      return {
        archetypeId: 'M04',
        seed,
        promptEn: `△DEF ∼ △ABC. If DE = ${s1} cm, EF = ${s2} cm, DF = ${s3} cm, and corresponding side AB = ${sideBig} cm, find the perimeter of △ABC:`,
        promptLatex: `\\text{Perimeter}(\\triangle ABC) = \\text{?}`,
        options,
        correctOptionId,
        rescueNodeId: 'G2',
        solutionAr: `معامل التشابه k = ${sideBig}/${s1} = ${k}. محيط الصغير = ${pSmall}، يبقى محيط الكبير = ${k} × ${pSmall} = ${pBig} cm.`,
        solutionSpeechAr: `النسبة بين المحيطين بتساوي معامل التشابه مباشرة. نقسم الضلع الكبير على الصغير ونضرب في محيط المثلث الصغير.`,
        authority: 'practice-estimate',
      };
    }

    case 'M05': {
      // If b^y = val, find (b^p)^y
      const base = pick(rng, [2, 3, 5]);
      const power = pick(rng, [2, 3]);
      const bigBase = Math.pow(base, power);
      const val = pick(rng, [2, 3, 4]);
      const ans = Math.pow(val, power);
      const { options, correctOptionId } = makeUniqueMcqOptions(
        rng,
        { labelLatex: `${ans}` },
        [
          { labelLatex: `${val * power}`, trapCode: 'multipliedInsteadOfPower', trapNoteAr: `(${base}^y)^${power} = ${val}^${power} مش ${val}×${power}!` },
          { labelLatex: `${bigBase * val}`, trapCode: 'multipliedByBase', trapNoteAr: 'ما نضربش الأساس في القيمة.' },
          { labelLatex: `${val + power}`, trapCode: 'addedPower', trapNoteAr: 'نرفع القيمة للأس مش نجمعهم.' },
        ]
      );
      return {
        archetypeId: 'M05',
        seed,
        promptEn: `If ${base}^y = ${val}, what is the value of ${bigBase}^y?`,
        promptLatex: `${base}^y = ${val} \\implies ${bigBase}^y = \\text{?}`,
        options,
        correctOptionId,
        rescueNodeId: 'N5',
        solutionAr: `نكتب ${bigBase} = ${base}^${power}، يبقى ${bigBase}^y = (${base}^y)^${power} = ${val}^${power} = ${ans}.`,
        solutionSpeechAr: `نحوّل ${bigBase} لـ ${base} أس ${power}، وبعدين نعوض بقيمة ${base} أس واي ونرفعها لأس ${power}.`,
        authority: 'practice-estimate',
      };
    }

    case 'M06': {
      // Zeroes of rational or polynomial function (catches excluded denominator zero!)
      const r = pick(rng, [2, 3, 4, 5]);
      const isTrapRational = seed % 2 === 0;
      if (isTrapRational) {
        const { options, correctOptionId } = makeUniqueMcqOptions(
          rng,
          { labelLatex: '\\varnothing' },
          [
            { labelLatex: `\\{${r}\\}`, trapCode: 'forgotExcludedZero', trapNoteAr: `x = ${r} بيصفّر المقام كمان فمستبعد من الـ domain، يبقى الأصفار ∅!` },
            { labelLatex: `\\{${-r}, ${r}\\}`, trapCode: 'pickedDenominatorRoots', trapNoteAr: 'دي أصفار المقام مش أصفار الدالة.' },
            { labelLatex: `\\{${-r}\\}`, trapCode: 'signFlipped', trapNoteAr: 'البسط بيصفر عند +r بس مستبعد.' },
          ]
        );
        return {
          archetypeId: 'M06',
          seed,
          promptEn: 'What is the set of zeroes of the rational function f?',
          promptLatex: `f(x) = \\frac{x - ${r}}{x^2 - ${r * r}}`,
          options,
          correctOptionId,
          rescueNodeId: 'D1',
          solutionAr: `البسط بيصفر عند x = ${r}، لكن المقام (x - ${r})(x + ${r}) بيصفر عند ${r} برضه، فالقيمة مستبعدة والأصفار ∅.`,
          solutionSpeechAr: `خد بالك من الفخ ده يا آسر: القيمة اللي بتصفّر البسط هنا بتصفّر المقام كمان، فتبقى مستبعدة من الدومين ومجموعة الأصفار فاي.`,
          authority: 'practice-estimate',
        };
      } else {
        const { options, correctOptionId } = makeUniqueMcqOptions(
          rng,
          { labelLatex: `\\{${-r}, 0\\}` },
          [
            { labelLatex: `\\{${-r}\\}`, trapCode: 'droppedZeroRoot', trapNoteAr: 'لما تاخد x عامل مشترك x(x + r) = 0 لازم يطلع صفر كمان!' },
            { labelLatex: `\\{${r}, 0\\}`, trapCode: 'signFlipped', trapNoteAr: 'x + r = 0 معناها x = -r مش +r.' },
            { labelLatex: `\\{${-r}, ${r}\\}`, trapCode: 'confusedDiffSquares', trapNoteAr: 'ده مش فرق بين مربعين، فيه x في الحدين.' },
          ]
        );
        return {
          archetypeId: 'M06',
          seed,
          promptEn: 'Find the set of real zeroes of the function f:',
          promptLatex: `f(x) = x^2 + ${r}x`,
          options,
          correctOptionId,
          rescueNodeId: 'F1',
          solutionAr: `ناخد x عامل مشترك: x(x + ${r}) = 0، يبقى الأصفار هي {${-r}, 0}.`,
          solutionSpeechAr: `خد إكس عامل مشترك الأول، هيطلعلك حلين: صفر وسالب ${r}.`,
          authority: 'practice-estimate',
        };
      }
    }

    case 'M07': {
      // Complementary trig angles: sin(alpha) = cos(beta) => alpha + beta = 90
      const alpha = pick(rng, [20, 25, 30, 35, 40, 50, 55, 65]);
      const beta = 90 - alpha;
      const { options, correctOptionId } = makeUniqueMcqOptions(
        rng,
        { labelLatex: `${beta}^{\\circ}` },
        [
          { labelLatex: `${alpha}^{\\circ}`, trapCode: 'setEqual', trapNoteAr: 'sin = cos للزوايا الحادة معناها مجموعهم 90° مش متساويين.' },
          { labelLatex: `${180 - alpha}^{\\circ}`, trapCode: 'used180', trapNoteAr: 'المتممة مجموعها 90° مش 180°.' },
          { labelLatex: `${Math.abs(beta - 10)}^{\\circ}`, trapCode: 'arithmeticSlip', trapNoteAr: '90 ناقص الزاوية.' },
        ]
      );
      return {
        archetypeId: 'M07',
        seed,
        promptEn: 'If y is an acute angle and the equation below holds, find y:',
        promptLatex: `\\sin ${alpha}^{\\circ} = \\cos y`,
        options,
        correctOptionId,
        rescueNodeId: 'G3',
        solutionAr: `طالما sin = cos والزاويتين حادتين يبقى مجموعهم 90°، إذن y = 90° - ${alpha}° = ${beta}°.`,
        solutionSpeechAr: `طالما ساين زاوية بتساوي كوزاين زاوية تانية حادة، يبقى مجموعهم تسعين درجة. اطرح من تسعين تطلع ${beta} درجة.`,
        authority: 'practice-estimate',
      };
    }

    case 'M08': {
      // Perpendicular slope of ax + by = c
      const a = pick(rng, [2, 3, 4, 5]);
      const b = pick(rng, [3, 4, 5, 7].filter((v) => v !== a));
      const c = randInt(rng, 2, 11);
      // Line: ax - by = c => m1 = a/b => perpendicular m2 = -b/a
      const ansLatex = formatFracLatex(-b, a);
      const { options, correctOptionId } = makeUniqueMcqOptions(
        rng,
        { labelLatex: ansLatex },
        [
          { labelLatex: formatFracLatex(a, b), trapCode: 'usedParallelSlope', trapNoteAr: 'ده ميل الموازي! العمودي بنقلبه ونعكس إشارته.' },
          { labelLatex: formatFracLatex(b, a), trapCode: 'forgotNegative', trapNoteAr: 'قلبت الكسر ونسيت تعكس الإشارة.' },
          { labelLatex: formatFracLatex(-a, b), trapCode: 'forgotReciprocal', trapNoteAr: 'عكست الإشارة ونسيت تقلب الكسر.' },
        ]
      );
      return {
        archetypeId: 'M08',
        seed,
        promptEn: 'Find the slope of a straight line perpendicular to the line:',
        promptLatex: `${a}x - ${b}y = ${c}`,
        options,
        correctOptionId,
        rescueNodeId: 'G4',
        solutionAr: `ميل المستقيم المعطى = -a/(-b) = ${a}/${b}. ميل العمودي نقلب ونغير الإشارة يطلع -${b}/${a}.`,
        solutionSpeechAr: `الأول نجيب ميل الخط المعطى، وبعدين للخط العمودي بنقلب الكسر ونعكس إشارته.`,
        authority: 'practice-estimate',
      };
    }

    case 'M09':
    default: {
      // Stem-and-leaf range or IQR
      const isIqr = seed % 2 === 1;
      if (isIqr) {
        const q1 = randInt(rng, 18, 34);
        const iqr = pick(rng, [6.5, 7.5, 8.5, 9.5, 11.5]);
        const q3 = q1 + iqr;
        const { options, correctOptionId } = makeUniqueMcqOptions(
          rng,
          { labelLatex: `${q3}` },
          [
            { labelLatex: `${q1 - iqr}`, trapCode: 'subtractedInsteadOfAdded', trapNoteAr: 'IQR = Q3 - Q1 فـ Q3 = Q1 + IQR بالجمع مش بالطرح.' },
            { labelLatex: `${q3 + 4}`, trapCode: 'arithmeticSlip', trapNoteAr: 'راجع الجمع.' },
            { labelLatex: `${(q1 + q3) / 2}`, trapCode: 'computedMedian', trapNoteAr: 'المطلوب Q3 مش المتوسط.' },
          ]
        );
        return {
          archetypeId: 'M09',
          seed,
          promptEn: `If the interquartile range (IQR) is ${iqr} and the lower quartile Q₁ is ${q1}, what is the upper quartile Q₃?`,
          promptLatex: `Q_3 - Q_1 = ${iqr},\\quad Q_1 = ${q1}`,
          options,
          correctOptionId,
          rescueNodeId: 'S2',
          solutionAr: `من القانون IQR = Q3 - Q1 نجمع: Q3 = ${q1} + ${iqr} = ${q3}.`,
          solutionSpeechAr: `المدى الربيعي بيساوي كيو تلاتة ناقص كيو واحد، فعشان نجيب كيو تلاتة بنجمع ${q1} زائد ${iqr}.`,
          authority: 'practice-estimate',
        };
      } else {
        const minLeaf = randInt(rng, 1, 4);
        const maxLeaf = randInt(rng, 2, 8);
        const minVal = 10 + minLeaf;
        const maxVal = 30 + maxLeaf;
        const range = maxVal - minVal;
        const rows = [
          { stem: 1, leaves: [minLeaf, minLeaf + 2, 7, 8] },
          { stem: 2, leaves: [0, 2, 4, 6, 9] },
          { stem: 3, leaves: [1, maxLeaf].sort((a, b) => a - b) },
        ];
        const { options, correctOptionId } = makeUniqueMcqOptions(
          rng,
          { labelLatex: `${range}` },
          [
            { labelLatex: `${maxVal}`, trapCode: 'pickedMaxOnly', trapNoteAr: 'ده أكبر قيمة بس — لازم تطرح أصغر قيمة.' },
            { labelLatex: `${minVal}`, trapCode: 'pickedMinOnly', trapNoteAr: 'ده أصغر قيمة بس.' },
            { labelLatex: `${maxLeaf - minLeaf}`, trapCode: 'ignoredStems', trapNoteAr: 'نسيت تقرأ الـ stem (العشرات) مع الـ leaf!' },
          ]
        );
        return {
          archetypeId: 'M09',
          seed,
          promptEn: 'From the stem-and-leaf diagram below, what is the range?',
          stemLeaf: { rows, keyText: 'Key: 2 | 4 means 24' },
          options,
          correctOptionId,
          rescueNodeId: 'S2',
          solutionAr: `أكبر قيمة = ${maxVal} وأصغر قيمة = ${minVal}، يبقى المدى Range = ${maxVal} - ${minVal} = ${range}.`,
          solutionSpeechAr: `المدى بيساوي أكبر رقم ناقص أصغر رقم في الجدول، يعني ${maxVal} ناقص ${minVal} يساوي ${range}.`,
          authority: 'practice-estimate',
        };
      }
    }
  }
}

export function genShortSolve(
  archetypeId: 'M10' | 'M11' | 'M12' | 'M14',
  seed: number
): ShortSolveSpec {
  const rng = mulberry32(seed ^ (archetypeId.charCodeAt(2) * 7919));

  if (archetypeId === 'M10') {
    // Exponential equation: b^(p x + q) = b^r
    const basePairs: [number, number][] = [
      [2, 3], // 8
      [2, 4], // 16
      [2, 5], // 32
      [3, 3], // 27
      [3, 4], // 81
      [5, 3], // 125
      [7, 2], // 49
    ];
    const [b, r] = pick(rng, basePairs);
    const rhs = Math.pow(b, r);
    const p = pick(rng, [2, 3]);
    const xAns = randInt(rng, 1, 4);
    const q = r - p * xAns;
    const expStr = q === 0 ? `${p}x` : q > 0 ? `${p}x + ${q}` : `${p}x - ${Math.abs(q)}`;

    return {
      archetypeId: 'M10',
      seed,
      maxMarks: 2,
      promptEn: 'Find in ℝ the solution of the exponential equation:',
      promptLatex: `${b}^{${expStr}} = ${rhs}`,
      stepsSpec: [
        {
          id: 'm10-power',
          labelEn: `Rewrite ${rhs} as ${b}^k — enter k`,
          placeholder: 'e.g. 3',
          expectedValue: r,
          maxMarks: 1.0,
        },
        {
          id: 'm10-x',
          labelEn: `Solve ${expStr} = k for x`,
          placeholder: 'x =',
          expectedValue: xAns,
          maxMarks: 1.0,
        },
      ],
      rescueNodeId: 'N5',
      solutionLatex: `${b}^{${expStr}} = ${b}^{${r}} \\implies ${expStr} = ${r} \\implies x = ${xAns}`,
      solutionAr: `نكتب ${rhs} = ${b}^${r} عشان الأساسات تتساوى، وبعدين نحل المعادلة ${expStr} = ${r} تطلع x = ${xAns}.`,
      authority: 'practice-estimate',
    };
  }

  if (archetypeId === 'M11') {
    // Domain of f(x) = (x + c) / (x^2 - a x + r^2) is R \ {r}, find a!
    const r = pick(rng, [3, 4, 5, 6, 7]);
    const aAns = 2 * r;
    const c = randInt(rng, 2, 9);
    const sq = r * r;

    return {
      archetypeId: 'M11',
      seed,
      maxMarks: 2,
      promptEn: `If the domain of f(x) is ℝ \\ {${r}}, find the value of a:`,
      promptLatex: `f(x) = \\frac{x + ${c}}{x^2 - ax + ${sq}}`,
      stepsSpec: [
        {
          id: 'm11-sub',
          labelEn: `Substitute x = ${r} in denominator: (${r})² + ${sq} =`,
          placeholder: 'Sum',
          expectedValue: 2 * sq,
          maxMarks: 1.0,
        },
        {
          id: 'm11-a',
          labelEn: `Solve ${r}a = ${2 * sq} for a`,
          placeholder: 'a =',
          expectedValue: aAns,
          maxMarks: 1.0,
        },
      ],
      rescueNodeId: 'D1',
      solutionLatex: `x = ${r} \\text{ makes denominator } 0 \\implies ${r}^2 - ${r}a + ${sq} = 0 \\implies ${r}a = ${2 * sq} \\implies a = ${aAns}`,
      solutionAr: `طالما الـ domain هو ℝ \\ {${r}} يبقى x = ${r} بيصفّر المقام. نعوض يطلع ${r}a = ${2 * sq} ومنها a = ${aAns}.`,
      authority: 'practice-estimate',
    };
  }

  if (archetypeId === 'M12') {
    // Straight line equation y = m x + c through (x1, y1) and (x2, y2)
    const m = pick(rng, [-3, -2, -1, 1, 2, 3]);
    const c = randInt(rng, -5, 6);
    const x1 = randInt(rng, -2, 3);
    const dx = pick(rng, [1, 2, 3]);
    const x2 = x1 + dx;
    const y1 = m * x1 + c;
    const y2 = m * x2 + c;

    return {
      archetypeId: 'M12',
      seed,
      maxMarks: 2,
      promptEn: `Find the equation of the straight line (y = mx + c) passing through the two points:`,
      promptLatex: `(${x1},\\, ${y1}) \\quad \\text{and} \\quad (${x2},\\, ${y2})`,
      stepsSpec: [
        {
          id: 'm12-m',
          labelEn: 'Step 1: Compute the slope m = (y₂ − y₁) / (x₂ − x₁)',
          placeholder: 'm =',
          expectedValue: m,
          maxMarks: 1.0,
        },
        {
          id: 'm12-c',
          labelEn: 'Step 2: Substitute a point to find y-intercept c',
          placeholder: 'c =',
          expectedValue: c,
          maxMarks: 1.0,
        },
      ],
      rescueNodeId: 'G4',
      solutionLatex: `m = \\frac{${y2} - (${y1})}{${x2} - (${x1})} = ${m},\\quad c = ${c} \\implies y = ${m}x ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}`,
      solutionAr: `أولاً نجيب الميل m = فرق الصادات ÷ فرق السينات = ${m}، وبعدين نعوض بنقطة عشان نجيب الجزء المقطوع c = ${c}.`,
      authority: 'practice-estimate',
    };
  }

  // M14: Right-Triangle Trigonometry & Pythagoras (3m)
  const triples: [number, number, number][] = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [9, 12, 15],
    [7, 24, 25],
    [15, 20, 25],
  ];
  const mode = seed % 2;
  if (mode === 0) {
    // Model 1 Q14 style: Right triangle with 60° or 30°, find hypotenuse x
    const is60 = rng() > 0.5;
    const k = pick(rng, [6, 8, 10, 12, 16, 20]);
    const hyp = 2 * k;
    return {
      archetypeId: 'M14',
      seed,
      maxMarks: 3,
      promptEn: 'In the right-angled triangle shown, use special trigonometric ratios to find the length x:',
      promptLatex: is60
        ? `\\sin 60^{\\circ} = \\frac{${k}\\sqrt{3}}{x}`
        : `\\sin 30^{\\circ} = \\frac{${k}}{x}`,
      rightTriangle: {
        angleDeg: is60 ? 60 : 30,
        knownSideLabel: is60 ? `${k}√3 cm` : `${k} cm`,
        knownSideRole: 'opp',
        unknownSideRole: 'hyp',
        exactLatex: is60 ? `${k}\\sqrt{3}` : `${k}`,
      },
      stepsSpec: [
        {
          id: 'm14-ratio',
          labelEn: is60
            ? 'Recall sin 60° = √3 / 2 — what is the denominator of sin 60°?'
            : 'Recall sin 30° = 1 / 2 — enter 0.5 or 1/2',
          placeholder: is60 ? '2' : '1/2',
          expectedValue: is60 ? 2 : 0.5,
          maxMarks: 1.0,
        },
        {
          id: 'm14-x',
          labelEn: 'Cross-multiply to find hypotenuse x (cm)',
          placeholder: 'x =',
          expectedValue: hyp,
          maxMarks: 2.0,
          unit: 'cm',
        },
      ],
      rescueNodeId: 'G3',
      solutionLatex: is60
        ? `\\sin 60^{\\circ} = \\frac{\\sqrt{3}}{2} = \\frac{${k}\\sqrt{3}}{x} \\implies x = ${hyp}\\text{ cm}`
        : `\\sin 30^{\\circ} = \\frac{1}{2} = \\frac{${k}}{x} \\implies x = ${hyp}\\text{ cm}`,
      solutionAr: is60
        ? `المقابل على الوتر هو sin 60° = √3/2، نعمل مقص يطلع x = ${hyp} cm.`
        : `المقابل على الوتر هو sin 30° = 1/2، نعمل مقص يطلع x = ${hyp} cm.`,
      authority: 'practice-estimate',
    };
  } else {
    // Model 2 / 6 / 9 style: Right triangle given 2 sides, Pythagoras + sin²A + cos²A = 1
    const [leg1, leg2, hyp] = pick(rng, triples);
    return {
      archetypeId: 'M14',
      seed,
      maxMarks: 3,
      promptEn: `In right-angled △DEF at E, DE = ${leg1} cm and hypotenuse DF = ${hyp} cm. Find EF, then evaluate sin²F + cos²F:`,
      promptLatex: `DE = ${leg1}\\text{ cm},\\quad DF = ${hyp}\\text{ cm},\\quad m(\\angle E) = 90^{\\circ}`,
      rightTriangle: {
        angleDeg: 30,
        knownSideLabel: `${leg1} cm`,
        knownSideRole: 'opp',
        unknownSideRole: 'adj',
        exactLatex: `${hyp}\\text{ cm}`,
      },
      stepsSpec: [
        {
          id: 'm14-pyth',
          labelEn: 'Step 1 (Pythagoras): Find EF = √(DF² − DE²)',
          placeholder: 'EF =',
          expectedValue: leg2,
          maxMarks: 1.5,
          unit: 'cm',
        },
        {
          id: 'm14-sin',
          labelEn: 'Step 2: Enter sin F as a fraction (e.g. 7/25)',
          placeholder: `${leg1}/${hyp}`,
          expectedValue: leg1 / hyp,
          maxMarks: 0.5,
        },
        {
          id: 'm14-id',
          labelEn: 'Step 3: Evaluate sin²F + cos²F',
          placeholder: 'Value',
          expectedValue: 1,
          maxMarks: 1.0,
        },
      ],
      rescueNodeId: 'G3',
      solutionLatex: `EF = \\sqrt{${hyp}^2 - ${leg1}^2} = ${leg2}\\text{ cm},\\quad \\sin^2 F + \\cos^2 F = \\left(\\frac{${leg1}}{${hyp}}\\right)^2 + \\left(\\frac{${leg2}}{${hyp}}\\right)^2 = 1`,
      solutionAr: `من فيثاغورس EF = ${leg2} cm، ومجموع مربعي الـ sin والـ cos لنفس الزاوية يساوي 1 دايماً.`,
      authority: 'practice-estimate',
    };
  }
}

export function gradeShortSolve(
  spec: ShortSolveSpec,
  inputs: Record<string, string>
): ShortSolveGradeResult {
  const steps: StepMarkItem[] = [];
  let earnedMarks = 0;

  // Special ECF for M12: if student got m slightly wrong, check if c matches y1 - studentM * x1!
  let m12StudentM: number | null = null;
  if (spec.archetypeId === 'M12') {
    m12StudentM = parseNumericInput(inputs['m12-m'] ?? '');
  }

  spec.stepsSpec.forEach((st) => {
    const val = parseNumericInput(inputs[st.id] ?? '');
    const exact = val !== null && approxEq(val, st.expectedValue, 0.02);
    let ecf = false;

    if (!exact && spec.archetypeId === 'M12' && st.id === 'm12-c' && m12StudentM !== null && val !== null) {
      // Check if student substituted point consistently with their own slope
      const expectedSlope = spec.stepsSpec[0].expectedValue;
      const expectedC = spec.stepsSpec[1].expectedValue;
      // Extract x1, y1 from promptLatex "(x1, y1)"
      const match = spec.promptLatex.match(/\((-?\d+),\\,\s*(-?\d+)\)/);
      if (match) {
        const x1 = Number(match[1]);
        const y1 = Number(match[2]);
        const ecfC = y1 - m12StudentM * x1;
        if (approxEq(val, ecfC, 0.02) && !approxEq(m12StudentM, expectedSlope)) {
          ecf = true;
        }
        void expectedC;
      }
    }

    const got = exact || ecf ? st.maxMarks : 0;
    earnedMarks += got;
    steps.push({
      id: st.id,
      label: st.labelEn,
      maxMarks: st.maxMarks,
      earnedMarks: got,
      status: exact ? 'earned' : ecf ? 'ecf' : 'missed',
      authority: spec.authority,
      noteAr: ecf ? 'خدت الدرجة بـ ECF عشان عوضت صح بنفس الميل اللي طلعته.' : undefined,
    });
  });

  earnedMarks = Math.round(earnedMarks * 2) / 2;
  const passed = earnedMarks >= spec.maxMarks - 0.5;

  const feedback: WiseFeedback =
    earnedMarks === spec.maxMarks
      ? {
          creditAr: `تمام يا آسر — ${earnedMarks} من ${spec.maxMarks} كاملة.`,
          trapAr: 'خطواتك مرتبة ومن غير ولا وقعة.',
          fixAr: 'كمّل على النسخة اللي بعدها عشان نثبّت السؤال ده.',
          speechAr: `ممتاز يا آسر، جبت ${earnedMarks} من ${spec.maxMarks} كاملة. خطواتك نضيفة، يلا نأكدها بسؤال جديد.`,
        }
      : {
          creditAr: `خدت ${earnedMarks} من ${spec.maxMarks} — جزء من الخطوات في جيبك.`,
          trapAr: `راجع الخطوة اللي وقعت فيها: ${steps.find((s) => s.status === 'missed')?.label ?? 'التعويض'}.`,
          fixAr: spec.solutionAr,
          speechAr: `بص يا آسر، انت خدت ${earnedMarks} من ${spec.maxMarks}. راجع بس الخطوة الناقصة، أو افتح الأداة في تسعين ثانية وهنقفلها سوا.`,
          rescueNodeId: spec.rescueNodeId,
          trapCode: `${spec.archetypeId}_step_missed`,
        };

  return {
    earnedMarks,
    maxMarks: spec.maxMarks,
    steps,
    feedback,
    passed,
  };
}
