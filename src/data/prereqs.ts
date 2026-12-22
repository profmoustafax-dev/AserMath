import type { PrereqId, PrereqNode } from '../engine/math/types';

/**
 * 18 Backward-Chained 90-Second Tool Unlock Nodes (N1–N5, E1, F1–F3, R1, D1–D2, G1–G4, S1–S2)
 * Zero "Grade 6/7/8" or "Remedial" phrasing — framed strictly as exam-mark tools in calm masculine Cairo Arabic.
 */
export const PREREQ_NODES: Record<PrereqId, PrereqNode> = {
  N1: {
    id: 'N1',
    titleEn: 'Signed Numbers & Squaring Negatives',
    examMarksHookEn: 'Protects 6 marks across M15 (Std Dev) & M17 (Quadratic Graph)',
    clipId: 'rescue_N1',
    marksHookAr:
      'الأداة دي لوحدها بتحمي 6 درجات في الامتحان (جدول الـ Standard Deviation وجدول الـ Quadratic). غلطة إشارة واحدة في التربيع بتطير نص درجة.',
    contrastRightLatex: '(-4)^2 = (-4) \\times (-4) = +16',
    contrastTrapLatex: '-4^2 = -16 \\quad \\text{(Trap on calculator without brackets!)}',
    contrastExplainAr:
      'أي رقم سالب بيتضرب في نفسه يطلع موجب دايماً. على الآلة الحاسبة لازم تحط أقواس (-4)² عشان الآلة ما تسيبش السالب بره.',
    speechAr:
      'بص يا آسر، الأداة دي بتحمي ست درجات في الانحراف المعياري والتربيعية. أي عدد سالب لما تربعّه لازم يطلع موجب دايماً، فلو بتستخدم الآلة حط أقواس حوالين الرقم السالب.',
    microChecks: [
      {
        promptEn: 'What is the value of (-3)² in the (x − x̄)² column?',
        promptLatex: '(-3)^2 = \\text{?}',
        choices: ['-9', '9', '-6', '6'],
        correctIndex: 1,
        trapExplainAr: 'سالب × سالب = موجب، فـ (-3)² = +9 دايماً.',
      },
      {
        promptEn: 'Evaluate f(-2) where f(x) = (x + 1)² − 4:',
        promptLatex: '(-2 + 1)^2 - 4 = \\text{?}',
        choices: ['-5', '-3', '-2', '3'],
        correctIndex: 1,
        trapExplainAr: 'جوه القوس -1، تربيعه +1، وبعدين 1 − 4 = -3.',
      },
    ],
  },
  N2: {
    id: 'N2',
    titleEn: 'Laws of Exponents & Zero/Negative Powers',
    examMarksHookEn: 'Protects 3 marks across M01, M05 & M10',
    clipId: 'rescue_N2',
    marksHookAr:
      'قوانين الأسس بتتكرر في Q1 و Q5 و Q10. فرّق بس بين ضرب القوتين (بنجمع الأسس) وقوة القوة فوق القوس (بنضرب الأسس).',
    contrastRightLatex: '(x^3)^5 = x^{15},\\quad \\frac{x^{15}}{x^{16}} = x^{-1} = \\frac{1}{x}',
    contrastTrapLatex: '(x^3)^5 \\neq x^{8}',
    contrastExplainAr:
      'لما تلاقي أس فوق قوس فيه أس، اضربهم في بعض. وفي القسمة اطرح أس اللي فوق ناقص اللي تحت.',
    speechAr:
      'بص يا آسر، في قوانين الأسس لو فيه أس فوق قوس اضربهم في بعض، وفي الضرب اجمع الأسس، وفي القسمة اطرح أس البسط ناقص أس المقام.',
    microChecks: [
      {
        promptEn: 'Simplify (a⁴)³:',
        promptLatex: '(a^4)^3 = \\text{?}',
        choices: ['a⁷', 'a¹²', 'a⁶⁴', 'a¹'],
        correctIndex: 1,
        trapExplainAr: 'قوة القوة نضرب 4 × 3 = 12.',
      },
      {
        promptEn: 'If 7^(x − 3) = 1, what is x?',
        promptLatex: '7^{x-3} = 1 \\implies x = \\text{?}',
        choices: ['0', '1', '3', '7'],
        correctIndex: 2,
        trapExplainAr: 'أي أساس ≠ 0 أس صفر يساوي 1، يبقى x − 3 = 0 ومنها x = 3.',
      },
    ],
  },
  N3: {
    id: 'N3',
    titleEn: 'Fraction Reciprocal Flip & Ratios',
    examMarksHookEn: 'Protects 4 marks across M13 (Division) & M03 (Dilation)',
    clipId: 'rescue_N3',
    marksHookAr:
      'في قسمة الكسور الجبرية بنثبّت الكسر الأول زي ما هو، ونحوّل ÷ إلى ×، ونقلب الكسر التاني بس.',
    contrastRightLatex: '\\frac{A}{B} \\div \\frac{C}{D} = \\frac{A}{B} \\times \\frac{D}{C}',
    contrastTrapLatex: '\\text{Never flip the first fraction!}',
    contrastExplainAr:
      'بنقلب الكسر اللي بعد علامة ÷ بس، وبناخد أصفار بسطه ومقامه في الـ domain قبل القلب.',
    speechAr:
      'بص يا آسر، في القسمة بنسيب الكسر الأول زي ما هو، ونحول القسمة لضرب، ونقلب الكسر التاني بس.',
    microChecks: [
      {
        promptEn: 'Which fraction is flipped when computing (A/B) ÷ (C/D)?',
        choices: ['Only A/B', 'Only C/D', 'Both fractions', 'Neither'],
        correctIndex: 1,
        trapExplainAr: 'الكسر التاني (المقسوم عليه) هو اللي بيتقلب.',
      },
      {
        promptEn: 'Dilation maps A(6, -2) to B(3, -1). What is k = image / original?',
        choices: ['2', '1/2', '-1/2', '3'],
        correctIndex: 1,
        trapExplainAr: 'الصورة ÷ الأصل = 3 / 6 = 1/2.',
      },
    ],
  },
  N4: {
    id: 'N4',
    titleEn: 'Square Roots & Simplifying σ',
    examMarksHookEn: 'Locks the final 0.5m of M15 (Std Dev) & Pythagoras in M14',
    clipId: 'rescue_N1',
    marksHookAr:
      'آخر نص درجة في الـ Standard Deviation وفي فيثاغورس بتروح لو نسيت الجذر التربيعي في الآخر.',
    contrastRightLatex: '\\sigma = \\sqrt{\\frac{\\Sigma (x - \\bar{x})^2}{n}} = \\sqrt{\\frac{80}{5}} = \\sqrt{16} = 4',
    contrastTrapLatex: '\\sigma \\neq \\frac{80}{5} = 16 \\quad \\text{(Forgot } \\sqrt{\\phantom{x}}\\text{!)}',
    contrastExplainAr:
      'اقسم مجموع عمود التربيع على عدد القيم n الأول، وبعدين خد الجذر التربيعي للناتج.',
    speechAr:
      'بص يا آسر، آخر خطوة في الانحراف المعياري بتقسم المجموع على عدد القيم وبعدين تاخد الجذر التربيعي، ما تسيبش الرقم من غير جذر.',
    microChecks: [
      {
        promptEn: 'If Σ(x − x̄)² = 54 and n = 6, what is σ?',
        promptLatex: '\\sigma = \\sqrt{\\frac{54}{6}} = \\text{?}',
        choices: ['9', '3', '6', '27'],
        correctIndex: 1,
        trapExplainAr: '54 ÷ 6 = 9، وجذر 9 يساوي 3.',
      },
      {
        promptEn: 'In a right triangle with legs 6 cm and 8 cm, what is the hypotenuse?',
        promptLatex: '\\sqrt{6^2 + 8^2} = \\text{?}',
        choices: ['14', '10', '100', '48'],
        correctIndex: 1,
        trapExplainAr: '36 + 64 = 100، وجذر 100 يساوي 10.',
      },
    ],
  },
  N5: {
    id: 'N5',
    titleEn: 'Prime Base Rewriting (2, 3, 5, 7)',
    examMarksHookEn: 'Unlocks 3 marks in M10 & M05 Exponential Equations',
    clipId: 'rescue_N5',
    marksHookAr:
      'احفظ الجدول الصغير ده وهيحللك Q5 و Q10 في ثواني: 8=2³، 16=2⁴، 27=3³، 81=3⁴، 125=5³.',
    contrastRightLatex: '5^{2x-1} = 125 = 5^3 \\implies 2x - 1 = 3',
    contrastTrapLatex: '5^{2x-1} = 125 \\not\\Rightarrow 2x - 1 = 125',
    contrastExplainAr:
      'لازم نحول الرقم الكبير لنفس الأساس الأول قبل ما نساوي الأسس.',
    speechAr:
      'بص يا آسر، أول ما تشوف معادلة أسية، اسأل نفسك الرقم اللي على اليمين ده يساوي كام أس كام لنفس الأساس. مية خمسة وعشرين تبقى خمسة أس تلاتة، وواحد وتمانين تلاتة أس أربعة.',
    microChecks: [
      {
        promptEn: 'Write 81 as a power of 3:',
        choices: ['3³', '3⁴', '3⁵', '9³'],
        correctIndex: 1,
        trapExplainAr: '3 × 3 × 3 × 3 = 81 يعني 3⁴.',
      },
      {
        promptEn: 'If 2^(x + 1) = 16, what is x?',
        promptLatex: '2^{x+1} = 16 \\implies x = \\text{?}',
        choices: ['3', '4', '7', '15'],
        correctIndex: 0,
        trapExplainAr: '16 = 2⁴، إذن x + 1 = 4 ومنها x = 3.',
      },
    ],
  },
  E1: {
    id: 'E1',
    titleEn: 'Linear Equations & Cross-Multiplication',
    examMarksHookEn: 'Locks the final solve step in M10, M11, M12 & M16',
    clipId: 'rescue_E1',
    marksHookAr:
      'بعد ما تظبط التناسب أو تساوي الأسس، خطوة المقص ونقل الإشارة هي اللي بتقفل الدرجة النهائية.',
    contrastRightLatex: '\\frac{6}{4} = \\frac{7.5}{EC} \\implies EC = \\frac{4 \\times 7.5}{6} = 5',
    contrastTrapLatex: 'EC \\neq \\frac{6 \\times 7.5}{4}',
    contrastExplainAr:
      'في المقص: اضرب الرقمين اللي قصاد بعض واقسم على الرقم اللي قصاد المجهول.',
    speechAr:
      'بص يا آسر، في المقص دايماً اضرب الرقمين اللي قصاد بعض في القطر الكامل، واقسم على الرقم اللي قصاد المجهول.',
    microChecks: [
      {
        promptEn: 'Solve for EC: 9 / 6 = 12 / EC',
        promptLatex: '\\frac{9}{6} = \\frac{12}{EC}',
        choices: ['18', '8', '9', '6'],
        correctIndex: 1,
        trapExplainAr: 'EC = (6 × 12) / 9 = 72 / 9 = 8.',
      },
      {
        promptEn: 'Solve 2x − 1 = 5:',
        choices: ['2', '3', '4', '6'],
        correctIndex: 1,
        trapExplainAr: 'انقل -1 بعكس الإشارة تبقى 2x = 6 ومنها x = 3.',
      },
    ],
  },
  F1: {
    id: 'F1',
    titleEn: 'Greatest Common Factor (GCF)',
    examMarksHookEn: 'Protects M06 Zeroes & M13 Rational Factoring',
    clipId: 'rescue_F3',
    marksHookAr:
      'أول خطوة قبل أي تحليل في الجبر: شوف فيه عامل مشترك زي x ولا لأ — وافتكر إن x بره القوس بتدي صفر = 0!',
    contrastRightLatex: 'x^2 + 3x = x(x + 3) \\implies \\text{zeroes } \\{0, -3\\}',
    contrastTrapLatex: 'x^2 + 3x = 0 \\not\\Rightarrow \\{-3\\} \\text{ only!}',
    contrastExplainAr:
      'إوعى تقسم على x وتضيّع الحل x = 0. خدها عامل مشترك بره القوس.',
    speechAr:
      'بص يا آسر، أول ما تلاقي إكس موجودة في كل الحدود خدها عامل مشترك بره القوس، وما تنساش إنها بتديك صفر إكس بيساوي صفر.',
    microChecks: [
      {
        promptEn: 'Factor x² − 5x:',
        choices: ['(x − 5)(x + 5)', 'x(x − 5)', '(x − 5)²', 'x(x + 5)'],
        correctIndex: 1,
        trapExplainAr: 'نسحب x عامل مشترك يتبقى x(x − 5).',
      },
      {
        promptEn: 'What are the zeroes of f(x) = x² − 4x?',
        choices: ['{4}', '{0, 4}', '{-2, 2}', '{0, -4}'],
        correctIndex: 1,
        trapExplainAr: 'x(x − 4) = 0 تدي 0 و 4.',
      },
    ],
  },
  F2: {
    id: 'F2',
    titleEn: 'Difference of Two Squares',
    examMarksHookEn: 'Fast-tracks 0.5m factoring in M13 & M06',
    clipId: 'rescue_F3',
    marksHookAr:
      'x² ناقص مربع كامل بتتفك قوسين زي بعض واحد ناقص وواحد زائد — لكن x² زائد رقم مالهاش تحليل في ℝ!',
    contrastRightLatex: 'x^2 - 9 = (x - 3)(x + 3)',
    contrastTrapLatex: 'x^2 + 4 \\text{ has NO real zeroes (domain is } \\mathbb{R}\\text{)}',
    contrastExplainAr:
      'بص على الإشارة اللي في النص: ناقص تتفك (x - a)(x + a)، زائد تفضل زي ما هي وما لهاش أصفار حقيقية.',
    speechAr:
      'بص يا آسر، فرق بين مربعين زي إكس تربيع ناقص تسعة بيتفك إكس ناقص تلاتة في إكس زائد تلاتة. إنما لو الإشارة زائد زي إكس تربيع زائد أربعة مالهاش أصفار حقيقية.',
    microChecks: [
      {
        promptEn: 'Factor x² − 16:',
        choices: ['(x − 4)²', '(x − 4)(x + 4)', '(x − 8)(x + 2)', 'Cannot factor'],
        correctIndex: 1,
        trapExplainAr: 'جذر 16 هو 4، فتتفك (x − 4)(x + 4).',
      },
      {
        promptEn: 'What is the set of real zeroes of f(x) = x² + 9?',
        choices: ['{-3, 3}', '{3}', '∅', '{-9}'],
        correctIndex: 2,
        trapExplainAr: 'x² = -9 مالهاش حل حقيقي فتبقى ∅.',
      },
    ],
  },
  F3: {
    id: 'F3',
    titleEn: 'Factoring Trinomials (Signs Rule)',
    examMarksHookEn: 'Unlocks 1.0m factoring step in M13 Rational Division',
    clipId: 'rescue_F3',
    marksHookAr:
      'أكتر غلطة بتضيّع درجة في Q13 هي إشارات الأقواس. بص لإشارة الحد الأخير c الأول!',
    contrastRightLatex: 'x^2 - x - 6 = (x - 3)(x + 2) \\quad (-3 + 2 = -1)',
    contrastTrapLatex: 'x^2 - x - 6 \\neq (x + 3)(x - 2)',
    contrastExplainAr:
      'لو الحد الأخير (+) الإشارتين زي الأوسط. لو (-) الإشارتين مختلفتين والكبير ياخد إشارة الأوسط. ودايماً تحقق إن مجموع الرقمين = معامل x.',
    speechAr:
      'بص يا آسر، في تحليل المقدار الثلاثي بص لإشارة الحد الأخير الأول. لو موجبة القوسين ياخدوا إشارة الأوسط، ولو سالبة القوسين عكس بعض والكبير ياخد إشارة الأوسط.',
    microChecks: [
      {
        promptEn: 'Factor x² + 5x + 6:',
        choices: ['(x + 2)(x + 3)', '(x − 2)(x − 3)', '(x + 6)(x − 1)', '(x + 1)(x + 6)'],
        correctIndex: 0,
        trapExplainAr: '2 × 3 = 6 و 2 + 3 = 5.',
      },
      {
        promptEn: 'Factor x² − x − 2:',
        choices: ['(x + 2)(x − 1)', '(x − 2)(x + 1)', '(x − 2)(x − 1)', '(x + 2)(x + 1)'],
        correctIndex: 1,
        trapExplainAr: 'الحد الأخير سالب والكبير (2) ياخد إشارة الأوسط السالبة: (x − 2)(x + 1).',
      },
    ],
  },
  R1: {
    id: 'R1',
    titleEn: 'Factor vs. Term Cancellation',
    examMarksHookEn: 'Prevents fatal 0-mark algebra traps in M13',
    clipId: 'rescue_D2',
    marksHookAr:
      'قاعدة ذهبية في الكسور الجبرية: نشطب أقواس مضروبة في بعض بس — ممنوع تشطب x² مع x² وبينهم + أو −!',
    contrastRightLatex: '\\frac{(x - 2)(x + 2)}{(x - 2)(x + 1)} = \\frac{x + 2}{x + 1}',
    contrastTrapLatex: '\\frac{x^2 - 4}{x^2 - x - 2} \\neq \\frac{-4}{-x - 2}',
    contrastExplainAr:
      'ما تمدّش إيدك على أي شطب غير لما البسط والمقام يبقوا أقواس مضروبة في بعض بالكامل.',
    speechAr:
      'بص يا آسر، ممنوع تشطب حدود بينهم زائد أو ناقص. لازم تحلل لأقواس مضروبة في بعض الأول وبعدين تشطب القوس الكامل اللي شبهه.',
    microChecks: [
      {
        promptEn: 'Can you cancel x in (x + 3) / (x + 5)?',
        choices: ['Yes, gives 3/5', 'No, x is a term not a factor', 'Yes, gives 1/2', 'Only if x > 0'],
        correctIndex: 1,
        trapExplainAr: 'الـ x هنا مجموعة مش مضروبة، فممنوع تتشطب.',
      },
      {
        promptEn: 'Simplify (x − 1)(x + 4) / [(x + 4)(x − 3)] on its domain:',
        choices: ['(x − 1)/(x − 3)', '1/3', '-1/-3', '(x + 4)/(x − 3)'],
        correctIndex: 0,
        trapExplainAr: 'نشطب القوس المشترك (x + 4) بالكامل.',
      },
    ],
  },
  D1: {
    id: 'D1',
    titleEn: 'Pre-Cancel Domain Rule',
    examMarksHookEn: 'Protects 3 marks across M06, M11 & M13',
    clipId: 'rescue_D2',
    marksHookAr:
      'في الامتحان بنجيب الـ domain بعد التحليل مباشرة وقبل ما نشطب أي قوس — لأن القوس اللي اتشطب لسه بيصفّر المقام الأصلي!',
    contrastRightLatex: 'f(x) = \\frac{x(x - 3)}{(x - 3)(x + 2)} \\implies D = \\mathbb{R} \\setminus \\{3, -2\\}',
    contrastTrapLatex: 'D \\neq \\mathbb{R} \\setminus \\{-2\\} \\quad \\text{(Missed cancelled root 3!)}',
    contrastExplainAr:
      'شطب القوس (x − 3) بيبسّط الشكل بس ما بيلغيش إن x = 3 كانت ممنوعة في الدالة الأصلية.',
    speechAr:
      'بص يا آسر، الـ domain بيتكتب بعد التحليل وقبل الاختصار مباشرة. القوس اللي هتشطبه بعد كده لسه صفره ممنوع في الدومين.',
    microChecks: [
      {
        promptEn: 'What is the domain of f(x) = (x − 2) / [(x − 2)(x + 5)]?',
        choices: ['ℝ \\ {-5}', 'ℝ \\ {2, -5}', 'ℝ \\ {2}', 'ℝ'],
        correctIndex: 1,
        trapExplainAr: 'نستبعد أصفار المقام الأصلي كله قبل الشطب: 2 و -5.',
      },
      {
        promptEn: 'For (x + 3) = 0, what excluded value goes into ℝ \\ {…}?',
        choices: ['+3', '-3', '0', '1/3'],
        correctIndex: 1,
        trapExplainAr: 'x + 3 = 0 معناها x = -3 (اعكس الإشارة).',
      },
    ],
  },
  D2: {
    id: 'D2',
    titleEn: 'Division Domain Rule: Z(D1) ∪ Z(D2) ∪ Z(N2)',
    examMarksHookEn: 'Directly saves the #1 lost 0.5–1.0 mark on M13',
    clipId: 'rescue_D2',
    marksHookAr:
      'فخ القسمة الأشهر في الشهادة الإعدادية يا آسر: لما تشوف علامة ÷، الـ domain بيستبعد 3 أماكن مش اتنين: المقام الأول، المقام التاني، وبسط الكسر التاني!',
    contrastRightLatex: '\\frac{N_1}{D_1} \\div \\frac{N_2}{D_2} \\implies D = \\mathbb{R} \\setminus \\big(Z(D_1) \\cup Z(D_2) \\cup Z(N_2)\\big)',
    contrastTrapLatex: '\\text{Missing } Z(N_2) \\text{ costs 0.5m automatically!}',
    contrastExplainAr:
      'ليه بسط الكسر التاني؟ عشان لما نقلبه هينزل في المقام! فخد أصفار المقامين + بسط اللي بعد ÷ قبل ما تشطب.',
    speechAr:
      'بص يا آسر، في قسمة الكسور الجبرية بنستبعد أصفار تلات حاجات: المقام الأول، والمقام التاني، وبسط الكسر اللي بعد علامة القسمة عشان لما نقلبه هينزل تحت في المقام. دي نص درجة مضمونة في كل امتحان.',
    microChecks: [
      {
        promptEn: 'In (x + 1)/(x − 2) ÷ (x + 5)/(x − 4), which values are excluded?',
        choices: ['{2, 4}', '{2, 4, -5}', '{-1, 2, 4}', '{2, -4, 5}'],
        correctIndex: 1,
        trapExplainAr: 'المقامين (2 و 4) + بسط المقسوم عليه (-5).',
      },
      {
        promptEn: 'Why must we exclude the zeroes of the second fraction’s numerator N₂?',
        choices: [
          'Because N₂ becomes a denominator when we flip ÷ to ×',
          'Because every numerator is excluded',
          'Only if it cancels with N₁',
          'We do not exclude N₂',
        ],
        correctIndex: 0,
        trapExplainAr: 'لأنه بعد قلب الكسر التاني بينزل مقام فممنوع يساوي صفر.',
      },
    ],
  },
  G1: {
    id: 'G1',
    titleEn: 'Parallel Lines & Angle Pairs (Z & X)',
    examMarksHookEn: 'Unlocks the first 1.0 mark of M16 Similarity Proof',
    clipId: 'rescue_G2',
    marksHookAr:
      'أول ما تشوف AB ∥ DC في شكل المثلثين المتقابلين، عينك تلقط حرف Z (تبادل) وحرف X عند نقطة التقاطع E (تقابل بالرأس).',
    contrastRightLatex: 'AB \\parallel DC \\implies m(\\angle BAE) = m(\\angle DCE)\\text{ (Alternate interior)}',
    contrastTrapLatex: '\\angle BAE \\text{ and } \\angle CDE \\text{ are NOT alternate interior!}',
    contrastExplainAr:
      'حرف Z بيمشي على نفس القاطع AC (يعني A مع C)، والقاطع التاني BD (يعني B مع D).',
    speechAr:
      'بص يا آسر، لما تلاقي ضلعين متوازيين في شكل الفراشة ده، دور على حرف الزد على نفس القاطع، يعني زاوية إيه بتساوي سي بالتبادل، وزاوية إي بتساوي إي بالتقابل بالرأس.',
    microChecks: [
      {
        promptEn: 'Given AB ∥ DC and transversal AC passing through E, ∠BAE equals:',
        choices: ['∠DCE (alternate interior)', '∠CDE (alternate interior)', '∠CED (vertically opposite)', '∠ABE'],
        correctIndex: 0,
        trapExplainAr: 'القاطع AC بيربط A بـ C، فـ ∠BAE = ∠DCE بالتبادل.',
      },
      {
        promptEn: 'At intersection E of AC and BD, why does ∠AEB = ∠CED?',
        choices: ['Alternate interior angles', 'Vertically opposite angles', 'Corresponding angles', 'Right angles'],
        correctIndex: 1,
        trapExplainAr: 'حرف X عند نقطة التقاطع E يعني تقابل بالرأس (Vertically opposite).',
      },
    ],
  },
  G2: {
    id: 'G2',
    titleEn: 'AA Similarity & Exact Vertex Order',
    examMarksHookEn: 'Locks 2.0 marks in M16 Proof + M04 Ratios',
    clipId: 'rescue_G2',
    marksHookAr:
      'ترتيب حروف المثلث في سطر التشابه مش ديكور يا آسر — الترتيب ده هو اللي بيطلّعلك التناسب الصح من غير ما تغلط!',
    contrastRightLatex: '\\triangle A B E \\sim \\triangle C D E \\implies \\frac{AB}{CD} = \\frac{BE}{DE} = \\frac{AE}{CE}',
    contrastTrapLatex: '\\triangle ABE \\sim \\triangle DCE \\quad \\text{(Wrong order flips A and B!)}',
    contrastExplainAr:
      'طالما ∠A = ∠C و ∠B = ∠D و ∠E = ∠E، نرص الحروف قصاد بعض: A قصاد C، B قصاد D، E قصاد E. وبعدين ناخد أول حرفين على أول حرفين.',
    speechAr:
      'بص يا آسر، ترتيب الحروف في التشابه هو أهم سطر. رص كل زاوية قصاد الزاوية اللي بتساويها: إيه قصاد سي، وبي قصاد دي، وإي قصاد إي. ومن الترتيب ده اكتب التناسب على طول.',
    microChecks: [
      {
        promptEn: 'If ∠A = ∠C, ∠B = ∠D, and ∠E = ∠E, which similarity order is exact?',
        choices: ['△ABE ∼ △DCE', '△ABE ∼ △CDE', '△ABE ∼ △DEC', '△BAE ∼ △CDE'],
        correctIndex: 1,
        trapExplainAr: 'A↔C, B↔D, E↔E يدينا △ABE ∼ △CDE.',
      },
      {
        promptEn: 'From △ABE ∼ △CDE, which proportion is valid?',
        choices: ['AB / CD = AE / CE', 'AB / CD = CE / AE', 'AB / DE = AE / CD', 'AE / CD = AB / CE'],
        correctIndex: 0,
        trapExplainAr: 'أول حرفين على أول حرفين = أول وتالت على أول وتالت: AB/CD = AE/CE.',
      },
    ],
  },
  G3: {
    id: 'G3',
    titleEn: 'Pythagoras & Special Angles (30°, 45°, 60°)',
    examMarksHookEn: 'Locks 4 marks across M07 & M14 Right-Triangle Trig',
    clipId: 'rescue_G2',
    marksHookAr:
      '3 قيم تحفظهم صم للمثلث القائم: sin 30° = cos 60° = 1/2، sin 60° = cos 30° = √3/2، و tan 45° = 1.',
    contrastRightLatex: '\\sin \\theta = \\frac{\\text{Opposite}}{\\text{Hypotenuse}},\\quad \\cos \\theta = \\frac{\\text{Adjacent}}{\\text{Hypotenuse}}',
    contrastTrapLatex: '\\text{Hypotenuse is ALWAYS opposite the } 90^{\\circ} \\text{ angle!}',
    contrastExplainAr:
      'حدد الوتر الأول (قصاد القائمة)، وبعدين شوف الضلع المعطى مقابل ولا مجاور للزاوية.',
    speechAr:
      'بص يا آسر، في أي مثلث قائم حدد الوتر الأول لأنه قصاد الزاوية القائمة. الساين مقابل على وتر، والكوزاين مجاور على وتر، والتان مقابل على مجاور.',
    microChecks: [
      {
        promptEn: 'What is the exact value of sin 60°?',
        choices: ['1/2', '√3 / 2', '1 / √3', '√3'],
        correctIndex: 1,
        trapExplainAr: 'sin 60° = √3 / 2.',
      },
      {
        promptEn: 'If sin 30° = 10 / x, what is x?',
        choices: ['5', '20', '10√3', '15'],
        correctIndex: 1,
        trapExplainAr: '1/2 = 10/x بالمقص x = 20.',
      },
    ],
  },
  G4: {
    id: 'G4',
    titleEn: 'Slope Formula, Parallel & Perpendicular',
    examMarksHookEn: 'Locks 3 marks across M08 & M12 Straight Line',
    clipId: 'rescue_E1',
    marksHookAr:
      'الميل = فرق الصادات ÷ فرق السينات بنفس ترتيب النقطتين. للموازي نفس الميل، للعمودي اقلب واعكس الإشارة.',
    contrastRightLatex: 'm = \\frac{y_2 - y_1}{x_2 - x_1},\\quad m_{\\perp} = -\\frac{1}{m}',
    contrastTrapLatex: 'm \\neq \\frac{x_2 - x_1}{y_2 - y_1}',
    contrastExplainAr:
      'دايماً الـ y فوق والـ x تحت، ولو بدأت بـ y₂ فوق لازم تبدأ بـ x₂ تحت.',
    speechAr:
      'بص يا آسر، الميل دايماً فرق الصادات فوق على فرق السينات تحت وبنفس الترتيب. ولو الخط عمودي اقلب الكسر واعكس إشارته.',
    microChecks: [
      {
        promptEn: 'Find the slope of the line through (2, 5) and (3, 7):',
        choices: ['1/2', '2', '-2', '12/5'],
        correctIndex: 1,
        trapExplainAr: '(7 − 5) / (3 − 2) = 2 / 1 = 2.',
      },
      {
        promptEn: 'If a line has slope 3/4, what is the perpendicular slope?',
        choices: ['3/4', '-3/4', '4/3', '-4/3'],
        correctIndex: 3,
        trapExplainAr: 'اقلب الكسر واعكس الإشارة: -4/3.',
      },
    ],
  },
  S1: {
    id: 'S1',
    titleEn: 'Arithmetic Mean & Zero-Sum Deviation Check',
    examMarksHookEn: 'Guarantees 3/3 on M15 Standard Deviation',
    clipId: 'rescue_N1',
    marksHookAr:
      'المتوسط x̄ = مجموع القيم ÷ عددهم. وأحسن كاشف أخطاء في الامتحان: لازم مجموع عمود (x − x̄) يساوي صفر بالظبط!',
    contrastRightLatex: '\\bar{x} = \\frac{\\Sigma x}{n},\\quad \\Sigma(x - \\bar{x}) = 0',
    contrastTrapLatex: '\\text{If } \\Sigma(x - \\bar{x}) \\neq 0, \\text{ stop and re-check } \\bar{x}\\text{!}',
    contrastExplainAr:
      'بعد ما تملى عمود (x − x̄) اجمعه في دماغك في 3 ثواني — لو طلع صفر يبقى المتوسط والطرح صح 100%.',
    speechAr:
      'بص يا آسر، المتوسط بيساوي مجموع الأرقام على عددهم. وأحسن طريقة تتأكد بيها في الامتحان إن مجموع عمود إكس ناقص المتوسط لازم يطلع صفر بالظبط.',
    microChecks: [
      {
        promptEn: 'Find the arithmetic mean of 3, 5, 7, 9, 11:',
        choices: ['5', '7', '8', '35'],
        correctIndex: 1,
        trapExplainAr: 'المجموع 35 ÷ 5 = 7.',
      },
      {
        promptEn: 'What must the sum of the (x − x̄) column ALWAYS equal?',
        choices: ['1', 'n', '0', 'x̄'],
        correctIndex: 2,
        trapExplainAr: 'مجموع الانحرافات عن المتوسط يساوي صفر دايماً.',
      },
    ],
  },
  S2: {
    id: 'S2',
    titleEn: 'Range, Stem-and-Leaf & IQR',
    examMarksHookEn: 'Locks the fast 1 mark on M09 Statistics MCQ',
    clipId: 'rescue_N1',
    marksHookAr:
      'المدى Range = الأكبر − الأصغر، والمدى الربيعي IQR = Q₃ − Q₁. لو مطلوب Q₃ نجمع Q₁ + IQR.',
    contrastRightLatex: '\\text{Range} = \\max - \\min,\\quad \\text{IQR} = Q_3 - Q_1',
    contrastTrapLatex: 'Q_3 = Q_1 + \\text{IQR} \\quad (\\text{NOT } Q_1 - \\text{IQR!})',
    contrastExplainAr:
      'في جدول الـ Stem-and-Leaf، الـ Stem هو خانة العشرات والـ Leaf الآحاد (2 | 8 يعني 28).',
    speechAr:
      'بص يا آسر، المدى بيساوي أكبر رقم ناقص أصغر رقم، ولو في جدول الساق والأوراق اقرأ العشرات مع الآحاد. وفي المدى الربيعي، كيو تلاتة بيساوي كيو واحد زائد آي كيو آر.',
    microChecks: [
      {
        promptEn: 'If IQR = 8.5 and Q₁ = 29, what is Q₃?',
        choices: ['20.5', '37.5', '38.5', '12'],
        correctIndex: 1,
        trapExplainAr: 'Q₃ = 29 + 8.5 = 37.5.',
      },
      {
        promptEn: 'What is the range of the values 5, 9, 12, 20, 4?',
        choices: ['15', '16', '20', '4'],
        correctIndex: 1,
        trapExplainAr: 'أكبر قيمة 20 وأصغر قيمة 4، يبقى 20 − 4 = 16.',
      },
    ],
  },
};

export const PREREQ_LIST: PrereqNode[] = Object.values(PREREQ_NODES);
