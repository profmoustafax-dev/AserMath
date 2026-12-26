import { mulberry32, pick, parseNumericInput, approxEq } from './prng';
import type { StepMarkItem, WiseFeedback } from './types';

export interface Point2D {
  x: number;
  y: number;
}

export interface Q16Spec {
  seed: number;
  // Geometric sides: △ABE ~ △CDE with AB || DC, AC ∩ BD = {E}
  // E is center of negative homothety with scale factor -q/p
  ab: number;
  be: number;
  ae: number;
  cd: number;
  de: number;
  ec: number; // target length to find!
  scaleP: number;
  scaleQ: number;
  // Exact angles in degrees (all strictly 35..115 and strictly scalene)
  anglesDeg: [number, number, number];
  // Auto-fitted SVG coordinates on 358 x 220 viewport
  svg: {
    width: 358;
    height: 220;
    A: Point2D;
    B: Point2D;
    C: Point2D;
    D: Point2D;
    E: Point2D;
    minSegmentPx: number;
    minVertexDistPx: number;
  };
  traps: {
    invertedRatio: number;
    wrongCorrespondence: number;
    additiveShift: number;
    answeredAC: number;
  };
  authority: 'practice-estimate';
}

export interface ProofLine {
  id: string;
  statementId: string;
  reasonId: string;
}

export interface ProofSubmission {
  lines: ProofLine[];
  proportionChoiceId: string; // e.g. 'AB_CD_AE_CE'
  subNumLeft: string; // AB
  subDenLeft: string; // CD
  subNumRight: string; // AE
  ecRaw: string;
}

export interface ProofGradeResult {
  earnedMarks: number;
  maxMarks: 3;
  steps: StepMarkItem[];
  feedback: WiseFeedback;
  passed: boolean;
  vertexOrderRejected?: boolean;
  trapCode?: string;
}

export interface ProofStatementOption {
  id: string;
  latex: string;
  labelEn: string;
  highlightKey: 'ALT_A' | 'ALT_B' | 'VOP_E' | 'SIM_OK' | 'SIM_BAD';
}

export interface ProofReasonOption {
  id: string;
  labelEn: string;
}

export const Q16_STATEMENT_OPTIONS: readonly ProofStatementOption[] = [
  { id: 'ANG_BAE_DCE', latex: 'm(\\angle BAE) = m(\\angle DCE)', labelEn: '∠BAE = ∠DCE', highlightKey: 'ALT_A' },
  { id: 'ANG_BAC_DCA', latex: 'm(\\angle BAC) = m(\\angle DCA)', labelEn: '∠BAC = ∠DCA (same ray)', highlightKey: 'ALT_A' },
  { id: 'ANG_ABE_CDE', latex: 'm(\\angle ABE) = m(\\angle CDE)', labelEn: '∠ABE = ∠CDE', highlightKey: 'ALT_B' },
  { id: 'ANG_ABD_CDB', latex: 'm(\\angle ABD) = m(\\angle CDB)', labelEn: '∠ABD = ∠CDB (same ray)', highlightKey: 'ALT_B' },
  { id: 'ANG_AEB_CED', latex: 'm(\\angle AEB) = m(\\angle CED)', labelEn: '∠AEB = ∠CED', highlightKey: 'VOP_E' },
  { id: 'SIM_ABE_CDE', latex: '\\triangle ABE \\sim \\triangle CDE', labelEn: '△ABE ∼ △CDE', highlightKey: 'SIM_OK' },
  { id: 'SIM_ABE_DCE', latex: '\\triangle ABE \\sim \\triangle DCE', labelEn: '△ABE ∼ △DCE', highlightKey: 'SIM_BAD' },
];

export const Q16_REASON_OPTIONS: readonly ProofReasonOption[] = [
  { id: 'ALT_INT', labelEn: 'Alternate interior angles (AB ∥ DC)' },
  { id: 'VERT_OPP', labelEn: 'Vertically opposite angles' },
  { id: 'AA_SIM', labelEn: 'AA Similarity Criterion' },
  { id: 'CORR_ANG', labelEn: 'Corresponding angles' },
];

export const Q16_PROPORTION_OPTIONS = [
  { id: 'AB_CD_AE_CE', latex: '\\frac{AB}{CD} = \\frac{AE}{CE}', isValid: true },
  { id: 'AB_CD_CE_AE', latex: '\\frac{AB}{CD} = \\frac{CE}{AE}', isValid: false, trap: 'invertedRatio' },
  { id: 'AB_DE_AE_CD', latex: '\\frac{AB}{DE} = \\frac{AE}{CD}', isValid: false, trap: 'wrongCorrespondence' },
  { id: 'AE_CD_AB_CE', latex: '\\frac{AE}{CD} = \\frac{AB}{CE}', isValid: false, trap: 'wrongCorrespondence' },
] as const;

/**
 * Curated strictly scalene triangle base triples (u, v, w) = (AB_base, BE_base, AE_base)
 * Verified by Law of Cosines: all 3 angles strictly inside [35°, 115°], u != v != w.
 */
interface ScaleneConfig {
  // Base ratios (a = AB, b = BE, c = AE) scaled by p for △ABE and q for △CDE
  a: number;
  b: number;
  c: number;
  p: number;
  q: number;
  step: number; // multiplier (0.5 or 1) so all sides are exact integer/half-integer <= 24
}

const SCALENE_CONFIGS: readonly ScaleneConfig[] = [
  { a: 4, b: 5, c: 6, p: 3, q: 2, step: 0.5 }, // AB=6, BE=7.5, AE=9, CD=4, DE=5, EC=6
  { a: 5, b: 6, c: 7, p: 3, q: 2, step: 0.5 }, // AB=7.5, BE=9, AE=10.5, CD=5, DE=6, EC=7
  { a: 4, b: 5, c: 6, p: 4, q: 3, step: 0.5 }, // AB=8, BE=10, AE=12, CD=6, DE=7.5, EC=9
  { a: 5, b: 6, c: 7, p: 4, q: 3, step: 0.5 }, // AB=10, BE=12, AE=14, CD=7.5, DE=9, EC=10.5
  { a: 4, b: 5, c: 6, p: 2, q: 3, step: 0.5 }, // AB=4, BE=5, AE=6, CD=6, DE=7.5, EC=9
  { a: 5, b: 7, c: 6, p: 3, q: 2, step: 0.5 }, // AB=7.5, BE=10.5, AE=9, CD=5, DE=7, EC=6
  { a: 6, b: 5, c: 7, p: 3, q: 2, step: 0.5 }, // AB=9, BE=7.5, AE=10.5, CD=6, DE=5, EC=7
  { a: 4, b: 6, c: 5, p: 3, q: 2, step: 1 },   // AB=12, BE=18, AE=15, CD=8, DE=12, EC=10
  { a: 5, b: 6, c: 4, p: 3, q: 2, step: 1 },   // AB=15, BE=18, AE=12, CD=10, DE=12, EC=8
  { a: 6, b: 7, c: 5, p: 3, q: 2, step: 0.5 }, // AB=9, BE=10.5, AE=7.5, CD=6, DE=7, EC=5
  { a: 5, b: 7, c: 8, p: 3, q: 2, step: 0.5 }, // AB=7.5, BE=10.5, AE=12, CD=5, DE=7, EC=8
  { a: 6, b: 8, c: 7, p: 3, q: 2, step: 0.5 }, // AB=9, BE=12, AE=10.5, CD=6, DE=8, EC=7
];

function computeTriangleAnglesDeg(a: number, b: number, c: number): [number, number, number] {
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const angA = toDeg(Math.acos((b * b + c * c - a * a) / (2 * b * c)));
  const angB = toDeg(Math.acos((a * a + c * c - b * b) / (2 * a * c)));
  const angC = 180 - angA - angB;
  return [angA, angB, angC];
}

function dist(p1: Point2D, p2: Point2D): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

function layoutBowtieSvg(
  ab: number,
  be: number,
  ae: number,
  ratioQOverP: number,
  flipY: boolean
): Q16Spec['svg'] {
  // Place E = (0, 0)
  // Place A along negative x-ish direction and B in lower-left quadrant
  // Law of cosines for angle at E (between EA and EB, opposite side AB):
  const cosE = (ae * ae + be * be - ab * ab) / (2 * ae * be);
  const angleE = Math.acos(Math.max(-0.99, Math.min(0.99, cosE)));

  // Orient EA slightly above horizontal left, EB below horizontal left so AB is nearly vertical on left
  // and CD is parallel on right — maximizes horizontal spread in 358 x 220!
  const baseTheta = Math.PI - angleE * 0.42;
  const thetaA = baseTheta;
  const thetaB = baseTheta + angleE;

  const rawA: Point2D = { x: ae * Math.cos(thetaA), y: ae * Math.sin(thetaA) };
  const rawB: Point2D = { x: be * Math.cos(thetaB), y: be * Math.sin(thetaB) };
  if (flipY) {
    rawA.y = -rawA.y;
    rawB.y = -rawB.y;
  }
  const rawE: Point2D = { x: 0, y: 0 };
  // Negative homothety -q/p about E = (0,0) => C = -(q/p)*A, D = -(q/p)*B
  const rawC: Point2D = { x: -ratioQOverP * rawA.x, y: -ratioQOverP * rawA.y };
  const rawD: Point2D = { x: -ratioQOverP * rawB.x, y: -ratioQOverP * rawB.y };

  const pts = [rawA, rawB, rawC, rawD, rawE];
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));

  const W = 358 as const;
  const H = 220 as const;
  const padX = 32;
  const padY = 26;
  const scale = Math.min((W - 2 * padX) / (maxX - minX), (H - 2 * padY) / (maxY - minY));

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const mapPt = (p: Point2D): Point2D => ({
    x: Number((W / 2 + (p.x - cx) * scale).toFixed(1)),
    y: Number((H / 2 + (p.y - cy) * scale).toFixed(1)),
  });

  const A = mapPt(rawA);
  const B = mapPt(rawB);
  const C = mapPt(rawC);
  const D = mapPt(rawD);
  const E = mapPt(rawE);

  const labelledSegs = [dist(A, B), dist(C, D), dist(A, E), dist(C, E)];
  const minSegmentPx = Math.min(...labelledSegs);

  const allMapped = [A, B, C, D, E];
  let minVertexDistPx = Infinity;
  for (let i = 0; i < allMapped.length; i++) {
    for (let j = i + 1; j < allMapped.length; j++) {
      minVertexDistPx = Math.min(minVertexDistPx, dist(allMapped[i], allMapped[j]));
    }
  }

  return {
    width: W,
    height: H,
    A,
    B,
    C,
    D,
    E,
    minSegmentPx,
    minVertexDistPx,
  };
}

export function genQ16(seed: number): Q16Spec {
  const rng = mulberry32(seed ^ 0x16c9d1);
  const cfg = pick(rng, SCALENE_CONFIGS);
  const flipY = rng() > 0.5;

  const ab = Number((cfg.a * cfg.p * cfg.step).toFixed(2));
  const be = Number((cfg.b * cfg.p * cfg.step).toFixed(2));
  const ae = Number((cfg.c * cfg.p * cfg.step).toFixed(2));
  const cd = Number((cfg.a * cfg.q * cfg.step).toFixed(2));
  const de = Number((cfg.b * cfg.q * cfg.step).toFixed(2));
  const ec = Number((cfg.c * cfg.q * cfg.step).toFixed(2));

  const anglesDeg = computeTriangleAnglesDeg(ab, be, ae);
  const svg = layoutBowtieSvg(ab, be, ae, cfg.q / cfg.p, flipY);

  // 4 distinct traps pre-computed deterministically
  const invertedRatio = Number(((ae * ab) / cd).toFixed(2));
  const wrongCorrespondence = Number(((ae * cd) / be).toFixed(2));
  const additiveShift = Number((ae - (ab - cd)).toFixed(2));
  const answeredAC = Number((ae + ec).toFixed(2));

  return {
    seed,
    ab,
    be,
    ae,
    cd,
    de,
    ec,
    scaleP: cfg.p,
    scaleQ: cfg.q,
    anglesDeg,
    svg,
    traps: {
      invertedRatio,
      wrongCorrespondence,
      additiveShift,
      answeredAC,
    },
    authority: 'practice-estimate',
  };
}

/**
 * Ray-alias normalizer for M16 parallel-line similarity proof.
 * Normalizes any statement token (or raw angle string like ∠BAE / ∠BAC) to a canonical geometric fact.
 */
export function normalizeAngleToken(token: string): string {
  const s = token.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '');
  // Ray aliases along AC (A-E-C) and BD (B-E-D):
  // Angle at A: BAE ≡ EAB ≡ BAC ≡ CAB
  if (['BAE', 'EAB', 'BAC', 'CAB', 'A'].includes(s)) return 'ANG_A';
  // Angle at C: DCE ≡ ECD ≡ DCA ≡ ACD
  if (['DCE', 'ECD', 'DCA', 'ACD', 'C'].includes(s)) return 'ANG_C';
  // Angle at B: ABE ≡ EBA ≡ ABD ≡ DBA
  if (['ABE', 'EBA', 'ABD', 'DBA', 'B'].includes(s)) return 'ANG_B';
  // Angle at D: CDE ≡ EDC ≡ CDB ≡ BDC
  if (['CDE', 'EDC', 'CDB', 'BDC', 'D'].includes(s)) return 'ANG_D';
  // Vertically opposite at E: AEB ≡ BEA, CED ≡ DEC
  if (['AEB', 'BEA'].includes(s)) return 'ANG_E1';
  if (['CED', 'DEC'].includes(s)) return 'ANG_E2';
  return s;
}

export function canonicalizeStatementId(
  statementId: string
): 'PAIR_AC' | 'PAIR_BD' | 'PAIR_E' | 'SIM_VALID' | 'SIM_WRONG_ORDER' | 'UNKNOWN' {
  // Support direct IDs from Proof Blocks widget OR raw strings like "∠BAE = ∠DCE" / "△BAE ~ △DCE"
  if (statementId === 'ANG_BAE_DCE' || statementId === 'ANG_BAC_DCA') return 'PAIR_AC';
  if (statementId === 'ANG_ABE_CDE' || statementId === 'ANG_ABD_CDB') return 'PAIR_BD';
  if (statementId === 'ANG_AEB_CED') return 'PAIR_E';
  if (statementId === 'SIM_ABE_CDE') return 'SIM_VALID';
  if (statementId === 'SIM_ABE_DCE') return 'SIM_WRONG_ORDER';

  // Raw angle equality parsing with ray-alias normalization
  if (statementId.includes('=')) {
    const [lhs, rhs] = statementId.split('=').map((x) => normalizeAngleToken(x));
    const pair = [lhs, rhs].sort().join('=');
    if (pair === 'ANG_A=ANG_C') return 'PAIR_AC';
    if (pair === 'ANG_B=ANG_D') return 'PAIR_BD';
    if (pair === 'ANG_E1=ANG_E2') return 'PAIR_E';
  }

  // Raw triangle similarity order verification: A<->C, B<->D, E<->E
  if (statementId.includes('~') || statementId.includes('∼')) {
    const cleaned = statementId.toUpperCase().replace(/[^A-Z~∼]/g, '');
    const parts = cleaned.split(/[~∼]/);
    if (parts.length === 2 && parts[0].length === 3 && parts[1].length === 3) {
      const map: Record<string, string> = { A: 'C', B: 'D', E: 'E', C: 'A', D: 'B' };
      const [t1, t2] = parts;
      const validOrder =
        map[t1[0]] === t2[0] &&
        map[t1[1]] === t2[1] &&
        map[t1[2]] === t2[2] &&
        new Set(t1).size === 3;
      return validOrder ? 'SIM_VALID' : 'SIM_WRONG_ORDER';
    }
  }

  return 'UNKNOWN';
}

export function gradeProof(spec: Q16Spec, sub: ProofSubmission): ProofGradeResult {
  const validAnglePairsFound = new Set<string>();
  let simLineIndex = -1;
  let simValid = false;
  let vertexOrderRejected = false;
  let anglePairsBeforeSim = 0;

  sub.lines.forEach((line, idx) => {
    const stmt = canonicalizeStatementId(line.statementId);
    const rsn = line.reasonId;

    if (stmt === 'PAIR_AC' && rsn === 'ALT_INT') {
      if (!validAnglePairsFound.has('PAIR_AC')) {
        validAnglePairsFound.add('PAIR_AC');
        if (simLineIndex === -1) anglePairsBeforeSim++;
      }
    } else if (stmt === 'PAIR_BD' && rsn === 'ALT_INT') {
      if (!validAnglePairsFound.has('PAIR_BD')) {
        validAnglePairsFound.add('PAIR_BD');
        if (simLineIndex === -1) anglePairsBeforeSim++;
      }
    } else if (stmt === 'PAIR_E' && rsn === 'VERT_OPP') {
      if (!validAnglePairsFound.has('PAIR_E')) {
        validAnglePairsFound.add('PAIR_E');
        if (simLineIndex === -1) anglePairsBeforeSim++;
      }
    } else if (stmt === 'SIM_VALID') {
      if (simLineIndex === -1) simLineIndex = idx;
      if (rsn === 'AA_SIM' && anglePairsBeforeSim >= 2) {
        simValid = true;
      }
    } else if (stmt === 'SIM_WRONG_ORDER') {
      if (simLineIndex === -1) simLineIndex = idx;
      vertexOrderRejected = true;
    }
  });

  // 6 x 0.5m = 3.0m breakdown with ECF!
  // Strict vertex-order lock: if a wrong-order similarity line (e.g. △ABE ~ △DCE) is present,
  // deduct the similarity mark and never allow 3/3!
  const pair1Marks = validAnglePairsFound.size >= 1 ? 0.5 : 0;
  const pair2Marks = validAnglePairsFound.size >= 2 ? 0.5 : 0;
  const simMarks = simValid && !vertexOrderRejected ? 0.5 : 0;

  // Proportion (0.5m)
  const propOk = sub.proportionChoiceId === 'AB_CD_AE_CE';
  const propMarks = propOk ? 0.5 : 0;

  // Substitution (0.5m)
  const nL = parseNumericInput(sub.subNumLeft);
  const dL = parseNumericInput(sub.subDenLeft);
  const nR = parseNumericInput(sub.subNumRight);
  const subOk =
    nL !== null &&
    dL !== null &&
    nR !== null &&
    approxEq(nL, spec.ab) &&
    approxEq(dL, spec.cd) &&
    approxEq(nR, spec.ae);
  const subMarks = subOk ? 0.5 : 0;

  // Final EC value (0.5m — with ECF if student solved their substituted equation consistently!)
  const gotEc = parseNumericInput(sub.ecRaw);
  let ecMarks = 0;
  let ecIsEcf = false;
  let trapCode: string | undefined;

  if (gotEc !== null && approxEq(gotEc, spec.ec, 0.05)) {
    ecMarks = 0.5;
  } else if (gotEc !== null) {
    if (approxEq(gotEc, spec.traps.invertedRatio, 0.05)) trapCode = 'invertedRatio';
    else if (approxEq(gotEc, spec.traps.answeredAC, 0.05)) trapCode = 'answeredAC';
    else if (approxEq(gotEc, spec.traps.additiveShift, 0.05)) trapCode = 'additiveShift';
    else if (approxEq(gotEc, spec.traps.wrongCorrespondence, 0.05)) trapCode = 'wrongCorrespondence';

    // ECF: if student put numbers in nL/dL = nR/EC and solved EC = (dL * nR) / nL correctly!
    if (nL !== null && dL !== null && nR !== null && nL !== 0 && !subOk) {
      const ecfExpectedEc = (dL * nR) / nL;
      if (approxEq(gotEc, ecfExpectedEc, 0.05)) {
        ecMarks = 0.5;
        ecIsEcf = true;
      }
    }
  }

  const earnedMarks =
    Math.round((pair1Marks + pair2Marks + simMarks + propMarks + subMarks + ecMarks) * 2) / 2;

  const steps: StepMarkItem[] = [
    {
      id: 'q16-ang1',
      label: 'First equal angle pair + reason',
      maxMarks: 0.5,
      earnedMarks: pair1Marks,
      status: pair1Marks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
    {
      id: 'q16-ang2',
      label: 'Second equal angle pair + reason',
      maxMarks: 0.5,
      earnedMarks: pair2Marks,
      status: pair2Marks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
    {
      id: 'q16-sim',
      label: '△ABE ∼ △CDE (AA, after both angles)',
      maxMarks: 0.5,
      earnedMarks: simMarks,
      status: vertexOrderRejected ? 'trap' : simMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
      noteAr: vertexOrderRejected
        ? 'الـ Vertex Order مش مظبوط: $A$ قصادها $C$ و $B$ قصادها $D$، فيبقى $\\triangle ABE \\sim \\triangle CDE$ مش $\\triangle DCE$.'
        : undefined,
    },
    {
      id: 'q16-prop',
      label: 'Corresponding sides proportion',
      maxMarks: 0.5,
      earnedMarks: propMarks,
      status: propMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
    {
      id: 'q16-sub',
      label: 'Substitute AB, CD, AE',
      maxMarks: 0.5,
      earnedMarks: subMarks,
      status: subMarks === 0.5 ? 'earned' : 'missed',
      authority: spec.authority,
    },
    {
      id: 'q16-ec',
      label: 'Compute EC length',
      maxMarks: 0.5,
      earnedMarks: ecMarks,
      status: ecIsEcf ? 'ecf' : ecMarks === 0.5 ? 'earned' : trapCode ? 'trap' : 'missed',
      authority: spec.authority,
      noteAr: ecIsEcf
        ? 'خدت نص الدرجة بـ ECF عشان حسبت الـ Cross-Multiplication صح من الـ Proportion اللي كتبته.'
        : trapCode === 'invertedRatio'
          ? 'فخ الـ Inverted Ratio: عكست الـ Numerator والـ Denominator في الكسر التاني.'
          : trapCode === 'answeredAC'
            ? 'حسبت طول $AC$ كله بدل $EC$ بس!'
            : undefined,
    },
  ];

  let feedback: WiseFeedback;
  if (earnedMarks === 3) {
    feedback = {
      creditAr: 'برهان مسطرة يا آسر — 3 من 3 كاملة.',
      trapAr: 'الـ Vertex Order والـ Proportion وطول $EC$ كلهم في الجون.',
      fixAr: 'خلّينا نجرب نسخة جديدة بزاوية تانية عشان تثبّت الـ AA Similarity Proof ده.',
      speechAr:
        'برهان مسطرة يا آسر، تلاتة من تلاتة كاملة. الـ Vertex Order والـ Proportion وطول EC كلهم مظبوطين. يلا نأكدها بسؤال جديد.',
    };
  } else if (vertexOrderRejected) {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — جبت الـ Angles صح.`,
      trapAr: 'فخ الـ Vertex Order: كتبت $\\triangle DCE$ بدل $\\triangle CDE$.',
      fixAr: '$\\angle A = \\angle C$ بـ Alternate Interior Angles و $\\angle B = \\angle D$، فلازم نكتب الـ Vertex Order صح: $\\triangle ABE \\sim \\triangle CDE$. افتح أداة الـ Similarity 90 ثانية.',
      speechAr: `بص يا آسر، انت خدت ${earnedMarks} من تلاتة والزوايا صح، بس وقعت في فخ الـ Vertex Order. زاوية A بتساوي C، فلازم نكتب triangle ABE similar to triangle CDE بنفس الترتيب.`,
      rescueNodeId: 'G2',
      trapCode: 'wrongVertexOrder',
    };
  } else if (trapCode === 'invertedRatio') {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — الـ Proof نفسه سليم.`,
      trapAr: 'فخ الـ Inverted Ratio: قلبت كسر واحد في الـ Proportion.',
      fixAr: 'خلّي الـ Numerator دايماً من المثلث الأول والـ Denominator من المثلث التاني: $\\frac{AB}{CD} = \\frac{AE}{CE}$.',
      speechAr: `بص يا آسر، انت خدت ${earnedMarks} من تلاتة والـ Proof تمام، بس قلبت الـ Ratio في آخر خطوة. خلّي الـ Numerator دايماً من المثلث الأول والـ Denominator من المثلث التاني وهتظبط معاك.`,
      rescueNodeId: 'G2',
      trapCode: 'invertedRatio',
    };
  } else if (trapCode === 'answeredAC') {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — شغلك مظبوط لحد قبل آخر خطوة.`,
      trapAr: 'فخ السؤال: حسبت $AC$ كله والمطلوب $EC$ بس.',
      fixAr: `اقرأ المطلوب تاني: $EC = ${spec.ec}\\text{ cm}$، مش طول $AC$ كله.`,
      speechAr: `بص يا آسر، خدت ${earnedMarks} من تلاتة، بس الفخ انك جمعت AC كله والمطلوب EC بس.`,
      trapCode: 'answeredAC',
    };
  } else if (validAnglePairsFound.size < 2) {
    feedback = {
      creditAr: `جمعت ${earnedMarks} من 3 لحد دلوقتي.`,
      trapAr: 'الـ Proof محتاج 2 Equal Angle Pairs قبل سطر الـ AA Similarity.',
      fixAr: 'اختار Alternate Interior Angles من الـ Parallel Lines و Vertically Opposite Angles عند $E$. افتح أداة الـ Parallel Lines 90 ثانية.',
      speechAr: `بص يا آسر، جمعت ${earnedMarks} من تلاتة. عشان نثبت الـ AA Similarity لازم نكتب زوجين زوايا متساوية الأول قبل سطر الـ Similarity. افتح أداة الـ Parallel Lines في تسعين ثانية ونرجع.`,
      rescueNodeId: 'G1',
      trapCode: 'missingAnglePair',
    };
  } else {
    feedback = {
      creditAr: `خدت ${earnedMarks} من 3 — خطوة الـ Proof ماشية تمام.`,
      trapAr: simMarks === 0 ? 'سطر الـ AA Similarity لازم ييجي بعد سطرين الزوايا.' : 'راجع الـ Substitution والـ Cross-Multiplication في حساب $EC$.',
      fixAr: `اكتب الـ Proportion $\\frac{AB}{CD} = \\frac{AE}{CE}$ واعمل Substitute بـ $\\frac{${spec.ab}}{${spec.cd}} = \\frac{${spec.ae}}{EC}$.`,
      speechAr: `بص يا آسر، خدت ${earnedMarks} من تلاتة. راجع ترتيب سطر الـ AA Similarity والـ Substitution في الـ Proportion، اعمل Cross-Multiplication صح وهتاخد التلاتة كاملة.`,
      rescueNodeId: simMarks === 0 ? 'G2' : 'E1',
      trapCode: simMarks === 0 ? 'simOrderError' : trapCode ?? 'proportionError',
    };
  }

  return {
    earnedMarks,
    maxMarks: 3,
    steps,
    feedback,
    passed: earnedMarks >= 2.5 && simValid && !vertexOrderRejected,
    vertexOrderRejected,
    trapCode,
  };
}
