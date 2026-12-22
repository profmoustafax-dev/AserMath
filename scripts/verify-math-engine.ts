import assert from 'node:assert/strict';
import { genQ13, gradeQ13 } from '../src/engine/math/genQ13';
import { genSD, gradeSD } from '../src/engine/math/genQ15';
import { genQ16, gradeProof } from '../src/engine/math/genQ16';
import { genQ17, gradeQ17 } from '../src/engine/math/genQ17';
import { formatBareLinear } from '../src/engine/math/prng';

const SEEDS = 1000;

function sameSet(a: number[], b: number[]): boolean {
  const sa = [...new Set(a)].sort((x, y) => x - y);
  const sb = [...new Set(b)].sort((x, y) => x - y);
  return sa.length === sb.length && sa.every((v, i) => v === sb[i]);
}

function testQ13() {
  let diffSqCount = 0;
  let dualTriCount = 0;

  for (let seed = 1; seed <= SEEDS; seed++) {
    const spec = genQ13(seed);
    if (spec.variantKind === 'diff_of_squares') diffSqCount++;
    else dualTriCount++;

    const roots = [spec.roots.r1, spec.roots.r2, spec.roots.r3, spec.roots.r4, spec.roots.r5];
    assert.equal(new Set(roots).size, 5, `Q13 seed ${seed}: 5 distinct roots required`);
    for (const r of roots) {
      assert.ok(r >= -6 && r <= 6, `Q13 seed ${seed}: root ${r} out of [-6, 6]`);
    }

    // Domain must be strictly distinct from all 3 Egyptian traps!
    assert.ok(!sameSet(spec.excludedDomain, spec.traps.simplifiedDomainOnly), `Q13 seed ${seed}: domain equals simplifiedDomainOnly trap`);
    assert.ok(!sameSet(spec.excludedDomain, spec.traps.missedDivisorNumerator), `Q13 seed ${seed}: domain equals missedDivisorNumerator trap`);
    assert.ok(!sameSet(spec.excludedDomain, spec.traps.signFlippedRoots), `Q13 seed ${seed}: domain equals signFlippedRoots trap`);

    // Spot-check grader on first 100 seeds
    if (seed <= 100) {
      const perfect = gradeQ13(spec, {
        n1Roots: spec.n1Factors,
        d1Roots: spec.d1Factors,
        n2Roots: spec.n2Factors,
        d2Roots: spec.d2Factors,
        selectedDomainExcluded: spec.excludedDomain,
        flippedSecond: true,
        cancelledCommonRoots: [spec.roots.r1, spec.roots.r2, spec.roots.r4],
        simplestNumRaw: formatBareLinear(spec.simplifiedNumRoot),
        simplestDenRaw: formatBareLinear(spec.simplifiedDenRoot),
      });
      assert.equal(perfect.earnedMarks, 3, `Q13 seed ${seed}: perfect submission must earn 3.0`);
      assert.equal(perfect.passed, true);

      // Missing divisor numerator trap -> 2.5m + D2 rescue
      const missedN2 = gradeQ13(spec, {
        n1Roots: spec.n1Factors,
        d1Roots: spec.d1Factors,
        n2Roots: spec.n2Factors,
        d2Roots: spec.d2Factors,
        selectedDomainExcluded: spec.traps.missedDivisorNumerator,
        flippedSecond: true,
        cancelledCommonRoots: [spec.roots.r1, spec.roots.r2, spec.roots.r4],
        simplestNumRaw: formatBareLinear(spec.simplifiedNumRoot),
        simplestDenRaw: formatBareLinear(spec.simplifiedDenRoot),
      });
      assert.equal(missedN2.earnedMarks, 2.5, `Q13 seed ${seed}: missed N2 domain should earn 2.5 ECF`);
      assert.equal(missedN2.feedback.rescueNodeId, 'D2');

      // Un-canceled equivalent fraction must be REJECTED (raw-AST degree check!)
      const uncanceled = gradeQ13(spec, {
        n1Roots: spec.n1Factors,
        d1Roots: spec.d1Factors,
        n2Roots: spec.n2Factors,
        d2Roots: spec.d2Factors,
        selectedDomainExcluded: spec.excludedDomain,
        flippedSecond: true,
        cancelledCommonRoots: [spec.roots.r1, spec.roots.r2, spec.roots.r4],
        simplestNumRaw: `(${formatBareLinear(spec.roots.r1)})(${formatBareLinear(spec.simplifiedNumRoot)})`,
        simplestDenRaw: `(${formatBareLinear(spec.roots.r1)})(${formatBareLinear(spec.simplifiedDenRoot)})`,
      });
      assert.ok(uncanceled.earnedMarks < 3, `Q13 seed ${seed}: un-canceled expression must NOT earn full 3.0`);
    }
  }

  assert.ok(diffSqCount > 0 && dualTriCount > 0, 'Q13 must alternate diff_of_squares and dual_trinomial');
  console.log(`[PASS] genQ13 & gradeQ13 (${SEEDS} seeds: ${diffSqCount} diff_of_squares, ${dualTriCount} dual_trinomial)`);
}

function testQ15() {
  for (let seed = 1; seed <= SEEDS; seed++) {
    const spec = genSD(seed);
    assert.ok(Number.isInteger(spec.mean), `Q15 seed ${seed}: mean must be integer`);
    assert.ok(Number.isInteger(spec.sigma), `Q15 seed ${seed}: sigma must be integer`);
    const devSum = spec.deviations.reduce((a, b) => a + b, 0);
    assert.equal(devSum, 0, `Q15 seed ${seed}: sum of deviations must be 0`);
    const sqSum = spec.squaredDeviations.reduce((a, b) => a + b, 0);
    assert.equal(sqSum, spec.sumSquaredDeviations);
    assert.equal(Math.sqrt(sqSum / spec.values.length), spec.sigma);

    if (seed <= 100) {
      // Exact submission -> 3.0
      const exact = gradeSD(spec, {
        meanRaw: String(spec.mean),
        deviationsRaw: spec.deviations.map(String),
        squaredRaw: spec.squaredDeviations.map(String),
        sumSquaredRaw: String(spec.sumSquaredDeviations),
        sigmaRaw: String(spec.sigma),
      });
      assert.equal(exact.earnedMarks, 3, `Q15 seed ${seed}: exact submission must earn 3.0`);

      // Mean slip (+1) with consistent downstream ECF -> earns >= 2.0 / 3.0!
      const badMean = spec.mean + 1;
      const ecfDevs = spec.values.map((v) => v - badMean);
      const ecfSqs = ecfDevs.map((d) => d * d);
      const ecfSum = ecfSqs.reduce((a, b) => a + b, 0);
      const ecfSigma = Math.sqrt(ecfSum / spec.values.length);
      const ecfRes = gradeSD(spec, {
        meanRaw: String(badMean),
        deviationsRaw: ecfDevs.map(String),
        squaredRaw: ecfSqs.map(String),
        sumSquaredRaw: String(ecfSum),
        sigmaRaw: ecfSigma.toFixed(2),
      });
      assert.ok(ecfRes.earnedMarks >= 2.0, `Q15 seed ${seed}: ECF after 1 mean slip must earn >= 2.0 (got ${ecfRes.earnedMarks})`);

      // Negative square trap (-a)^2 = -a^2 -> detected & routed to N1!
      const negSqs = spec.deviations.map((d) => (d < 0 ? -d * d : d * d));
      const negTrap = gradeSD(spec, {
        meanRaw: String(spec.mean),
        deviationsRaw: spec.deviations.map(String),
        squaredRaw: negSqs.map(String),
        sumSquaredRaw: String(negSqs.reduce((a, b) => a + b, 0)),
        sigmaRaw: String(spec.sigma),
      });
      assert.equal(negTrap.negativeSquareTrapDetected, true, `Q15 seed ${seed}: negative square trap must be detected`);
      assert.equal(negTrap.feedback.rescueNodeId, 'N1');
    }
  }
  console.log(`[PASS] genSD & gradeSD (${SEEDS} seeds: 100% integer mean/sigma, ECF & (-a)^2 trap verified)`);
}

function testQ16() {
  let minSegObserved = Infinity;
  let minVertObserved = Infinity;

  for (let seed = 1; seed <= SEEDS; seed++) {
    const spec = genQ16(seed);
    // Strictly scalene
    assert.ok(spec.ab !== spec.be && spec.be !== spec.ae && spec.ab !== spec.ae, `Q16 seed ${seed}: triangle must be strictly scalene`);
    // All angles strictly 35..115 deg
    for (const ang of spec.anglesDeg) {
      assert.ok(ang >= 35 && ang <= 115, `Q16 seed ${seed}: angle ${ang} outside [35, 115]`);
    }
    // All side lengths <= 24
    for (const side of [spec.ab, spec.be, spec.ae, spec.cd, spec.de, spec.ec]) {
      assert.ok(side <= 24, `Q16 seed ${seed}: side ${side} exceeds 24`);
    }
    // Mobile 358x220 readability invariants
    minSegObserved = Math.min(minSegObserved, spec.svg.minSegmentPx);
    minVertObserved = Math.min(minVertObserved, spec.svg.minVertexDistPx);
    assert.ok(spec.svg.minSegmentPx >= 56, `Q16 seed ${seed}: minSegmentPx ${spec.svg.minSegmentPx.toFixed(1)} < 56`);
    assert.ok(spec.svg.minVertexDistPx >= 36, `Q16 seed ${seed}: minVertexDistPx ${spec.svg.minVertexDistPx.toFixed(1)} < 36`);

    // All 4 traps numerically distinct from ec
    assert.ok(Math.abs(spec.traps.invertedRatio - spec.ec) > 0.05, `Q16 seed ${seed}: invertedRatio equals ec`);
    assert.ok(Math.abs(spec.traps.wrongCorrespondence - spec.ec) > 0.05, `Q16 seed ${seed}: wrongCorrespondence equals ec`);
    assert.ok(Math.abs(spec.traps.additiveShift - spec.ec) > 0.05, `Q16 seed ${seed}: additiveShift equals ec`);
    assert.ok(Math.abs(spec.traps.answeredAC - spec.ec) > 0.05, `Q16 seed ${seed}: answeredAC equals ec`);

    if (seed <= 100) {
      // Valid proof using same-ray alias (∠BAC = ∠DCA) + VERT_OPP -> 3.0m
      const validAlias = gradeProof(spec, {
        lines: [
          { id: '1', statementId: 'ANG_BAC_DCA', reasonId: 'ALT_INT' },
          { id: '2', statementId: 'ANG_AEB_CED', reasonId: 'VERT_OPP' },
          { id: '3', statementId: 'SIM_ABE_CDE', reasonId: 'AA_SIM' },
        ],
        proportionChoiceId: 'AB_CD_AE_CE',
        subNumLeft: String(spec.ab),
        subDenLeft: String(spec.cd),
        subNumRight: String(spec.ae),
        ecRaw: String(spec.ec),
      });
      assert.equal(validAlias.earnedMarks, 3, `Q16 seed ${seed}: valid ray-alias proof must earn 3.0`);

      // Valid proof using the OTHER two angle pairs (ALT_A + ALT_B) -> 3.0m
      const validAltBoth = gradeProof(spec, {
        lines: [
          { id: '1', statementId: 'ANG_BAE_DCE', reasonId: 'ALT_INT' },
          { id: '2', statementId: 'ANG_ABE_CDE', reasonId: 'ALT_INT' },
          { id: '3', statementId: 'SIM_ABE_CDE', reasonId: 'AA_SIM' },
        ],
        proportionChoiceId: 'AB_CD_AE_CE',
        subNumLeft: String(spec.ab),
        subDenLeft: String(spec.cd),
        subNumRight: String(spec.ae),
        ecRaw: String(spec.ec),
      });
      assert.equal(validAltBoth.earnedMarks, 3, `Q16 seed ${seed}: valid ALT_A+ALT_B proof must earn 3.0`);

      // Wrong vertex order △ABE ~ △DCE must be rejected!
      const badOrder = gradeProof(spec, {
        lines: [
          { id: '1', statementId: 'ANG_BAE_DCE', reasonId: 'ALT_INT' },
          { id: '2', statementId: 'ANG_AEB_CED', reasonId: 'VERT_OPP' },
          { id: '3', statementId: 'SIM_ABE_DCE', reasonId: 'AA_SIM' },
        ],
        proportionChoiceId: 'AB_CD_AE_CE',
        subNumLeft: String(spec.ab),
        subDenLeft: String(spec.cd),
        subNumRight: String(spec.ae),
        ecRaw: String(spec.ec),
      });
      assert.equal(badOrder.vertexOrderRejected, true, `Q16 seed ${seed}: △ABE ~ △DCE must be rejected`);
      assert.ok(badOrder.earnedMarks <= 2.5);

      // AA_SIM placed BEFORE angle pairs must fail topological order check!
      const badTopo = gradeProof(spec, {
        lines: [
          { id: '1', statementId: 'SIM_ABE_CDE', reasonId: 'AA_SIM' },
          { id: '2', statementId: 'ANG_BAE_DCE', reasonId: 'ALT_INT' },
          { id: '3', statementId: 'ANG_AEB_CED', reasonId: 'VERT_OPP' },
        ],
        proportionChoiceId: 'AB_CD_AE_CE',
        subNumLeft: String(spec.ab),
        subDenLeft: String(spec.cd),
        subNumRight: String(spec.ae),
        ecRaw: String(spec.ec),
      });
      assert.ok(badTopo.earnedMarks <= 2.5, `Q16 seed ${seed}: AA_SIM before angles must not earn similarity mark`);
    }
  }
  console.log(
    `[PASS] genQ16 & gradeProof (${SEEDS} seeds: minSeg=${minSegObserved.toFixed(1)}px >= 56, minVert=${minVertObserved.toFixed(1)}px >= 36)`
  );
}

function testQ17() {
  let vertexFormCount = 0;
  let stdFormCount = 0;

  for (let seed = 1; seed <= SEEDS; seed++) {
    const spec = genQ17(seed, { asymmetricTransfer: seed % 5 === 0 });
    if (spec.form === 'vertex') vertexFormCount++;
    else stdFormCount++;

    assert.equal(spec.xs.length, 7);
    assert.equal(spec.ys.length, 7);
    assert.ok(spec.h >= -3 && spec.h <= 3 && spec.h !== 0, `Q17 seed ${seed}: h must be in [-3,3]\\{0}`);

    for (let i = 0; i < 7; i++) {
      assert.ok(spec.xs[i] >= -6 && spec.xs[i] <= 6, `Q17 seed ${seed}: x=${spec.xs[i]} outside [-6, 6]`);
      assert.ok(spec.ys[i] >= -9 && spec.ys[i] <= 9, `Q17 seed ${seed}: y=${spec.ys[i]} outside [-9, 9]`);
      const expectedY = spec.a * (spec.xs[i] - spec.h) ** 2 + spec.k;
      assert.equal(spec.ys[i], expectedY);
    }

    if (seed <= 100) {
      // Exact answer -> 3.0
      const exact = gradeQ17(spec, {
        tableYsRaw: spec.ys.map(String),
        plottedPoints: spec.xs.map((x, i) => ({ x, y: spec.ys[i] })),
        vertexXRaw: String(spec.h),
        vertexYRaw: String(spec.k),
        axisXRaw: String(spec.h),
        extremeType: spec.extremeType,
        extremeValRaw: String(spec.extremeValue),
      });
      assert.equal(exact.earnedMarks, 3, `Q17 seed ${seed}: exact submission must earn 3.0`);

      // Sign-flipped vertex (-h, k) trap detected!
      const signTrap = gradeQ17(spec, {
        tableYsRaw: spec.ys.map(String),
        plottedPoints: spec.xs.map((x, i) => ({ x, y: spec.ys[i] })),
        vertexXRaw: String(-spec.h),
        vertexYRaw: String(spec.k),
        axisXRaw: String(-spec.h),
        extremeType: spec.extremeType,
        extremeValRaw: String(spec.extremeValue),
      });
      assert.equal(signTrap.signFlipVertexTrap, true, `Q17 seed ${seed}: sign-flip vertex (-h, k) must be detected`);
    }
  }

  assert.ok(vertexFormCount > 0 && stdFormCount > 0, 'Q17 must alternate vertex and standard forms');
  console.log(`[PASS] genQ17 & gradeQ17 (${SEEDS} seeds: ${vertexFormCount} vertex, ${stdFormCount} standard, 100% inside [-6,6]x[-9,9])`);
}

testQ13();
testQ15();
testQ16();
testQ17();
console.log('\nALL 4,000+ DETERMINISTIC MATH ENGINE ASSERTIONS PASSED WITH 0 FAILURES!');
