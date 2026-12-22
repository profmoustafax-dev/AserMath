import type { PrereqId, PrereqNode } from '../engine/math/types';

/**
 * Prerequisite DAG Nodes (N1–N5, E1, F1–F3, R1, D1–D2, G1–G4, S1–S2)
 * ZERO "Grade 6/7/8" or "Remedial" labels — framed strictly as Exam Tools unlocking Certificate marks!
 * UPGRADE 2: Deep uncapped Cairo Arabic visual-walkthrough scripts tied to <ArchetypeWhiteboard />.
 */
export const PREREQ_NODES: Record<PrereqId, PrereqNode> = {
  N1: {
    id: 'N1',
    titleEn: 'Signed Numbers & Squaring Negatives',
    examMarksHookEn: 'Protects 3 marks in Q15 (Standard Deviation) & 3 marks in Q17 (Quadratic Table)',
    clipId: 'rescue_N1',
    marksHookAr: 'الأداة دي بتحميك من أشهر فخ في جدول الـ Standard Deviation (Q15) وجدول الـ Quadratic (Q17).',
    contrastRightLatex: '(-4)^2 = (-4)\\times(-4) = +16',
    contrastTrapLatex: '(-4)^2 \\neq -16',
    contrastExplainAr:
      'بص على المربع الأخضر في السبورة: لما الرقم السالب يكون جوه قوس وعليه تربيع زي (−4)²، السالب بيضرب في سالب ويطلع موجب +16 دايماً! إنما المربع الأحمر −4² من غير أقواس هو الفخ اللي بيطلع سالب على الآلة الحاسبة. افتكر دايماً تحط أقواس حوالين أي رقم سالب.',
    speechAr:
      'بص معايا يا آسر على السبورة اللي قدامك، الأداة دي صغيرة بس بتنقذلك درجات كتير في سؤال الـ Standard Deviation وجدول الـ Quadratic. قارن بين المربع الأخضر على الشمال والمربع الأحمر على اليمين. في المربع الأخضر عندنا سالب 4 جوه قوس الكل تربيع: (−4) squared معناها سالب 4 في سالب 4، وسالب في سالب بيدي موجب، فيطلع موجب 16. إنما بص للمربع الأحمر: لو كتبتها على الآلة من غير أقواس −4²، التربيع بيضرب الأربعة بس والسالب يفضل بره فتطلع سالب 16 وده الفخ! وكمان تحت في الصندوق الأزرق، لما تطرح رقم سالب زي a minus negative b، السالبين بيتقلبوا موجب. فدايماً حط أقواس حوالين الرقم السالب قبل ما تربع!',
    microChecks: [
      {
        promptEn: 'Evaluate the squared deviation:',
        promptLatex: '(-3)^2 = \\;?',
        choices: ['9', '-9', '-6', '6'],
        correctIndex: 0,
        trapExplainAr: 'سالب في سالب بموجب! (-3) × (-3) = +9، عمر التربيع ما يطلع سالب.',
      },
      {
        promptEn: 'Simplify:',
        promptLatex: '5 - (-2) = \\;?',
        choices: ['3', '7', '-7', '-3'],
        correctIndex: 1,
        trapExplainAr: 'طرح السالب بيتقلب جمع: 5 - (-2) = 5 + 2 = 7.',
      },
    ],
  },
  N2: {
    id: 'N2',
    titleEn: 'Laws of Exponents (Power of a Power)',
    examMarksHookEn: 'Unlocks Q1 (1 mark), Q5 (1 mark), and Q10 (2 marks)',
    clipId: 'rescue_N2',
    marksHookAr: 'الأداة دي بتقفللك أسئلة الأسس في Q1 و Q5 و Q10 من غير أي لخبطة بين الجمع والضرب.',
    contrastRightLatex: '(x^4)^7 = x^{4 \\times 7} = x^{28}',
    contrastTrapLatex: '(x^4)^7 \\neq x^{4+7} = x^{11}',
    contrastExplainAr:
      'بص على القوانين الأربعة في الصندوق الأزرق على السبورة: في ضرب نفس الأساس بنجمع الأسس، وفي القسمة بنطرح الأسس، إنما في Power of a Power يعني أس فوق قوس فيه أس زي (x⁴)⁷ بنضرب الأسس 4 × 7 = 28، وإوعى تقع في الفخ الأحمر وتجمعهم!',
    speechAr:
      'بص معايا يا آسر على السبورة، هنا الأربع قوانين بتوع الأسس اللي بيقفلوا معاك Q1 و Q5 و Q10. في الصندوق الأزرق فوق: أول قانون في الضرب لنفس الأساس نجمع الأسس، تاني قانون في القسمة نطرح الأسس، وتالت قانون المهم جداً Power of a Power لما تلاقي أس فوق قوس جواه أس، نضربهم في بعض! ورابع قانون أي حاجة power 0 بتساوي 1 والأس السالب بينزل تحت في المقام. بص بقى على الصندوق الأحمر تحت، ده الفخ اللي ناس بتغلط فيه: (x power 4) all to the power 7 بتساوي x power 28 مش x power 11، نضرب 4 في 7 مش نجمعهم.',
    microChecks: [
      {
        promptEn: 'Simplify:',
        promptLatex: '(a^3)^5 = \\;?',
        choices: ['a^8', 'a^{15}', 'a^2', 'a^{35}'],
        correctIndex: 1,
        trapExplainAr: 'أس فوق أس بنضربهم: 3 × 5 = 15 مش 3 + 5.',
      },
      {
        promptEn: 'Simplify:',
        promptLatex: '\\dfrac{x^{10}}{x^{12}} = \\;?',
        choices: ['x^2', 'x^{-2} = \\frac{1}{x^2}', 'x^{22}', '\\frac{1}{x}'],
        correctIndex: 1,
        trapExplainAr: 'في القسمة نطرح الأس اللي فوق ناقص اللي تحت: 10 - 12 = -2 يعني 1/x².',
      },
    ],
  },
  N3: {
    id: 'N3',
    titleEn: 'Cross-Multiplication & Proportions',
    examMarksHookEn: 'Unlocks final 1 mark in Q16 (Similarity), Q14 (Trig) & Q3–Q4 (MCQ)',
    clipId: 'rescue_N3',
    marksHookAr: 'الأداة دي بتظبط خطوة المقص الأخيرة اللي بتطلعلك قيمة الضلع المجهول في Q16 و Q14.',
    contrastRightLatex: '\\dfrac{6}{4} = \\dfrac{7.5}{x} \\implies x = \\dfrac{4 \\times 7.5}{6} = 5',
    contrastTrapLatex: '\\dfrac{6}{4} = \\dfrac{7.5}{x} \\not\\Rightarrow x = 7.5 - 2',
    contrastExplainAr:
      'بص على خطوط المقص في الصندوق الأزرق على السبورة: الرقم اللي قصاد الـ x على القطر (هنا 6) دايماً بينزل في المقام تحت، والرقمين التانيين (4 و 7.5) بيضربوا في بعض فوق! زي ما في الصندوق الأخضر: x = (4 × 7.5) / 6 = 5، وإوعى تستخدم جمع أو طرح في التناسب.',
    speechAr:
      'بص معايا يا آسر على السبورة، خطوة المقص Cross-Multiplication دي هي آخر خطوة في التشابه وحساب المثلثات وبتجيبلك الدرجة النهائية. بص على التناسب على الشمال: 6 over 4 equals 7.5 over x. بص للخطين المتقاطعين: مين الرقم اللي واقف قصاد الـ x على نفس القطر؟ الستة! القاعدة السهلة في الصندوق الأحمر تحت: الرقم اللي قصاد المجهول x بينزل دايماً في الـ Denominator تحت، والرقمين التانيين 4 و 7.5 يضربوا في بعض فوق. وبص للصندوق الأخضر على اليمين: 4 في 7.5 يساوي 30، نقسم على 6 يطلع x equals 5. وإوعى أبداً تطرح أو تجمع في التناسب.',
    microChecks: [
      {
        promptEn: 'Solve for x:',
        promptLatex: '\\dfrac{3}{5} = \\dfrac{9}{x}',
        choices: ['11', '15', '27', '5.4'],
        correctIndex: 1,
        trapExplainAr: 'اللي قصاد x هو 3 ينزل تحت، يبقى x = (5 × 9) / 3 = 15.',
      },
      {
        promptEn: 'Solve for EC:',
        promptLatex: '\\dfrac{8}{6} = \\dfrac{12}{EC}',
        choices: ['10', '9', '16', '8'],
        correctIndex: 1,
        trapExplainAr: 'EC = (6 × 12) / 8 = 72 / 8 = 9.',
      },
    ],
  },
  N4: {
    id: 'N4',
    titleEn: 'Square Roots & Simplifying Surds',
    examMarksHookEn: 'Secures the final 0.5 mark in Q15 (Standard Deviation) & Q14 (Pythagoras)',
    clipId: 'rescue_N4',
    marksHookAr: 'الأداة دي بتخليك تقفل آخر خطوة في الـ Standard Deviation وفيثاغورس من غير ما تقع في فخ توزيع الجذر.',
    contrastRightLatex: '\\sqrt{\\dfrac{40}{5}} = \\sqrt{8} = 2\\sqrt{2} \\approx 2.83',
    contrastTrapLatex: '\\sqrt{9 + 16} \\neq \\sqrt{9} + \\sqrt{16}',
    contrastExplainAr:
      'بص على السبورة: في الصندوق الأخضر على الشمال الجذر بيتوزع على الضرب والقسمة عادي، زي √(40/5) = √8 = 2√2. إنما بص للفخ الأحمر على اليمين: الجذر ممنوع يتوزع على الجمع أو الطرح! لازم تجمع جوه الجذر الأول: √(9 + 16) = √25 = 5 مش 3 + 4.',
    speechAr:
      'بص معايا يا آسر على السبورة، دي أداة الجذور التربيعية اللي بتقفللك آخر نص درجة في الـ Standard Deviation وفيثاغورس. بص فوق في الأزرق: عشان تبسط جذر زي root 8، بتدور على أكبر مربع كامل جواه، الـ 8 هي 4 في 2، جذر الأربعة يطلع بره بـ 2 ويفضل الاتنين جوه، تبقى 2 root 2 يعني تقريباً 2.83. دلوقتي قارن بين الأخضر والأحمر تحت: في الأخضر الجذر بيتوزع في الضرب والقسمة، زي root 40 over 5 equals root 8. إنما في الأحمر ده فخ ممنوع: الجذر عمره ما بيتوزع على الجمع أو الطرح! يعني root 9 plus 16 لازم تجمع جوه الجذر الأول تبقى root 25 وتطلع 5، مش 3 زائد 4 أبداً.',
    microChecks: [
      {
        promptEn: 'Evaluate:',
        promptLatex: '\\sqrt{6^2 + 8^2} = \\;?',
        choices: ['14', '10', '48', '100'],
        correctIndex: 1,
        trapExplainAr: 'نحسب اللي جوه الجذر الأول: 36 + 64 = 100، وبعدين جذر 100 = 10.',
      },
      {
        promptEn: 'Evaluate:',
        promptLatex: '\\sqrt{\\dfrac{36}{4}} = \\;?',
        choices: ['9', '3', '4.5', '18'],
        correctIndex: 1,
        trapExplainAr: '36 / 4 = 9، وجذر 9 = 3 (إوعى تنسى تاخد الجذر بعد القسمة!).',
      },
    ],
  },
  N5: {
    id: 'N5',
    titleEn: 'Prime Base Rewriting (2, 3, 5, 7)',
    examMarksHookEn: 'Core engine for Q10 (2 marks) & Q5 (1 mark)',
    clipId: 'rescue_N5',
    marksHookAr: 'الأداة دي بتخليك تشوف أي رقم كبير زي 8 أو 16 أو 27 أو 81 أو 125 على هيئة أساس أولي في ثانية.',
    contrastRightLatex: '16^{x-2} = (2^4)^{x-2} = 2^{4x-8}',
    contrastTrapLatex: '16^{x-2} \\neq 2^{4x-2}',
    contrastExplainAr:
      'بص على جدول القوى في الصندوق الأزرق على السبورة: احفظ القوى المشهورة للـ 2 والـ 3 والـ 5 (8=2³، 16=2⁴، 27=3³، 81=3⁴، 125=5³). وبص على الصندوق الأخضر تحت: لما تضرب الأس اللي بره في قوس زي 4(x − 2)، لازم توزعه على الحدين فتطلع 4x − 8 مش 4x − 2!',
    speechAr:
      'بص معايا يا آسر على السبورة، جدول القوى اللي في الصندوق الأزرق فوق ده لازم يبقى في دماغك عشان تحل Q10 في ثواني: للأساس 2 عندك 4 هي 2 squared، و 8 هي 2 cubed، و 16 هي 2 power 4، و 64 هي 2 power 6. للأساس 3 عندك 9 هي 3 squared، و 27 هي 3 cubed، و 81 هي 3 power 4. وللأساس 5 عندك 25 هي 5 squared و 125 هي 5 cubed. ودلوقتي بص على المثال الأخضر تحت عشان ماتقعش في فخ التوزيع: 16 to the power x minus 2 بنكتبها 2 power 4 الكل أس x minus 2، لما تضرب 4 في x minus 2 لازم تضرب الـ 4 في الـ x وفي الـ minus 2، فتطلع 2 power 4 x minus 8، إوعى تنسى تضرب الـ 4 في الـ 2!',
    microChecks: [
      {
        promptEn: 'Rewrite with base 3:',
        promptLatex: '81 = 3^{\\;?}',
        choices: ['3', '4', '9', '27'],
        correctIndex: 1,
        trapExplainAr: '3×3=9، ×3=27، ×3=81، يعني 3 أس 4.',
      },
      {
        promptEn: 'Rewrite as a single power of 2:',
        promptLatex: '8^{x+1} = \\;?',
        choices: ['2^{3x+1}', '2^{3x+3}', '2^{x+3}', '2^{8x+8}'],
        correctIndex: 1,
        trapExplainAr: '8 = 2³، ولما نضرب 3 في (x + 1) نوزعها على الاتنين فتبقى 2^(3x + 3).',
      },
    ],
  },
  E1: {
    id: 'E1',
    titleEn: 'Linear Equations & Sign-Flip Balance',
    examMarksHookEn: 'Secures final answers in Q10, Q11, Q12, and Q16',
    clipId: 'rescue_E1',
    marksHookAr: 'الأداة دي بتضمنلك إن آخر خطوة حل في Q10 و Q11 و Q12 ما تضيعش بسبب غلطة إشارة.',
    contrastRightLatex: '2x - 1 = 3 \\implies 2x = 3 + 1 = 4 \\implies x = 2',
    contrastTrapLatex: '2x - 1 = 3 \\not\\Rightarrow 2x = 3 - 1 = 2',
    contrastExplainAr:
      'بص على الصندوق الأزرق فوق في السبورة: لما تنقل رقم يعدي علامة الـ "=" للناحية التانية لازم تعكس إشارته (+ يتقلب −، و − يتقلب +)، يعني 2x − 1 = 3 تبقى 2x = 3 + 1 = 4 وبعدين نقسم على 2 في الأخضر يطلع x = 2. وبص على التنبيه البرتقالي تحت: دايماً عوض بالحل في المعادلة الأصلية عشان تتأكد في ثانيتين.',
    speechAr:
      'بص معايا يا آسر على السبورة، حل المعادلة الخطية ده هو النهاية بتاعة أغلب مسائل الامتحان. بص للمربع الأزرق فوق: عندنا 2 x minus 1 equals 3. أول ما تنقل السالب 1 يعدي علامة يساوي للناحية التانية، لازم إشارته تتقلب لموجب 1، فتبقى 2 x equals 3 plus 1 equals 4. وبص للفخ الأحمر على اليمين: إوعى تنقله بنفس الإشارة وتعملها 3 ناقص 1! بعد كده في المربع الأخضر على الشمال نقسم على معامل x اللي هو 2، يطلع x equals 2. ونصيحة من ذهب في الصندوق البرتقالي تحت: عوض بـ 2 في المعادلة الأصلية، 2 في 2 بـ 4 ناقص 1 يديك 3، كده إنت متأكد مية في المية إن حلك صح.',
    microChecks: [
      {
        promptEn: 'Solve for a:',
        promptLatex: '72 - 6a = 0',
        choices: ['a = -12', 'a = 12', 'a = 66', 'a = 6'],
        correctIndex: 1,
        trapExplainAr: 'انقل -6a للناحية التانية تبقى 72 = 6a، اقسم على 6 يطلع a = 12.',
      },
      {
        promptEn: 'Solve for c:',
        promptLatex: '5 = 4 + c',
        choices: ['c = 9', 'c = 1', 'c = -1', 'c = 20'],
        correctIndex: 1,
        trapExplainAr: 'انقل 4 بعكس الإشارة: c = 5 - 4 = 1.',
      },
    ],
  },
  F1: {
    id: 'F1',
    titleEn: 'Greatest Common Factor (GCF) First',
    examMarksHookEn: 'Step 1 of Q13 Rational Simplification (3 marks) & Q6 Zeroes (1 mark)',
    clipId: 'rescue_F1',
    marksHookAr: 'في Q13 و Q6، استخراج العامل المشترك GCF دايماً أول حاجة تبص عليها قبل أي تحليل تاني.',
    contrastRightLatex: 'x^2 + x = x(x + 1)',
    contrastTrapLatex: 'x^2 + x \\neq x(x)',
    contrastExplainAr:
      'بص على السبورة: فوق في الأزرق 2x² − 6x بنسحب 2x بره فيفضل (x − 3). وبص على الصندوق البرتقالي في النص — ده الفخ المشهور: لما تسحب الحد كله بره عامل مشترك زي x² + x، لازم يسيب مكانه 1 جوه القوس فتبقى x(x + 1) مش x(x)! وتحت في الأخضر: إوعى تنسى إن الـ x اللي بره القوس بتدي جذر x = 0 في الـ Domain.',
    speechAr:
      'بص معايا يا آسر على السبورة، دايماً قبل ما تعمل أي تحليل Factoring في Q13 بص الأول هل في عامل مشترك GCF ولا لأ. فوق في الأزرق عندنا 2 x squared minus 6 x، الاتنين والستة يقبلوا على 2، وعندنا x squared و x ناخد أصغر أس اللي هو x، فنسحب 2 x بره ويفضل جوه القوس x minus 3. دلوقتي بص للفخ البرتقالي في النص: في x squared plus x، لما تسحب الـ x بره، الحد التاني x على x بيدي 1 مش صفر! فلازم تكتب x times x plus 1، إوعى تضيع الواحد! وأخيراً بص في الصندوق الأخضر تحت: الـ x اللي لوحدها بره القوس دي بتدينا صفر عند x equals 0، فلو كانت في المقام لازم تستبعد الصفر من الـ Domain.',
    microChecks: [
      {
        promptEn: 'Factor completely:',
        promptLatex: '2x^2 - 6x = \\;?',
        choices: ['2x(x - 3)', '2(x^2 - 3)', 'x(2x - 6)', '2x(x - 6)'],
        correctIndex: 0,
        trapExplainAr: 'اسحب أكبر رقم مشترك (2) مع x فيطلع 2x(x - 3).',
      },
      {
        promptEn: 'Factor completely:',
        promptLatex: 'x^2 + 5x = \\;?',
        choices: ['x(x + 5)', '(x + 5)(x - 5)', '5x(x + 1)', 'x^2(1 + 5)'],
        correctIndex: 0,
        trapExplainAr: 'الـ x مشترك في الحدين: x(x + 5).',
      },
    ],
  },
  F2: {
    id: 'F2',
    titleEn: 'Difference of Two Squares',
    examMarksHookEn: 'Unlocks fast factoring in Q13 (3 marks) & Q6 (1 mark)',
    clipId: 'rescue_F2',
    marksHookAr: 'فرق بين مربعين بيظهر في كل نموذج استرشادي تقريباً في Q13 و Q6.',
    contrastRightLatex: 'x^2 - 9 = (x - 3)(x + 3)',
    contrastTrapLatex: 'x^2 + 4 \\text{ cannot be factored in } \\mathbb{R}',
    contrastExplainAr:
      'بص على السبورة: فوق في الأخضر، لو في علامة ناقص بين مربعين زي x² − 9 تفتح قوسين زي بعض واحد ناقص وواحد زائد: (x − 3)(x + 3). وبص للمربع الأحمر على الشمال: لو العلامة زائد زي x² + 4 ده Sum of Squares مالوش تحليل ومالوش أصفار حقيقية! وبص على اليمين في الأزرق: لو مقلوبة 1 − x² اسحب سالب بره فتبقى −(x − 1)(x + 1).',
    speechAr:
      'بص معايا يا آسر على السبورة، الفرق بين مربعين Difference of Two Squares من أسرع الحاجات اللي هتقابلك في Q13. فوق في الصندوق الأخضر: لما تلاقي x squared ناقص رقم ليه جذر زي 9، تفتح قوسين (x minus 3) و (x plus 3)، واحد ناقص وواحد زائد. دلوقتي بص على الفخ الأحمر تحت على الشمال: x squared plus 4 فيها علامة زائد في النص! دي Sum of Squares مالهاش تحليل في الأعداد الحقيقية ومالهاش أصفار، فإوعى تحللها لـ x plus 2 في x plus 2. وبص على الصندوق الأزرق على اليمين: لو جتلك مقلوبة زي 1 minus x squared، اسحب السالب عامل مشترك بره تبقى negative x squared minus 1 يعني negative x minus 1 times x plus 1 عشان تعرف تختصرها صح.',
    microChecks: [
      {
        promptEn: 'Factor:',
        promptLatex: 'x^2 - 16 = \\;?',
        choices: ['(x - 4)(x + 4)', '(x - 4)^2', '(x - 8)(x + 2)', 'Cannot factor'],
        correctIndex: 0,
        trapExplainAr: 'جذر 16 هو 4، يبقى قوس ناقص وقوس زائد: (x - 4)(x + 4).',
      },
      {
        promptEn: 'What are the real zeroes of x² + 4?',
        promptLatex: 'x^2 + 4 = 0',
        choices: ['{-2, 2}', '{2}', '∅ (No real zeroes)', '{0}'],
        correctIndex: 2,
        trapExplainAr: 'مجموع مربعين x² + 4 دايماً موجب، عمره ما بيساوي صفر في ℝ فالحل ∅.',
      },
    ],
  },
  F3: {
    id: 'F3',
    titleEn: 'Trinomial Factoring x² + bx + c',
    examMarksHookEn: 'Core skill for 3-mark Q13 Rational Fraction Division',
    clipId: 'rescue_F3',
    marksHookAr: 'تحليل المقدار الثلاثي هو العمود الفقري لسؤال Q13 اللي عليه 3 درجات.',
    contrastRightLatex: 'x^2 - x - 6 = (x - 3)(x + 2)',
    contrastTrapLatex: 'x^2 - x - 6 \\neq (x + 3)(x - 2)',
    contrastExplainAr:
      'بص على السبورة يا آسر في المثال x² − x − 6: في الصندوق البرتقالي على الشمال بندور على رقمين ضربهم يساوي الحد الأخير c = −6 (يعني إشاراتهم عكس بعض). وفي الصندوق الأزرق على اليمين مجموعهم يساوي معامل النص b = −1، والرقم الأكبر بياخد إشارة النص! فالأكبر 3 ياخد السالب و 2 ياخد الموجب، وتحت في الأخضر تطلع (x − 3)(x + 2) ونتأكد بالضرب −3x + 2x = −x.',
    speechAr:
      'بص معايا يا آسر على السبورة، تحليل المقدار الثلاثي x squared plus b x plus c ده أساس سؤال Q13. عندنا فوق في الأزرق مثال x squared minus x minus 6. امشي معايا على الصندوقين اللي في النص: في الصندوق البرتقالي على الشمال بنبص على الحد الأخير c اللي هو سالب 6، عايزين رقمين ضربهم سالب 6، وعشان الناتج سالب لازم الرقمين يكونوا عكس بعض في الإشارة، واحد موجب وواحد سالب. دلوقتي بص على الصندوق الأزرق على اليمين: عايزين مجموعهم يدينا معامل الـ x في النص اللي هو سالب 1. القاعدة الذهبية إن الرقم الأكبر بياخد إشارة النص، فالتلاتة تاخد السالب والاتنين تاخد الموجب، فعلاً سالب 3 في موجب 2 بسالب 6، وسالب 3 زائد 2 بسالب 1. ننزل للصندوق الأخضر تحت: تبقى (x minus 3)(x plus 2)، وتعمل Quick Check بعينك: سالب 3 x زائد 2 x يساوي سالب x، كده تمام!',
    microChecks: [
      {
        promptEn: 'Factor:',
        promptLatex: 'x^2 + 5x + 6 = \\;?',
        choices: ['(x + 2)(x + 3)', '(x - 2)(x - 3)', '(x + 1)(x + 6)', '(x + 5)(x + 1)'],
        correctIndex: 0,
        trapExplainAr: 'رقمين ضربهم +6 ومجموعهم +5 هما +2 و +3.',
      },
      {
        promptEn: 'Factor:',
        promptLatex: 'x^2 - 3x - 10 = \\;?',
        choices: ['(x - 5)(x + 2)', '(x + 5)(x - 2)', '(x - 10)(x + 1)', '(x - 5)(x - 2)'],
        correctIndex: 0,
        trapExplainAr: 'الضرب -10 (إشارات مختلفة) والمجموع -3، فالكبير 5 ياخد السالب: (x - 5)(x + 2).',
      },
    ],
  },
  R1: {
    id: 'R1',
    titleEn: 'Factor vs. Term Cancellation',
    examMarksHookEn: 'Prevents fatal cancellation errors in Q13 (3 marks)',
    clipId: 'rescue_R1',
    marksHookAr: 'القانون ده بيحميك من شطب حدود مجموعة مع بعضها في Q13 — ده أكبر سبب لضياع درجات الكسور.',
    contrastRightLatex: '\\dfrac{x(x - 2)}{(x - 2)(x + 1)} = \\dfrac{x}{x + 1}',
    contrastTrapLatex: '\\dfrac{x + 4}{x + 2} \\neq \\dfrac{4}{2} = 2',
    contrastExplainAr:
      'قارن بين الصندوق الأخضر والأحمر على السبورة: في الأخضر (x − 2) مضروبة في قوس فوق وتحت (Factors)، فمسموح نشطبها وتطلع x/(x+1). إنما في الأحمر x + 4 على x + 2 دي حدود بينهم علامة زائد (Terms)، ممنوع تشطب الـ x مع الـ x! وتحت في البرتقالي: لو القوسين مقلوبين زي (a − x)/(x − a) يتشطبوا ويسيبوا سالب 1.',
    speechAr:
      'بص معايا يا آسر على السبورة، قارن كويس بين الصندوق الأخضر على الشمال والصندوق الأحمر على اليمين. في الأخضر فوق وتحت عندنا أقواس مضروبة في بعضها يعني Factors: x times x minus 2 على x minus 2 times x plus 1، هنا مسموح نشطب قوس x minus 2 بالكامل مع اللي زيه تحت ويفضل x over x plus 1. إنما بص على الصندوق الأحمر: x plus 4 على x plus 2، هنا بينهم علامة زائد يعني Terms مش Factors، فممنوع تماماً تشطب الـ x مع الـ x وتقول 4 على 2 بـ 2! القاعدة الذهبية تحت في البرتقالي: حلل الأول، اشطب تاني. وخليك فاكر لو قوسين عكس بعض في الطرح زي a minus x على x minus a، لما تشطبهم بيسيبوا سالب 1.',
    microChecks: [
      {
        promptEn: 'Can you cancel x in (x + 5) / (x + 2)?',
        choices: ['Yes, leaves 5/2', 'No — x is a term, not a factor', 'Yes, leaves 3', 'Only if x = 0'],
        correctIndex: 1,
        trapExplainAr: 'الـ x مجموعة على رقم (+5 و +2) مش مضروبة، فممنوع تشطبها.',
      },
      {
        promptEn: 'Simplify (for x ≠ 3):',
        promptLatex: '\\dfrac{3 - x}{x - 3} = \\;?',
        choices: ['1', '-1', '0', 'x'],
        correctIndex: 1,
        trapExplainAr: 'لما الطرح يكون مقلوب (3 - x) / (x - 3)، الناتج بيبقى -1.',
      },
    ],
  },
  D1: {
    id: 'D1',
    titleEn: 'Pre-Cancel Domain Rule',
    examMarksHookEn: 'Secures 1 full mark in Q11 (2 marks) & Q13 (3 marks)',
    clipId: 'rescue_D1',
    marksHookAr: 'القاعدة دي بتحافظلك على درجة الـ Domain كاملة في Q11 و Q13 و Q6.',
    contrastRightLatex: '\\text{Domain BEFORE cancel: } \\mathbb{R} \\setminus \\{-1, 2\\}',
    contrastTrapLatex: '\\text{Domain AFTER cancel: } \\mathbb{R} \\setminus \\{-1\\} \\;(\\text{missing } 2!)',
    contrastExplainAr:
      'بص على السبورة يا آسر: فوق في الأزرق عندنا (x−2)(x+3) على (x−2)(x+1). السطر الأحمر بيوقفك: اكتب الـ Domain قبل ما تشطب (x − 2)! فيطلع الصح في الأخضر ℝ \\ {−1, 2}. لو شطبت الأول وقعت في الفخ الأحمر ونسيت الـ 2، مع إن عند x = 2 الكسر الأصلي كان 0/0 يعني Undefined!',
    speechAr:
      'بص معايا يا آسر على السبورة، دي قاعدة بسيطة جداً بس بتنقذ درجة كاملة في الامتحان. فوق في الأزرق عندنا الكسر (x minus 2)(x plus 3) على (x minus 2)(x plus 1). بص على التحذير الأحمر اللي تحته: STOP! اكتب الـ Domain قبل ما تشطب أي قوس! لو كتبت الـ Domain قبل الشطب هتلاقي الصندوق الأخضر صح: R minus negative 1 and 2. إنما لو استعجلت وشطبت x minus 2 الأول، هتقع في الفخ الأحمر على اليمين وتكتب R minus negative 1 بس وتنسى الاتنين! ليه الاتنين لازم تفضل مستبعدة؟ زي ما مكتوب تحت في البرتقالي، لو عوضت بـ x equals 2 في الكسر الأصلي هيطلع صفر على صفر يعني Undefined!',
    microChecks: [
      {
        promptEn: 'What is the domain of f(x) = (x - 4) / [(x - 4)(x + 5)]?',
        choices: ['ℝ \\ {-5}', 'ℝ \\ {-5, 4}', 'ℝ \\ {4}', 'ℝ'],
        correctIndex: 1,
        trapExplainAr: 'المقام الأصلي فيه (x - 4) و (x + 5)، فنستبعد -5 و 4 قبل أي شطب.',
      },
      {
        promptEn: 'What is the common domain of 1/(x - 2) and 3/(x + 7)?',
        choices: ['ℝ \\ {2}', 'ℝ \\ {-7}', 'ℝ \\ {-7, 2}', 'ℝ \\ {-2, 7}'],
        correctIndex: 2,
        trapExplainAr: 'الـ Common Domain بيلم أصفار كل المقامات: 2 و -7.',
      },
    ],
  },
  D2: {
    id: 'D2',
    titleEn: 'Division Domain (Include Divisor Numerator!)',
    examMarksHookEn: 'Prevents the #1 lost 0.5-mark trap in Q13 Rational Division (3 marks)',
    clipId: 'rescue_D2',
    marksHookAr: 'ده أشهر فخ في سؤال Q13 (3 درجات): أصفار بسط الكسر التاني لازم تتشال في القسمة!',
    contrastRightLatex: '\\text{Domain}\\left(\\dfrac{N_1}{D_1} \\div \\dfrac{N_2}{D_2}\\right) = \\mathbb{R} \\setminus (Z(D_1) \\cup Z(D_2) \\cup Z(N_2))',
    contrastTrapLatex: '\\text{Missing } Z(N_2) \\text{ loses } 0.5\\text{ mark!}',
    contrastExplainAr:
      'بص على التلات مربعات الحمرا فوق في السبورة يا آسر: لما تقسم N₁/D₁ ÷ N₂/D₂، امشي مع السهم البرتقالي اللي بيلف: بسط الكسر التاني N₂ هينزل في المقام لما تقلب القسمة لضرب! عشان كده في المربع الأحمر في النص لازم تستبعد أصفار التلاتة: D₁ و D₂ و N₂! ونفس القانون بالظبط ينطبق على الـ Multiplicative Inverse.',
    speechAr:
      'بص معايا يا آسر على السبورة اللي قدامك، ده أشهر فخ بيطير نص درجة في سؤال Q13 كل سنة ومش هتقع فيه تاني أبداً. بص للكسرين فوق: N1 over D1 divided by N2 over D2. عد معايا المربعات الحمرا: عندنا تلات مربعات حمرا مش اتنين! المقام الأول D1، والمقام التاني D2، وكمان بسط الكسر التاني N2! ليه N2 محطوط في مربع أحمر؟ امشي مع السهم البرتقالي اللي بيلف على اليمين: لما تقلب علامة القسمة لضرب، الكسر التاني بيتقلب فـ N2 بتنزل تحت في المقام! فممنوع تساوي صفر. انزل للمربع الأحمر الكبير في النص: Domain equals R minus zeroes of D1, D2, AND N2. ونفس الكلام في الـ Multiplicative Inverse، بتستبعد أصفار البسط والمقام مع بعض.',
    microChecks: [
      {
        promptEn: 'Find the domain of:',
        promptLatex: '\\dfrac{x + 1}{x - 2} \\div \\dfrac{x + 5}{x - 3}',
        choices: ['ℝ \\ {2, 3}', 'ℝ \\ {-5, 2, 3}', 'ℝ \\ {-1, 2, 3}', 'ℝ \\ {-5, -1, 2, 3}'],
        correctIndex: 1,
        trapExplainAr: 'نستبعد المقام الأول (2)، المقام التاني (3)، وبسط الكسر التاني (-5). بسط الأول (-1) مسموح عادي!',
      },
      {
        promptEn: 'Find the domain of the multiplicative inverse (reciprocal) of (x - 2)/(x + 3):',
        choices: ['ℝ \\ {-3}', 'ℝ \\ {2}', 'ℝ \\ {-3, 2}', 'ℝ \\ {-2, 3}'],
        correctIndex: 2,
        trapExplainAr: 'في المعكوس الضربي بنستبعد أصفار المقام الأصلي (-3) وأصفار البسط الأصلي (2).',
      },
    ],
  },
  G1: {
    id: 'G1',
    titleEn: 'Parallel Lines (Z-Angles) & Vertically Opposite (X-Angles)',
    examMarksHookEn: 'Unlocks the first 1.5 marks of every Q16 Similarity Proof (3 marks)',
    clipId: 'rescue_G1',
    marksHookAr: 'الأداة دي بتديك أول درجة ونص في برهان Q16 بمجرد ما تلمح حرف Z وحرف X على الرسمة.',
    contrastRightLatex: 'AB \\parallel DC \\implies \\angle BAE = \\angle DCE \\;(\\text{Alternate}) \\quad\\&\\quad \\angle AEB = \\angle CED \\;(\\text{Vert. Opp.})',
    contrastTrapLatex: '\\text{Only 1 angle pair is NOT enough for AA Similarity!}',
    contrastExplainAr:
      'بص على الشكلين اللي في السبورة يا آسر: على الشمال في الأزرق حرف Z (Alternate Interior Angles) بيظهر دايماً مع خطين متوازيين، والزاويتين اللي جوه الحرف متساويين. وعلى اليمين في الأخضر حرف X (Vertically Opposite Angles) عند نقطة التقاطع، الزاويتين اللي قصاد بعض متساويين دايماً. اتنين أزواج زوايا مع بعض يدوك AA Similarity فوراً!',
    speechAr:
      'بص معايا يا آسر على الشكلين اللي قدامك على السبورة، دول المفتاح اللي بيجيبلك أول درجة ونص في برهان Q16 في ثواني. بص على المربع الأزرق على الشمال: ده حرف Z، لما يكون عندك خطين متوازيين زي الخطين الزرق دول وقاطعهم خط مايل برتقالي، الزاويتين اللي جوه ثنيات حرف الـ Z متساويين واسمهم Alternate Interior Angles. دلوقتي بص على المربع الأخضر على اليمين: ده حرف X، أي خطين مستقيمين يتقاطعوا في نقطة يعملوا زاويتين في وش بعض متساويين دايماً واسمهم Vertically Opposite Angles. وبص للصندوق الأخضر تحت: بمجرد ما تكتب الزوجين دول باسم تلات حروف لكل زاوية زي angle BAE equals angle DCE، تكتب على طول إن المثلثين متشابهين بـ AA Similarity.',
    microChecks: [
      {
        promptEn: 'If AB ∥ DC and AC is a transversal, ∠BAC and ∠DCA are equal because they are:',
        choices: ['Vertically opposite angles', 'Alternate interior angles', 'Complementary angles', 'Supplementary angles'],
        correctIndex: 1,
        trapExplainAr: 'التوازي بيعمل حرف Z يعني Alternate interior angles.',
      },
      {
        promptEn: 'How many pairs of equal angles are needed to prove AA Similarity?',
        choices: ['1 pair', '2 pairs', '3 sides only', '4 angles'],
        correctIndex: 1,
        trapExplainAr: 'كفاية زوجين بس من الزوايا المتساوية عشان التالتة بتتساوى تلقائي (AA).',
      },
    ],
  },
  G2: {
    id: 'G2',
    titleEn: 'Similarity Vertex Order & Side Ratios',
    examMarksHookEn: 'Prevents the #1 Q16 trap (scrambled vertices) and unlocks final 1.5 marks',
    clipId: 'rescue_G2',
    marksHookAr: 'ترتيب حروف المثلثين في جملة التشابه هو اللي بيخليك تكتب التناسب صح من أول مرة من غير لخبطة.',
    contrastRightLatex: '\\triangle ABE \\sim \\triangle CDE \\implies \\dfrac{AB}{CD} = \\dfrac{BE}{DE} = \\dfrac{AE}{CE}',
    contrastTrapLatex: '\\triangle ABE \\sim \\triangle DCE \\;(\\text{Wrong! } \\angle A \\neq \\angle D)',
    contrastExplainAr:
      'بص على الأرقام 1، 2، 3 تحت حروف المثلثين في السبورة يا آسر: الحرف الأول قصاد الأول (∠A = ∠C)، والتاني قصاد التاني (∠B = ∠D)، والتالت قصاد التالت (∠E = ∠E). وبص في الأخضر: تقرأ النسب مباشرة من الترتيب AB/CD = BE/DE = AE/CE. وإوعى تقع في الفخ الأحمر تحت وتعكس C مع D!',
    speechAr:
      'بص معايا يا آسر على السبورة، ترتيب الحروف في جملة التشابه ده سر إنك تكتب التناسب صح مية في المية. بص فوق في الأزرق على الأرقام 1 و 2 و 3 تحت الحروف: triangle ABE similar to triangle CDE. ليه كتبنا A قصاد C و B قصاد D و E قصاد E؟ عشان زاوية A بتساوي C بالتبادل، وزاوية B بتساوي D، وزاوية E بالتقابل بالرأس. بمجرد ما تظبط الترتيب ده، بص في الصندوق الأخضر في النص: تسحب النسب مباشرة من الحروف من غير ما حتى تبص للرسمة! الأول والتاني على الأول والتاني AB over CD، يساوي التاني والتالت BE over DE، يساوي الأول والتالت AE over CE. إنما بص للفخ الأحمر تحت: لو كتبتها triangle DCE بالغلط، هتلاقي كل النسب اتقلبت والإجابة طلعت غلط.',
    microChecks: [
      {
        promptEn: 'If △ABE ∼ △CDE, which side corresponds to AE?',
        choices: ['CD', 'DE', 'CE', 'BE'],
        correctIndex: 2,
        trapExplainAr: 'A الأول و E التالت في المثلث الأول، فيناضرهم الأول والتالت في التاني: CE.',
      },
      {
        promptEn: 'If ∠A = ∠C, ∠B = ∠D, and ∠E = ∠E, write the valid similarity statement:',
        choices: ['△ABE ∼ △DCE', '△ABE ∼ △CDE', '△ABE ∼ △EDC', '△ABE ∼ △CED'],
        correctIndex: 1,
        trapExplainAr: 'A↔C، B↔D، E↔E يعني △ABE ∼ △CDE بالظبط.',
      },
    ],
  },
  G3: {
    id: 'G3',
    titleEn: 'Pythagoras & Special Angles (30°, 45°, 60°)',
    examMarksHookEn: 'Unlocks Q14 (3 marks) & Q7 (1 mark)',
    clipId: 'rescue_G3',
    marksHookAr: 'فيثاغورس مع جدول زوايا 30 و 45 و 60 هما مفتاح كل أسئلة حساب المثلثات.',
    contrastRightLatex: '\\sin 30^\\circ = \\frac{1}{2}, \\; \\cos 30^\\circ = \\frac{\\sqrt{3}}{2}, \\; \\tan 45^\\circ = 1',
    contrastTrapLatex: '\\sin 60^\\circ \\neq \\frac{1}{2}',
    contrastExplainAr:
      'بص على السبورة يا آسر: فوق في الأزرق فيثاغورس — لو عايز الوتر Hypotenuse تجمع المربعين، ولو عايز ضلع قائم تطرح (الوتر تربيع ناقص الضلع تربيع). وتحت جدول الزوايا الخاصة: sin 30° = 1/2 و cos 60° = 1/2، و sin 60° = √3/2 و cos 30° = √3/2، و tan 45° = 1.',
    speechAr:
      'بص معايا يا آسر على السبورة، هنا حاجتين ماينفعش تدخل الامتحان من غيرهم. أول حاجة فوق في الأزرق فيثاغورس في المثلث القائم: لو عايز الوتر Hypotenuse تجمع مربعي الضلعين تحت الجذر، ولو عايز ضلع قائم تطرح الوتر تربيع ناقص الضلع التاني تربيع. تاني حاجة الجدول اللي تحت بتاع الزوايا الخاصة 30 و 45 و 60: sin 30 بنص و cos 30 بـ root 3 over 2 و tan 30 بـ 1 over root 3. عند 45 الاتنين sin و cos بـ 1 over root 2 والـ tan بواحد. وعند 60 العكس بتاع الـ 30: sin 60 بـ root 3 over 2 و cos 60 بنص و tan 60 بـ root 3. راجع الجدول ده بعينك 10 ثواني وهيخلصلك Q7 و Q14.',
    microChecks: [
      {
        promptEn: 'What is sin 60°?',
        choices: ['1/2', '√3/2', '1/√2', '√3'],
        correctIndex: 1,
        trapExplainAr: 'sin 60° = √3/2 (الـ 1/2 هي sin 30° و cos 60°).',
      },
      {
        promptEn: 'In a right triangle with hypotenuse 13 and one leg 5, the other leg is:',
        choices: ['8', '12', '18', '10'],
        correctIndex: 1,
        trapExplainAr: 'عايزين ضلع قائم فنطرح: √(13² - 5²) = √(169 - 25) = √144 = 12.',
      },
    ],
  },
  G4: {
    id: 'G4',
    titleEn: 'Slope Formula & Parallel/Perpendicular Rules',
    examMarksHookEn: 'Unlocks Q12 (2 marks) & Q8 (1 mark)',
    clipId: 'rescue_G4',
    marksHookAr: 'قانون الميل m مع شرط التوازي والتعامد بيضمنولك 3 درجات في Q8 و Q12.',
    contrastRightLatex: 'm = \\dfrac{y_2 - y_1}{x_2 - x_1}, \\quad m_{\\perp} = -\\dfrac{1}{m}',
    contrastTrapLatex: 'm \\neq \\dfrac{x_2 - x_1}{y_2 - y_1}',
    contrastExplainAr:
      'بص على التلات صناديق في السبورة: فوق في الأزرق الميل من نقطتين (فرق الـ y فوق على فرق الـ x تحت). في النص في الأخضر معادلة الخط y = mx + c، ولو الصورة ax + by + c = 0 يبقى الميل −a/b. وتحت في البرتقالي لو الخطين متعامدين تقلب الكسر وتعكس الإشارة، زي 2 تتقلب وتتعكس تبقى −1/2.',
    speechAr:
      'بص معايا يا آسر على السبورة، التلات قوانين دول بيغطوا كل أسئلة الخط المستقيم. فوق في الأزرق: الميل m من نقطتين بيساوي y2 minus y1 فوق على x2 minus x1 تحت، دايماً الـ y فوق. في النص في الأخضر: معادلة الخط y equals m x plus c، ولو المعادلة a x plus b y plus c equals 0 فالميل على طول negative a over b. وأخيراً تحت في البرتقالي: لو الخطين متوازيين نفس الميل، ولو متعامدين Perpendicular تقلب الكسر وتعكس إشارته، فمثلاً لو الميل 2 يبقى العمودي عليه سالب 1 على 2، بحيث حاصل ضربهم يساوي سالب 1.',
    microChecks: [
      {
        promptEn: 'Slope of line through (2, 5) and (3, 7):',
        choices: ['1/2', '2', '-2', '12/5'],
        correctIndex: 1,
        trapExplainAr: 'm = (7 - 5)/(3 - 2) = 2/1 = 2.',
      },
      {
        promptEn: 'Perpendicular slope to m = 3/4:',
        choices: ['3/4', '-3/4', '4/3', '-4/3'],
        correctIndex: 3,
        trapExplainAr: 'اقلب الكسر (4/3) واعكس الإشارة يبقى -4/3.',
      },
    ],
  },
  S1: {
    id: 'S1',
    titleEn: 'Arithmetic Mean x̄',
    examMarksHookEn: 'Step 1 of Q15 Standard Deviation (worth 0.5m directly + drives the whole table)',
    clipId: 'rescue_S1',
    marksHookAr: 'المتوسط الحسابي x̄ هو أول خطوة في Q15 وعنده طريقة مراجعة ذاتية بتأكدلك إنك صح قبل ما تكمل.',
    contrastRightLatex: '\\bar{x} = \\dfrac{\\sum x}{n}, \\quad \\text{check: } \\sum(x - \\bar{x}) = 0',
    contrastTrapLatex: '\\text{Never divide by } n - 1 \\text{ in Prep 3!}',
    contrastExplainAr:
      'بص على السبورة يا آسر: فوق في الأزرق قانون الـ Mean هو مجموع القيم على عددها n. وبص في الصندوق الأخضر في النص على حركة المراجعة الذهبية: بعد ما تحسب عمود (x − x̄)، اجمعه في دماغك — لازم المجموع يطلع صفر بالظبط! لو ماطلعش صفر يبقى في غلطة في الـ Mean تلحقها فوراً. وتحت في البرتقالي: في الجدول التكراري نضرب f×x ونقسم على Σf.',
    speechAr:
      'بص معايا يا آسر على السبورة، الـ Arithmetic Mean هو أول خطوة في سؤال الـ Standard Deviation. فوق في الأزرق قانونه سهل: مجموع القيم على عددهم n، وإحنا في تالتة إعدادي بنقسم على n بالظبط مش n ناقص 1. دلوقتي بص على الصندوق الأخضر في النص، دي حركة سحرية بتخليك تراجع نفسك جوه الامتحان: بعد ما تحسب عمود x minus x bar، اجمع الأرقام بتاعته، لازم المجموع يطلع صفر! لو طلع مش صفر تعرف فوراً إنك غلطت في الـ Mean وتصلحها قبل ما تكمل الجدول. وتحت في البرتقالي لو جالك جدول تكراري فيه f، تضرب كل f في x وتقسم المجموع على مجموع التكرارات sum of f.',
    microChecks: [
      {
        promptEn: 'Find the arithmetic mean of: 11, 9, 7, 5, 3',
        choices: ['5', '7', '35', '8'],
        correctIndex: 1,
        trapExplainAr: 'المجموع 35 على 5 قيم = 7.',
      },
      {
        promptEn: 'What must the sum of deviations Σ(x − x̄) equal for any dataset?',
        choices: ['1', '0', 'n', 'x̄'],
        correctIndex: 1,
        trapExplainAr: 'مجموع الانحرافات (x - x̄) دايماً يساوي 0 — دي أحسن مراجعة سريعة في الامتحان.',
      },
    ],
  },
  S2: {
    id: 'S2',
    titleEn: 'Range, Median & Quartiles (IQR)',
    examMarksHookEn: 'Unlocks Q9 Statistics MCQ (1 mark) & Q16 IQR Variant',
    clipId: 'rescue_S2',
    marksHookAr: 'الترتيب التصاعدي الأول هو مفتاح الـ Median والـ Quartiles والـ IQR في Q9.',
    contrastRightLatex: '\\text{IQR} = Q_3 - Q_1, \\quad \\text{Range} = \\text{Max} - \\text{Min}',
    contrastTrapLatex: '\\text{Never find } Q_1, Q_3 \\text{ before sorting ascending!}',
    contrastExplainAr:
      'بص على السبورة يا آسر: خطوة 1 فوق في الأزرق لازم ترتب الأرقام من الصغير للكبير الأول! بعد الترتيب، الرقم اللي في النص هو Median (Q₂)، واللي في نص النصف الأصغر هو Q₁ = 58، واللي في نص النصف الأكبر هو Q₃ = 71. وتحت في الأخضر: IQR = Q₃ − Q₁ = 71 − 58 = 13، والـ Range = Max − Min = 73 − 57 = 16.',
    speechAr:
      'بص معايا يا آسر على السبورة، هنا كل قوانين الـ Range والـ Quartiles في لقطة واحدة. خطوة واحد فوق في الأزرق ودي أهم خطوة: رتب الأرقام تصاعدي من الصغير للكبير الأول! في المثال بتاعنا رتبناهم من 57 لحد 73. الرقم اللي في النص بالظبط 66 ده الـ Median. نبص على التلات أرقام اللي قبله على الشمال، اللي في نصهم 58 ده Q1 أو Lower Quartile. ونبص على التلات أرقام اللي بعده على اليمين، اللي في نصهم 71 ده Q3 أو Upper Quartile. ننزل للصندوق الأخضر تحت: الـ IQR بيساوي Q3 ناقص Q1 يعني 71 ناقص 58 يساوي 13، والـ Range بيساوي أكبر رقم ناقص أصغر رقم 73 ناقص 57 يساوي 16.',
    microChecks: [
      {
        promptEn: 'If IQR = 8.5 and Q₁ = 29, find Q₃:',
        choices: ['20.5', '37.5', '21.5', '38.5'],
        correctIndex: 1,
        trapExplainAr: 'IQR = Q₃ - Q₁، إذن Q₃ = Q₁ + IQR = 29 + 8.5 = 37.5.',
      },
      {
        promptEn: 'Find the Range of: 14, 9, 15, 8, 12',
        choices: ['6', '7', '8', '15'],
        correctIndex: 1,
        trapExplainAr: 'أكبر قيمة 15 وأصغر قيمة 8، يبقى Range = 15 - 8 = 7.',
      },
    ],
  },
};

export const PREREQ_LIST: PrereqNode[] = Object.values(PREREQ_NODES);
