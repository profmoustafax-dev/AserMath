import {
  mulberry32,
  pick,
  shuffle,
  formatLinearFactor,
  formatBareLinear,
  formatQuadraticFromRoots,
} from './prng';
import type { StepMarkItem, WiseFeedback } from './types';

export interface Q13Spec {
  seed: number;
  variantKind: 'diff_of_squares' | 'dual_trinomial';
  // Original expression: (N1 / D1) ÷ (N2 / D2)
  // N1 = (x - r1)(x - r2), D1 = (x - r1)(x - r3)
  // N2 = (x - r2)(x - r4), D2 = (x - r4)(x - r5)
  roots: { r1: number; r2: number; r3: number; r4: number; r5: number };
  n1Latex: string;
  d1Latex: string;
  n2Latex: string;
  d2Latex: string;
  expressionLatex: string;
  n1Factors: [number, number];
  d1Factors: [number, number];
  n2Factors: [number, number];
  d2Factors: [number, number];
  /** True pre-cancel excluded values: Z(D1) U Z(D2) U Z(N2) */
  excludedDomain: number[];
  /** Candidate chip pool for tap-selection on domain card */
  domainChipPool: number[];
  /** Factor chip pool for tap-factoring */
  factorChipRoots: number[];
  /** Simplified numerator root r5, denominator root r3 => (x - r5)/(x - r3) */
  simplifiedNumRoot: number;
  simplifiedDenRoot: number;
  simplifiedLatex: string;
  traps: {
    simplifiedDomainOnly: number[];
    missedDivisorNumerator: number[];
    signFlippedRoots: number[];
  };
  authority: 'practice-estimate';
}

export interface Q13Submission {
  n1Roots: [number | null, number | null];
  d1Roots: [number | null, number | null];
  n2Roots: [number | null, number | null];
  d2Roots: [number | null, number | null];
  selectedDomainExcluded: number[];
  flippedSecond: boolean;
  cancelledCommonRoots: number[];
  simplestNumRaw: string;
  simplestDenRaw: string;
}

export interface Q13GradeResult {
  earnedMarks: number;
  maxMarks: 3;
  steps: StepMarkItem[];
  feedback: WiseFeedback;
  passed: boolean;
}

function sameSortedSet(a: number[], b: number[]): boolean {
  const sa = [...new Set(a)].sort((x, y) => x - y);
  const sb = [...new Set(b)].sort((x, y) => x - y);
  if (sa.length !== sb.length) return false;
  return sa.every((v, i) => v === sb[i]);
}

function samePair(actual: [number | null, number | null], expected: [number, number]): boolean {
  if (actual[0] === null || actual[1] === null) return false;
  const a = [actual[0], actual[1]].sort((x, y) => x - y);
  const e = [expected[0], expected[1]].sort((x, y) => x - y);
  return a[0] === e[0] && a[1] === e[1];
}

export function genQ13(seed: number): Q13Spec {
  const rng = mulberry32(seed ^ 0x13a5f7);
  const variantKind: 'diff_of_squares' | 'dual_trinomial' =
    seed % 2 === 0 ? 'diff_of_squares' : 'dual_trinomial';

  const pool = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];

  for (let attempt = 0; attempt < 200; attempt++) {
    let r1: number;
    let r2: number;
    if (variantKind === 'diff_of_squares') {
      r1 = pick(rng, [1, 2, 3, 4, 5]);
      r2 = -r1; // N1 = (x - r1)(x + r1) = x^2 - r1^2
    } else {
      const p = shuffle(rng, pool);
      r1 = p[0];
      r2 = p[1];
      if (r1 === -r2) continue;
    }

    const remaining = shuffle(
      rng,
      pool.filter((v) => v !== r1 && v !== r2)
    );
    const r3 = remaining[0];
    const r4 = remaining[1];
    const r5 = remaining[2];

    const excludedDomain = [...new Set([r1, r2, r3, r4, r5])].sort((a, b) => a - b);
    const simplifiedDomainOnly = [r3];
    const missedDivisorNumerator = [...new Set([r1, r3, r4, r5])].sort((a, b) => a - b);
    const signFlippedRoots = [...new Set(excludedDomain.map((v) => -v))].sort((a, b) => a - b);

    // Enforce strict distinctness from ALL 3 Egyptian traps
    if (sameSortedSet(excludedDomain, simplifiedDomainOnly)) continue;
    if (sameSortedSet(excludedDomain, missedDivisorNumerator)) continue;
    if (sameSortedSet(excludedDomain, signFlippedRoots)) continue;

    // Also keep domain chip pool tidy (8 sorted candidate integers)
    const distractorChips = remaining.slice(3, 6);
    const domainChipPool = [...new Set([...excludedDomain, ...distractorChips])].sort(
      (a, b) => a - b
    );
    const factorChipRoots = [...new Set([...excludedDomain, -r3, -r5])].sort((a, b) => a - b);

    const n1Latex = formatQuadraticFromRoots(r1, r2);
    const d1Latex = formatQuadraticFromRoots(r1, r3);
    const n2Latex = formatQuadraticFromRoots(r2, r4);
    const d2Latex = formatQuadraticFromRoots(r4, r5);
    const expressionLatex = `f(x) = \\frac{${n1Latex}}{${d1Latex}} \\div \\frac{${n2Latex}}{${d2Latex}}`;
    const simplifiedLatex = `\\frac{${formatBareLinear(r5)}}{${formatBareLinear(r3)}}`;

    return {
      seed,
      variantKind,
      roots: { r1, r2, r3, r4, r5 },
      n1Latex,
      d1Latex,
      n2Latex,
      d2Latex,
      expressionLatex,
      n1Factors: [r1, r2],
      d1Factors: [r1, r3],
      n2Factors: [r2, r4],
      d2Factors: [r4, r5],
      excludedDomain,
      domainChipPool,
      factorChipRoots,
      simplifiedNumRoot: r5,
      simplifiedDenRoot: r3,
      simplifiedLatex,
      traps: {
        simplifiedDomainOnly,
        missedDivisorNumerator,
        signFlippedRoots,
      },
      authority: 'practice-estimate',
    };
  }

  // Deterministic fallback (Model 1 canonical structure)
  return {
    seed,
    variantKind: 'diff_of_squares',
    roots: { r1: 2, r2: -2, r3: -1, r4: -3, r5: 1 },
    n1Latex: 'x^2 - 4',
    d1Latex: 'x^2 - x - 2',
    n2Latex: 'x^2 + 5x + 6',
    d2Latex: 'x^2 + 2x - 3',
    expressionLatex:
      'f(x) = \\frac{x^2 - 4}{x^2 - x - 2} \\div \\frac{x^2 + 5x + 6}{x^2 + 2x - 3}',
    n1Factors: [2, -2],
    d1Factors: [2, -1],
    n2Factors: [-2, -3],
    d2Factors: [-3, 1],
    excludedDomain: [-3, -2, -1, 1, 2],
    domainChipPool: [-3, -2, -1, 0, 1, 2, 3, 4],
    factorChipRoots: [-3, -2, -1, 1, 2, 3],
    simplifiedNumRoot: 1,
    simplifiedDenRoot: -1,
    simplifiedLatex: '\\frac{x - 1}{x + 1}',
    traps: {
      simplifiedDomainOnly: [-1],
      missedDivisorNumerator: [-3, -1, 1, 2],
      signFlippedRoots: [-2, -1, 1, 2, 3],
    },
    authority: 'practice-estimate',
  };
}

/**
 * Safe deterministic parser & evaluator for linear/polynomial numerator/denominator strings.
 * Checks BOTH algebraic equivalence across 11 safe points AND raw AST degree (<= 1, no un-canceled factors).
 */
export function parseAndCheckLinearPoly(
  raw: string
): { valid: boolean; degree: number; evalAt: (x: number) => number; hasMultipleFactors: boolean; coeffX: number; constant: number } {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/−/g, '-');
  if (!cleaned) {
    return { valid: false, degree: 0, evalAt: () => NaN, hasMultipleFactors: false, coeffX: 0, constant: 0 };
  }
  // Reject disallowed characters
  if (!/^[0-9xX+\-()*^]+$/.test(cleaned)) {
    return { valid: false, degree: 0, evalAt: () => NaN, hasMultipleFactors: false, coeffX: 0, constant: 0 };
  }
  const s = cleaned.toLowerCase();
  const hasPower2 = s.includes('^2') || s.includes('^3') || s.includes('xx');
  // Detect un-canceled product like (x-1)(x+2)
  const openParens = (s.match(/\(/g) ?? []).length;
  const hasMultipleFactors = openParens >= 2 || s.includes(')(') || s.includes(')*(') || s.includes('x(');

  // Strip a single wrapping pair of parentheses if present: (x-1) -> x-1
  let core = s;
  if (core.startsWith('(') && core.endsWith(')') && openParens === 1) {
    core = core.slice(1, -1);
  }

  // Parse ax + b or b + ax or -x + b or constant c
  // Tokenize by + / - at top level
  if (hasPower2 || hasMultipleFactors) {
    // Still mark degree >= 2 so we can give specific "un-canceled factor" feedback!
    return { valid: true, degree: 2, evalAt: () => NaN, hasMultipleFactors: true, coeffX: 0, constant: 0 };
  }

  let coeffX = 0;
  let constant = 0;
  let idx = 0;
  while (idx < core.length) {
    let sign = 1;
    if (core[idx] === '+') {
      idx++;
    } else if (core[idx] === '-') {
      sign = -1;
      idx++;
    }
    const start = idx;
    while (idx < core.length && core[idx] !== '+' && core[idx] !== '-') {
      idx++;
    }
    const term = core.slice(start, idx);
    if (!term) return { valid: false, degree: 0, evalAt: () => NaN, hasMultipleFactors: false, coeffX: 0, constant: 0 };
    if (term.includes('x')) {
      const numPart = term.replace('*', '').replace('x', '');
      const val = numPart === '' ? 1 : Number(numPart);
      if (!Number.isFinite(val)) {
        return { valid: false, degree: 0, evalAt: () => NaN, hasMultipleFactors: false, coeffX: 0, constant: 0 };
      }
      coeffX += sign * val;
    } else {
      const val = Number(term);
      if (!Number.isFinite(val)) {
        return { valid: false, degree: 0, evalAt: () => NaN, hasMultipleFactors: false, coeffX: 0, constant: 0 };
      }
      constant += sign * val;
    }
  }

  return {
    valid: true,
    degree: coeffX !== 0 ? 1 : 0,
    evalAt: (x: number) => coeffX * x + constant,
    hasMultipleFactors: false,
    coeffX,
    constant,
  };
}

export function gradeQ13(spec: Q13Spec, sub: Q13Submission): Q13GradeResult {
  // 1. Factoring (1.0m)
  const fChecks = [
    samePair(sub.n1Roots, spec.n1Factors),
    samePair(sub.d1Roots, spec.d1Factors),
    samePair(sub.n2Roots, spec.n2Factors),
    samePair(sub.d2Roots, spec.d2Factors),
  ];
  const fCount = fChecks.filter(Boolean).length;
  const factorMarks = fCount === 4 ? 1.0 : fCount >= 2 ? 0.5 : 0;

  // 2. Domain before canceling (1.0m, 0.5m partial if missedDivisorNumerator)
  let domainMarks = 0;
  let domainTrap: string | undefined;
  let rescueNodeId: WiseFeedback['rescueNodeId'];
  if (sameSortedSet(sub.selectedDomainExcluded, spec.excludedDomain)) {
    domainMarks = 1.0;
  } else if (sameSortedSet(sub.selectedDomainExcluded, spec.traps.missedDivisorNumerator)) {
    domainMarks = 0.5;
    domainTrap = 'missedDivisorNumerator';
    rescueNodeId = 'D2';
  } else if (sameSortedSet(sub.selectedDomainExcluded, spec.traps.simplifiedDomainOnly)) {
    domainMarks = 0;
    domainTrap = 'simplifiedDomainOnly';
    rescueNodeId = 'D1';
  } else if (sameSortedSet(sub.selectedDomainExcluded, spec.traps.signFlippedRoots)) {
    domainMarks = 0;
    domainTrap = 'signFlippedRoots';
    rescueNodeId = 'F3';
  } else {
    domainMarks = 0;
    domainTrap = 'incompleteDomain';
    rescueNodeId = 'D2';
  }

  // 3. Flip & Tap-Cancel (0.5m)
  const expectedCancelled = [spec.roots.r1, spec.roots.r2, spec.roots.r4];
  const flipCancelCorrect =
    sub.flippedSecond && sameSortedSet(sub.cancelledCommonRoots, expectedCancelled);
  const flipMarks = flipCancelCorrect ? 0.5 : 0;

  // 4. Simplest Form (0.5m) — Exact rational eval across 11 safe points + raw-AST degree check
  const numParsed = parseAndCheckLinearPoly(sub.simplestNumRaw);
  const denParsed = parseAndCheckLinearPoly(sub.simplestDenRaw);
  let simplestMarks = 0;
  let unreducedTrap = false;

  if (numParsed.hasMultipleFactors || denParsed.hasMultipleFactors || numParsed.degree > 1 || denParsed.degree > 1) {
    unreducedTrap = true;
    simplestMarks = 0;
  } else if (numParsed.valid && denParsed.valid) {
    const testPoints = [-11, -7, 7, 8, 9, 10, 11, 13, 17, 19, 23];
    const allMatch = testPoints.every((x) => {
      const expectedNum = x - spec.simplifiedNumRoot;
      const expectedDen = x - spec.simplifiedDenRoot;
      const gotNum = numParsed.evalAt(x);
      const gotDen = denParsed.evalAt(x);
      if (!Number.isFinite(gotNum) || !Number.isFinite(gotDen) || gotDen === 0) return false;
      // Exact cross-multiplication: gotNum * expectedDen === expectedNum * gotDen
      return Math.abs(gotNum * expectedDen - expectedNum * gotDen) < 1e-6;
    });
    if (allMatch) {
      const isIntCoeffs =
        Number.isInteger(numParsed.coeffX) &&
        Number.isInteger(numParsed.constant) &&
        Number.isInteger(denParsed.coeffX) &&
        Number.isInteger(denParsed.constant);
      const scaleFactor = Math.abs(numParsed.coeffX) > 1 || Math.abs(denParsed.coeffX) > 1;
      if (isIntCoeffs && scaleFactor) {
        // Reject unreduced scalar multiples like (2x-2)/(2x+2)
        const g = (a: number, b: number): number => (b === 0 ? Math.abs(a) : g(b, a % b));
        const commonG = g(
          g(Math.abs(numParsed.coeffX), Math.abs(numParsed.constant)),
          g(Math.abs(denParsed.coeffX), Math.abs(denParsed.constant))
        );
        if (commonG > 1) {
          unreducedTrap = true;
          simplestMarks = 0;
        } else {
          simplestMarks = 0.5;
        }
      } else {
        simplestMarks = 0.5;
      }
    }
  }

  const earnedMarks = Math.round((factorMarks + domainMarks + flipMarks + simplestMarks) * 2) / 2;

  const steps: StepMarkItem[] = [
    {
      id: 'q13-factor',
      label: 'Factor all 4 polynomials',
      maxMarks: 1.0,
      earnedMarks: factorMarks,
      status: factorMarks === 1 ? 'earned' : factorMarks > 0 ? 'ecf' : 'missed',
      authority: spec.authority,
      noteAr:
        factorMarks === 1
          ? 'الـ Factoring بتاع الأربعة مقادير مظبوط تماماً.'
          : `عملت Factoring لـ ${fCount} من 4 صح — راجع الإشارات في الـ Quadratic Factoring.`,
    },
    {
      id: 'q13-domain',
      label: 'Pre-cancel domain ℝ \\ {…}',
      maxMarks: 1.0,
      earnedMarks: domainMarks,
      status: domainMarks === 1 ? 'earned' : domainTrap ? 'trap' : 'missed',
      authority: spec.authority,
      noteAr:
        domainMarks === 1
          ? 'جبت الـ Zeroes بتاعة الـ Denominators وكمان الـ Divisor Numerator قبل الـ Cancelling — الدرجة كاملة.'
          : domainTrap === 'missedDivisorNumerator'
            ? 'خدت نص درجة عشان جبت الـ Denominators، بس نسيت الـ Zeroes بتاعة الـ Divisor Numerator بعد ÷.'
            : domainTrap === 'simplifiedDomainOnly'
              ? 'فخ شهير: جبت الـ Domain بعد الـ Cancelling. لازم نطلعه قبل ما نشطب أي Factor.'
              : 'راجع الـ Zeroes بتاعة أول Denominator وتاني Denominator وكمان الـ Divisor Numerator.',
    },
    {
      id: 'q13-flip',
      label: 'Flip divisor & cancel common factors',
      maxMarks: 0.5,
      earnedMarks: flipMarks,
      status: flipMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
    {
      id: 'q13-simplest',
      label: 'Simplest reduced form',
      maxMarks: 0.5,
      earnedMarks: simplestMarks,
      status: simplestMarks === 0.5 ? 'earned' : unreducedTrap ? 'trap' : 'missed',
      authority: spec.authority,
      noteAr: unreducedTrap
        ? 'الكسر لسه مش في الـ Simplest Form — فيه Common Factors محتاجة تتشطب.'
        : undefined,
    },
  ];

  let feedback: WiseFeedback;
  if (earnedMarks === 3) {
    feedback = {
      creditAr: 'كفو يا آسر، 3 من 3 كاملة في سؤال الـ Rational Division.',
      trapAr: 'عدّيت فخ الـ Divisor Numerator والـ Cancelling من غير ولا غلطة.',
      fixAr: 'ثبّت الرتم ده وخلّينا نقفل النسخة اللي بعدها لوحدك.',
      speechAr:
        'ممتاز يا آسر، تلاتة من تلاتة كاملة في سؤال الـ Rational Division. عديت فخ الـ Divisor Numerator من غير ولا غلطة. يلا نأكدها بسؤال جديد.',
    };
  } else if (domainTrap === 'missedDivisorNumerator') {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — الـ Factoring والـ Denominators في جيبك.`,
      trapAr: 'الفخ هنا في الـ Zeroes بتاعة الـ Divisor Numerator اللي بعد علامة ÷.',
      fixAr: `في الـ Division بنستبعد كمان $${spec.roots.r2}$ قبل ما نعمل Flip & Cancel. افتح أداة الـ 90 ثانية ونرجع لنفس الخطوة.`,
      speechAr: `بص يا آسر، انت خدت ${earnedMarks} من تلاتة، وده شغل كويس. الفخ بس انك نسيت تستبعد الـ Zeroes بتاعة الـ Divisor Numerator اللي بعد علامة القسمة. تعال نقفل الأداة دي في تسعين ثانية ونرجع لنفس السؤال.`,
      rescueNodeId: 'D2',
      trapCode: 'missedDivisorNumerator',
    };
  } else if (domainTrap === 'simplifiedDomainOnly') {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — خطوة الـ Simplifying شغالة معاك.`,
      trapAr: 'الفخ انك حسبت الـ Domain بعد الـ Cancelling مش قبله.',
      fixAr: 'قاعدة الامتحان: نكتب الـ Domain أول ما نخلص الـ Factoring وقبل ما نشطب أي Factor.',
      speechAr: `بص يا آسر، انت خدت ${earnedMarks} من تلاتة، بس الفخ انك جبت الـ Domain بعد الـ Cancelling. في الامتحان لازم تكتب الـ Domain بعد الـ Factoring مباشرة وقبل ما تشطب أي قوس.`,
      rescueNodeId: 'D1',
      trapCode: 'simplifiedDomainOnly',
    };
  } else if (fCount < 4) {
    feedback = {
      creditAr: `جمعت ${earnedMarks} من 3 لحد دلوقتي.`,
      trapAr: 'الوقعة كانت في إشارات الـ Factoring قبل خطوة الـ Domain.',
      fixAr: 'افتح أداة الـ Factoring في 90 ثانية عشان تضمن إشارات الأقواس ونرجع نكمل من نفس النقطة.',
      speechAr: `بص يا آسر، جمعت ${earnedMarks} من تلاتة، بس محتاجين نظبط إشارات الـ Factoring الأول. افتح أداة الـ Factoring في تسعين ثانية وهنرجع لنفس السطر على طول.`,
      rescueNodeId: spec.variantKind === 'diff_of_squares' && !fChecks[0] ? 'F2' : 'F3',
      trapCode: 'factoringSignError',
    };
  } else {
    feedback = {
      creditAr: `قربت جداً — خدت ${earnedMarks} من 3.`,
      trapAr: unreducedTrap
        ? 'لسه فيه Common Factor ما اتشطبش في الناتج النهائي.'
        : 'راجع خطوة الـ Flip & Cancel وشطب كل الـ Common Factors.',
      fixAr: `بعد الـ Flip بنشطب $${formatLinearFactor(spec.roots.r1)}$ و $${formatLinearFactor(spec.roots.r2)}$ و $${formatLinearFactor(spec.roots.r4)}$ عشان يتبقى الـ Simplest Form.`,
      speechAr: `قربت جداً يا آسر، خدت ${earnedMarks} من تلاتة. راجع خطوة الـ Flip & Cancel وشطب كل الـ Common Factors عشان يطلعلك الـ Simplest Form.`,
      rescueNodeId: unreducedTrap ? 'R1' : rescueNodeId ?? 'N3',
      trapCode: unreducedTrap ? 'unreducedFraction' : domainTrap ?? 'flipCancelError',
    };
  }

  return {
    earnedMarks,
    maxMarks: 3,
    steps,
    feedback,
    passed: earnedMarks >= 2.5,
  };
}
