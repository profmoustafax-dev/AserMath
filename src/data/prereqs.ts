import type { PrereqId, PrereqNode } from '../engine/math/types';

/**
 * Prerequisite DAG Nodes (N1–N5, E1, F1–F3, R1, D1–D2, G1–G4, S1–S2)
 * ZERO "Grade 6/7/8" or "Remedial" labels — framed strictly as Exam Tools unlocking Certificate marks!
 * v1.2: Strict English-First / Cairo Egyptian Arabic Bilingual Bridging (ZERO standalone Arabic math
 * jargon) + strict MOE KaTeX typesetting ($...$) in explanations and micro-checks.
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
      'بص على المربع الأخضر في السبورة: لما الرقم الـ Negative يكون جوه Brackets وعليه Square زي $(-4)^2$، Negative في Negative يطلع Positive $+16$ دايماً! إنما المربع الأحمر $-4^2$ من غير Brackets هو الفخ اللي بيطلع Negative على الـ Calculator. افتكر دايماً تحط Brackets حوالين أي رقم Negative.',
    speechAr:
      'بص معايا يا آسر على السبورة اللي قدامك، الأداة دي صغيرة بس بتنقذلك درجات كتير في سؤال الـ Standard Deviation وجدول الـ Quadratic. قارن بين المربع الأخضر على الشمال والمربع الأحمر على اليمين. في المربع الأخضر عندنا negative 4 جوه brackets all squared: معناها negative 4 times negative 4، و Negative في Negative بيدي Positive، فيطلع positive 16. إنما بص للمربع الأحمر: لو كتبتها على الـ Calculator من غير brackets، الـ Square بيضرب الـ 4 بس والإشارة الـ Negative تفضل بره فتطلع negative 16 وده الفخ! وكمان تحت في الصندوق الأزرق، لما تطرح رقم Negative زي a minus negative b، الإشارتين بيتقلبوا Positive. فدايماً حط brackets حوالين الرقم الـ Negative قبل ما تعمل Square!',
    microChecks: [
      {
        promptEn: 'Evaluate the squared deviation:',
        promptLatex: '(-3)^2 = \\;?',
        choices: ['$9$', '$-9$', '$-6$', '$6$'],
        correctIndex: 0,
        trapExplainAr: 'Negative في Negative يطلع Positive! $(-3) \\times (-3) = +9$، عمر الـ Square ما يطلع Negative.',
      },
      {
        promptEn: 'Simplify:',
        promptLatex: '5 - (-2) = \\;?',
        choices: ['$3$', '$7$', '$-7$', '$-3$'],
        correctIndex: 1,
        trapExplainAr: 'طرح الـ Negative بيتقلب جمع: $5 - (-2) = 5 + 2 = 7$.',
      },
    ],
  },
  N2: {
    id: 'N2',
    titleEn: 'Laws of Exponents (Power of a Power)',
    examMarksHookEn: 'Unlocks Q1 (1 mark), Q5 (1 mark), and Q10 (2 marks)',
    clipId: 'rescue_N2',
    marksHookAr: 'الأداة دي بتقفللك أسئلة الـ Exponents في Q1 و Q5 و Q10 من غير أي لخبطة بين الجمع والضرب.',
    contrastRightLatex: '(x^4)^7 = x^{4 \\times 7} = x^{28}',
    contrastTrapLatex: '(x^4)^7 \\neq x^{4+7} = x^{11}',
    contrastExplainAr:
      'بص على القوانين الأربعة في الصندوق الأزرق على السبورة: في ضرب Same Base بنجمع الـ Exponents، وفي الـ Division بنطرح الـ Exponents، إنما في Power of a Power زي $(x^4)^7$ بنضرب الـ Exponents ($4 \\times 7 = 28$)، وإوعى تقع في الفخ الأحمر وتجمعهم!',
    speechAr:
      'بص معايا يا آسر على السبورة، هنا الأربع قوانين بتوع الـ Laws of Exponents اللي بيقفلوا معاك Q1 و Q5 و Q10. في الصندوق الأزرق فوق: أول قانون في الضرب لـ Same Base نجمع الـ Exponents، تاني قانون في الـ Division نطرح الـ Exponents، وتالت قانون المهم جداً Power of a Power لما تلاقي Exponent فوق قوس جواه Exponent، نضربهم في بعض! ورابع قانون أي حاجة to the power of zero بتساوي 1 والـ Negative Exponent بينزل تحت في الـ Denominator. بص بقى على الصندوق الأحمر تحت، ده الفخ اللي ناس بتغلط فيه: x to the power of 4 all to the power of 7 بتساوي x to the power of 28 مش x to the power of 11، نضرب 4 times 7 مش نجمعهم.',
    microChecks: [
      {
        promptEn: 'Simplify:',
        promptLatex: '(a^3)^5 = \\;?',
        choices: ['$a^8$', '$a^{15}$', '$a^2$', '$a^{35}$'],
        correctIndex: 1,
        trapExplainAr: 'في الـ Power of a Power بنضرب الـ Exponents: $3 \\times 5 = 15$ مش $3 + 5$.',
      },
      {
        promptEn: 'Simplify:',
        promptLatex: '\\dfrac{x^{10}}{x^{12}} = \\;?',
        choices: ['$x^2$', '$x^{-2} = \\frac{1}{x^2}$', '$x^{22}$', '$\\frac{1}{x}$'],
        correctIndex: 1,
        trapExplainAr: 'في الـ Division نطرح الـ Exponent بتاع الـ Numerator ناقص الـ Denominator: $10 - 12 = -2$ يعني $\\frac{1}{x^2}$.',
      },
    ],
  },
  N3: {
    id: 'N3',
    titleEn: 'Cross-Multiplication & Proportions',
    examMarksHookEn: 'Unlocks final 1 mark in Q16 (Similarity), Q14 (Trig) & Q3–Q4 (MCQ)',
    clipId: 'rescue_N3',
    marksHookAr: 'الأداة دي بتظبط خطوة الـ Cross-Multiplication الأخيرة اللي بتطلعلك قيمة الضلع المجهول في Q16 و Q14.',
    contrastRightLatex: '\\dfrac{6}{4} = \\dfrac{7.5}{x} \\implies x = \\dfrac{4 \\times 7.5}{6} = 5',
    contrastTrapLatex: '\\dfrac{6}{4} = \\dfrac{7.5}{x} \\not\\Rightarrow x = 7.5 - 2',
    contrastExplainAr:
      'بص على خطوط الـ Cross-Multiplication في الصندوق الأزرق على السبورة: الرقم اللي قصاد الـ $x$ على الـ Diagonal (هنا $6$) دايماً بينزل في الـ Denominator تحت، والرقمين التانيين ($4$ و $7.5$) بيضربوا في بعض فوق! زي ما في الصندوق الأخضر: $x = \\frac{4 \\times 7.5}{6} = 5$، وإوعى تستخدم جمع أو طرح في الـ Proportion.',
    speechAr:
      'بص معايا يا آسر على السبورة، خطوة الـ Cross-Multiplication دي هي آخر خطوة في الـ Similarity والـ Trigonometry وبتجيبلك الدرجة النهائية. بص على الـ Proportion على الشمال: 6 over 4 equals 7.5 over x. بص للخطين المتقاطعين: مين الرقم اللي واقف قصاد الـ x على نفس الـ Diagonal؟ الستة! القاعدة السهلة في الصندوق الأحمر تحت: الرقم اللي قصاد المجهول x بينزل دايماً في الـ Denominator تحت، والرقمين التانيين 4 و 7.5 يضربوا في بعض في الـ Numerator فوق. وبص للصندوق الأخضر على اليمين: 4 times 7.5 equals 30، نقسم على 6 يطلع x equals 5. وإوعى أبداً تطرح أو تجمع في الـ Proportion.',
    microChecks: [
      {
        promptEn: 'Solve for $x$:',
        promptLatex: '\\dfrac{3}{5} = \\dfrac{9}{x}',
        choices: ['$11$', '$15$', '$27$', '$5.4$'],
        correctIndex: 1,
        trapExplainAr: 'اللي قصاد $x$ هو $3$ ينزل في الـ Denominator تحت، يبقى $x = \\frac{5 \\times 9}{3} = 15$.',
      },
      {
        promptEn: 'Solve for $EC$:',
        promptLatex: '\\dfrac{8}{6} = \\dfrac{12}{EC}',
        choices: ['$10$', '$9$', '$16$', '$8$'],
        correctIndex: 1,
        trapExplainAr: '$EC = \\frac{6 \\times 12}{8} = \\frac{72}{8} = 9$.',
      },
    ],
  },
  N4: {
    id: 'N4',
    titleEn: 'Square Roots & Simplifying Surds',
    examMarksHookEn: 'Secures the final 0.5 mark in Q15 (Standard Deviation) & Q14 (Pythagoras)',
    clipId: 'rescue_N4',
    marksHookAr: 'الأداة دي بتخليك تقفل آخر خطوة في الـ Standard Deviation والـ Pythagorean Theorem من غير ما تقع في فخ توزيع الـ Square Root.',
    contrastRightLatex: '\\sqrt{\\dfrac{40}{5}} = \\sqrt{8} = 2\\sqrt{2} \\approx 2.83',
    contrastTrapLatex: '\\sqrt{9 + 16} \\neq \\sqrt{9} + \\sqrt{16}',
    contrastExplainAr:
      'بص على السبورة: في الصندوق الأخضر على الشمال الـ Square Root بيتوزع على الضرب والقسمة عادي، زي $\\sqrt{\\frac{40}{5}} = \\sqrt{8} = 2\\sqrt{2}$. إنما بص للفخ الأحمر على اليمين: الـ Square Root ممنوع يتوزع على الجمع أو الطرح! لازم تجمع جوه الـ Square Root الأول: $\\sqrt{9 + 16} = \\sqrt{25} = 5$ مش $3 + 4$.',
    speechAr:
      'بص معايا يا آسر على السبورة، دي أداة الـ Square Roots اللي بتقفللك آخر نص درجة في الـ Standard Deviation والـ Pythagorean Theorem. بص فوق في الأزرق: عشان تبسط Surd زي square root of 8، بتدور على أكبر Perfect Square جواه، الـ 8 هي 4 times 2، الـ Square Root بتاع الـ 4 يطلع بره بـ 2 ويفضل الاتنين جوه، تبقى 2 square root of 2 يعني تقريباً 2.83. دلوقتي قارن بين الأخضر والأحمر تحت: في الأخضر الـ Square Root بيتوزع في الضرب والقسمة، زي square root of 40 over 5 equals square root of 8. إنما في الأحمر ده فخ ممنوع: الـ Square Root عمره ما بيتوزع على الجمع أو الطرح! يعني square root of 9 plus 16 لازم تجمع جوه الـ Square Root الأول تبقى square root of 25 وتطلع 5، مش 3 plus 4 أبداً.',
    microChecks: [
      {
        promptEn: 'Evaluate:',
        promptLatex: '\\sqrt{6^2 + 8^2} = \\;?',
        choices: ['$14$', '$10$', '$48$', '$100$'],
        correctIndex: 1,
        trapExplainAr: 'نحسب اللي جوه الـ Square Root الأول: $36 + 64 = 100$، وبعدين $\\sqrt{100} = 10$.',
      },
      {
        promptEn: 'Evaluate:',
        promptLatex: '\\sqrt{\\dfrac{36}{4}} = \\;?',
        choices: ['$9$', '$3$', '$4.5$', '$18$'],
        correctIndex: 1,
        trapExplainAr: '$\\frac{36}{4} = 9$، و $\\sqrt{9} = 3$ (إوعى تنسى تاخد الـ Square Root بعد القسمة!).',
      },
    ],
  },
  N5: {
    id: 'N5',
    titleEn: 'Prime Base Rewriting (2, 3, 5, 7)',
    examMarksHookEn: 'Core engine for Q10 (2 marks) & Q5 (1 mark)',
    clipId: 'rescue_N5',
    marksHookAr: 'الأداة دي بتخليك تشوف أي رقم كبير زي $8$ أو $16$ أو $27$ أو $81$ أو $125$ على هيئة Prime Base في ثانية.',
    contrastRightLatex: '16^{x-2} = (2^4)^{x-2} = 2^{4x-8}',
    contrastTrapLatex: '16^{x-2} \\neq 2^{4x-2}',
    contrastExplainAr:
      'بص على جدول الـ Powers في الصندوق الأزرق على السبورة: احفظ الـ Prime Powers المشهورة لـ $2$ و$3$ و$5$ ($8 = 2^3$، $16 = 2^4$، $27 = 3^3$، $81 = 3^4$، $125 = 5^3$). وبص على الصندوق الأخضر تحت: لما تضرب الـ Exponent في قوس زي $4(x - 2)$، لازم تعمل Distribute على الحدين فتطلع $2^{4x - 8}$ مش $2^{4x - 2}$!',
    speechAr:
      'بص معايا يا آسر على السبورة، جدول الـ Prime Powers اللي في الصندوق الأزرق فوق ده لازم يبقى في دماغك عشان تحل Q10 في ثواني: للـ Base 2 عندك 4 هي 2 squared، و 8 هي 2 cubed، و 16 هي 2 to the power of 4، و 64 هي 2 to the power of 6. للـ Base 3 عندك 9 هي 3 squared، و 27 هي 3 cubed، و 81 هي 3 to the power of 4. وللـ Base 5 عندك 25 هي 5 squared و 125 هي 5 cubed. ودلوقتي بص على المثال الأخضر تحت عشان ماتقعش في فخ الـ Distribution: 16 to the power of x minus 2 بنكتبها 2 to the power of 4 all to the power of x minus 2، لما تضرب 4 في x minus 2 لازم تضرب الـ 4 في الـ x وفي الـ minus 2، فتطلع 2 to the power of 4 x minus 8، إوعى تنسى تضرب الـ 4 في الـ 2!',
    microChecks: [
      {
        promptEn: 'Rewrite with base $3$:',
        promptLatex: '81 = 3^{\\;?}',
        choices: ['$3$', '$4$', '$9$', '$27$'],
        correctIndex: 1,
        trapExplainAr: '$3 \\times 3 = 9$، $\\times 3 = 27$، $\\times 3 = 81$، يعني $3^4$.',
      },
      {
        promptEn: 'Rewrite as a single power of $2$:',
        promptLatex: '8^{x+1} = \\;?',
        choices: ['$2^{3x+1}$', '$2^{3x+3}$', '$2^{x+3}$', '$2^{8x+8}$'],
        correctIndex: 1,
        trapExplainAr: '$8 = 2^3$، ولما نضرب $3$ في $(x + 1)$ نعمل Distribute على الاتنين فتبقى $2^{3x + 3}$.',
      },
    ],
  },
  E1: {
    id: 'E1',
    titleEn: 'Linear Equations & Sign-Flip Balance',
    examMarksHookEn: 'Secures final answers in Q10, Q11, Q12, and Q16',
    clipId: 'rescue_E1',
    marksHookAr: 'الأداة دي بتضمنلك إن آخر خطوة حل في Q10 و Q11 و Q12 ما تضيعش بسبب غلطة Sign Flip.',
    contrastRightLatex: '2x - 1 = 3 \\implies 2x = 3 + 1 = 4 \\implies x = 2',
    contrastTrapLatex: '2x - 1 = 3 \\not\\Rightarrow 2x = 3 - 1 = 2',
    contrastExplainAr:
      'بص على الصندوق الأزرق فوق في السبورة: لما تنقل رقم يعدي علامة الـ $=$ للناحية التانية لازم تعمل Sign Flip ($+$ يتقلب $-$، و $-$ يتقلب $+$)، يعني $2x - 1 = 3$ تبقى $2x = 3 + 1 = 4$ وبعدين نقسم على $2$ في الأخضر يطلع $x = 2$. وبص على التنبيه البرتقالي تحت: دايماً اعمل Substitute بالحل في المعادلة الأصلية عشان تتأكد في ثانيتين.',
    speechAr:
      'بص معايا يا آسر على السبورة، حل الـ Linear Equation ده هو النهاية بتاعة أغلب مسائل الامتحان. بص للمربع الأزرق فوق: عندنا 2 x minus 1 equals 3. أول ما تنقل الـ negative 1 يعدي علامة equals للناحية التانية، لازم تعمل Sign Flip وتقلبه positive 1، فتبقى 2 x equals 3 plus 1 equals 4. وبص للفخ الأحمر على اليمين: إوعى تنقله بنفس الإشارة وتعملها 3 minus 1! بعد كده في المربع الأخضر على الشمال نقسم على الـ Coefficient بتاع x اللي هو 2، يطلع x equals 2. ونصيحة من ذهب في الصندوق البرتقالي تحت: اعمل Substitute بـ 2 في المعادلة الأصلية، 2 times 2 equals 4 minus 1 equals 3، كده إنت متأكد مية في المية إن حلك صح.',
    microChecks: [
      {
        promptEn: 'Solve for $a$:',
        promptLatex: '72 - 6a = 0',
        choices: ['$a = -12$', '$a = 12$', '$a = 66$', '$a = 6$'],
        correctIndex: 1,
        trapExplainAr: 'انقل $-6a$ للناحية التانية تبقى $72 = 6a$، اقسم على $6$ يطلع $a = 12$.',
      },
      {
        promptEn: 'Solve for $c$:',
        promptLatex: '5 = 4 + c',
        choices: ['$c = 9$', '$c = 1$', '$c = -1$', '$c = 20$'],
        correctIndex: 1,
        trapExplainAr: 'انقل $4$ بـ Sign Flip: $c = 5 - 4 = 1$.',
      },
    ],
  },
  F1: {
    id: 'F1',
    titleEn: 'Greatest Common Factor (GCF) First',
    examMarksHookEn: 'Step 1 of Q13 Rational Simplification (3 marks) & Q6 Zeroes (1 mark)',
    clipId: 'rescue_F1',
    marksHookAr: 'في Q13 و Q6، استخراج الـ Greatest Common Factor (GCF) دايماً أول حاجة تبص عليها قبل أي Factoring تاني.',
    contrastRightLatex: 'x^2 + x = x(x + 1)',
    contrastTrapLatex: 'x^2 + x \\neq x(x)',
    contrastExplainAr:
      'بص على السبورة: فوق في الأزرق $2x^2 - 6x$ بنسحب $2x$ كـ GCF بره فيفضل $(x - 3)$. وبص على الصندوق البرتقالي في النص — ده الفخ المشهور: لما تسحب الـ Term كله بره كـ GCF زي $x^2 + x$، لازم يسيب مكانه $1$ جوه القوس فتبقى $x(x + 1)$ مش $x(x)$! وتحت في الأخضر: إوعى تنسى إن الـ $x$ اللي بره القوس بتدي $x = 0$ في الـ Domain.',
    speechAr:
      'بص معايا يا آسر على السبورة، دايماً قبل ما تعمل أي Factoring في Q13 بص الأول هل في Greatest Common Factor GCF ولا لأ. فوق في الأزرق عندنا 2 x squared minus 6 x، الـ 2 والـ 6 يقبلوا على 2، وعندنا x squared و x ناخد أصغر Power اللي هو x، فنسحب 2 x بره ويفضل جوه القوس x minus 3. دلوقتي بص للفخ البرتقالي في النص: في x squared plus x، لما تسحب الـ x بره، الـ Term التاني x divided by x بيدي 1 مش zero! فلازم تكتب x times x plus 1، إوعى تضيع الواحد! وأخيراً بص في الصندوق الأخضر تحت: الـ x اللي لوحدها بره القوس دي بتدينا Zero عند x equals 0، فلو كانت في الـ Denominator لازم تستبعد الـ zero من الـ Domain.',
    microChecks: [
      {
        promptEn: 'Factor completely:',
        promptLatex: '2x^2 - 6x = \\;?',
        choices: ['$2x(x - 3)$', '$2(x^2 - 3)$', '$x(2x - 6)$', '$2x(x - 6)$'],
        correctIndex: 0,
        trapExplainAr: 'اسحب أكبر Common Factor ($2$) مع $x$ فيطلع $2x(x - 3)$.',
      },
      {
        promptEn: 'Factor completely:',
        promptLatex: 'x^2 + 5x = \\;?',
        choices: ['$x(x + 5)$', '$(x + 5)(x - 5)$', '$5x(x + 1)$', '$x^2(1 + 5)$'],
        correctIndex: 0,
        trapExplainAr: 'الـ $x$ هي الـ GCF في الحدين: $x(x + 5)$.',
      },
    ],
  },
  F2: {
    id: 'F2',
    titleEn: 'Difference of Two Squares',
    examMarksHookEn: 'Unlocks fast factoring in Q13 (3 marks) & Q6 (1 mark)',
    clipId: 'rescue_F2',
    marksHookAr: 'الـ Difference of Two Squares بيظهر في كل نموذج استرشادي تقريباً في Q13 و Q6.',
    contrastRightLatex: 'x^2 - 9 = (x - 3)(x + 3)',
    contrastTrapLatex: 'x^2 + 4 \\text{ cannot be factored in } \\mathbb{R}',
    contrastExplainAr:
      'بص على السبورة: فوق في الأخضر، لو في علامة Minus بين Two Squares زي $x^2 - 9$ تفتح قوسين زي بعض واحد Minus وواحد Plus: $(x - 3)(x + 3)$. وبص للمربع الأحمر على الشمال: لو العلامة Plus زي $x^2 + 4$ ده Sum of Squares مالوش Factoring ومالوش Real Zeroes! وبص على اليمين في الأزرق: لو مقلوبة $1 - x^2$ اسحب $-1$ بره فتبقى $-(x - 1)(x + 1)$.',
    speechAr:
      'بص معايا يا آسر على السبورة، الـ Difference of Two Squares من أسرع الحاجات اللي هتقابلك في Q13. فوق في الصندوق الأخضر: لما تلاقي x squared minus رقم Perfect Square زي 9، تفتح قوسين x minus 3 و x plus 3، واحد minus وواحد plus. دلوقتي بص على الفخ الأحمر تحت على الشمال: x squared plus 4 فيها علامة plus في النص! دي Sum of Squares مالهاش Factoring في الـ Real Numbers ومالهاش Real Zeroes، فإوعى تعملها x plus 2 times x plus 2. وبص على الصندوق الأزرق على اليمين: لو جتلك مقلوبة زي 1 minus x squared، اسحب negative 1 كـ Common Factor بره تبقى negative x squared minus 1 يعني negative x minus 1 times x plus 1 عشان تعرف تعمل Cancel صح.',
    microChecks: [
      {
        promptEn: 'Factor:',
        promptLatex: 'x^2 - 16 = \\;?',
        choices: ['$(x - 4)(x + 4)$', '$(x - 4)^2$', '$(x - 8)(x + 2)$', 'Cannot factor'],
        correctIndex: 0,
        trapExplainAr: '$\\sqrt{16} = 4$، يبقى قوس Minus وقوس Plus: $(x - 4)(x + 4)$.',
      },
      {
        promptEn: 'What are the real zeroes of $x^2 + 4$?',
        promptLatex: 'x^2 + 4 = 0',
        choices: ['$\\{-2, 2\\}$', '$\\{2\\}$', '$\\varnothing$ (No real zeroes)', '$\\{0\\}$'],
        correctIndex: 2,
        trapExplainAr: 'الـ Sum of Squares $x^2 + 4$ دايماً Positive، عمره ما بيساوي $0$ في $\\mathbb{R}$ فالـ Set of Zeroes هي $\\varnothing$.',
      },
    ],
  },
  F3: {
    id: 'F3',
    titleEn: 'Trinomial Factoring x² + bx + c',
    examMarksHookEn: 'Core skill for 3-mark Q13 Rational Fraction Division',
    clipId: 'rescue_F3',
    marksHookAr: 'الـ Trinomial Factoring هو العمود الفقري لسؤال Q13 اللي عليه 3 درجات.',
    contrastRightLatex: 'x^2 - x - 6 = (x - 3)(x + 2)',
    contrastTrapLatex: 'x^2 - x - 6 \\neq (x + 3)(x - 2)',
    contrastExplainAr:
      'بص على السبورة يا آسر في المثال $x^2 - x - 6$: في الصندوق البرتقالي على الشمال بندور على رقمين الـ Product بتاعهم يساوي $c = -6$ (يعني إشاراتهم عكس بعض). وفي الصندوق الأزرق على اليمين الـ Sum بتاعهم يساوي $b = -1$، والرقم الأكبر بياخد إشارة الـ Middle Term! فالأكبر $3$ ياخد الـ Negative و $2$ ياخد الـ Positive، وتحت في الأخضر تطلع $(x - 3)(x + 2)$ ونتأكد: $-3x + 2x = -x$.',
    speechAr:
      'بص معايا يا آسر على السبورة، الـ Trinomial Factoring x squared plus b x plus c ده أساس سؤال Q13. عندنا فوق في الأزرق مثال x squared minus x minus 6. امشي معايا على الصندوقين اللي في النص: في الصندوق البرتقالي على الشمال بنبص على الـ Constant Term c اللي هو negative 6، عايزين رقمين الـ Product بتاعهم negative 6، وعشان الناتج Negative لازم الرقمين يكونوا عكس بعض في الإشارة، واحد Positive وواحد Negative. دلوقتي بص على الصندوق الأزرق على اليمين: عايزين الـ Sum بتاعهم يدينا الـ Middle Coefficient b اللي هو negative 1. القاعدة الذهبية إن الرقم الأكبر بياخد إشارة الـ Middle Term، فالـ 3 تاخد الـ Negative والـ 2 تاخد الـ Positive، فعلاً negative 3 times positive 2 equals negative 6، و negative 3 plus 2 equals negative 1. ننزل للصندوق الأخضر تحت: تبقى x minus 3 times x plus 2، وتعمل Quick Check بعينك: negative 3 x plus 2 x equals negative x، كده تمام!',
    microChecks: [
      {
        promptEn: 'Factor:',
        promptLatex: 'x^2 + 5x + 6 = \\;?',
        choices: ['$(x + 2)(x + 3)$', '$(x - 2)(x - 3)$', '$(x + 1)(x + 6)$', '$(x + 5)(x + 1)$'],
        correctIndex: 0,
        trapExplainAr: 'رقمين الـ Product بتاعهم $+6$ والـ Sum $+5$ هما $+2$ و $+3$.',
      },
      {
        promptEn: 'Factor:',
        promptLatex: 'x^2 - 3x - 10 = \\;?',
        choices: ['$(x - 5)(x + 2)$', '$(x + 5)(x - 2)$', '$(x - 10)(x + 1)$', '$(x - 5)(x - 2)$'],
        correctIndex: 0,
        trapExplainAr: 'الـ Product $-10$ (إشارات مختلفة) والـ Sum $-3$، فالكبير $5$ ياخد الـ Negative: $(x - 5)(x + 2)$.',
      },
    ],
  },
  R1: {
    id: 'R1',
    titleEn: 'Factor vs. Term Cancellation',
    examMarksHookEn: 'Prevents fatal cancellation errors in Q13 (3 marks)',
    clipId: 'rescue_R1',
    marksHookAr: 'القانون ده بيحميك من شطب Terms مجموعة مع بعضها في Q13 — ده أكبر سبب لضياع درجات الـ Rational Fractions.',
    contrastRightLatex: '\\dfrac{x(x - 2)}{(x - 2)(x + 1)} = \\dfrac{x}{x + 1}',
    contrastTrapLatex: '\\dfrac{x + 4}{x + 2} \\neq \\dfrac{4}{2} = 2',
    contrastExplainAr:
      'قارن بين الصندوق الأخضر والأحمر على السبورة: في الأخضر $(x - 2)$ مضروبة كـ Factor فوق وتحت، فمسموح نعملها Cancel وتطلع $\\frac{x}{x + 1}$. إنما في الأحمر $\\frac{x + 4}{x + 2}$ دي Terms بينهم علامة $+$، ممنوع تعمل Cancel للـ $x$ مع الـ $x$! وتحت في البرتقالي: لو القوسين مقلوبين زي $\\frac{a - x}{x - a}$ يتشطبوا ويسيبوا $-1$.',
    speechAr:
      'بص معايا يا آسر على السبورة، قارن كويس بين الصندوق الأخضر على الشمال والصندوق الأحمر على اليمين. في الأخضر فوق وتحت عندنا أقواس مضروبة في بعضها يعني Factors: x times x minus 2 over x minus 2 times x plus 1، هنا مسموح نعمل Cancel لقوس x minus 2 بالكامل مع اللي زيه تحت ويفضل x over x plus 1. إنما بص على الصندوق الأحمر: x plus 4 over x plus 2، هنا بينهم علامة plus يعني Terms مش Factors، فممنوع تماماً تعمل Cancel للـ x مع الـ x وتقول 4 over 2 equals 2! القاعدة الذهبية تحت في البرتقالي: Factor First, Cancel Second. وخليك فاكر لو قوسين عكس بعض في الطرح زي a minus x over x minus a، لما تعمل Cancel بيسيبوا negative 1.',
    microChecks: [
      {
        promptEn: 'Can you cancel $x$ in $\\frac{x + 5}{x + 2}$?',
        choices: ['Yes, leaves $\\frac{5}{2}$', 'No — $x$ is a term, not a factor', 'Yes, leaves $3$', 'Only if $x = 0$'],
        correctIndex: 1,
        trapExplainAr: 'الـ $x$ هنا Term مجموع على رقم ($+5$ و $+2$) مش Factor مضروب، فممنوع تعملها Cancel.',
      },
      {
        promptEn: 'Simplify (for $x \\neq 3$):',
        promptLatex: '\\dfrac{3 - x}{x - 3} = \\;?',
        choices: ['$1$', '$-1$', '$0$', '$x$'],
        correctIndex: 1,
        trapExplainAr: 'لما الطرح يكون مقلوب $\\frac{3 - x}{x - 3}$، الناتج بيبقى $-1$.',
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
      'بص على السبورة يا آسر: فوق في الأزرق عندنا $\\frac{(x - 2)(x + 3)}{(x - 2)(x + 1)}$. السطر الأحمر بيوقفك: اكتب الـ Domain قبل ما تعمل Cancel لـ $(x - 2)$! فيطلع الصح في الأخضر $\\mathbb{R} \\setminus \\{-1, 2\\}$. لو عملت Cancel الأول وقعت في الفخ الأحمر ونسيت الـ $2$، مع إن عند $x = 2$ الكسر الأصلي كان $\\frac{0}{0}$ يعني Undefined!',
    speechAr:
      'بص معايا يا آسر على السبورة، دي قاعدة بسيطة جداً بس بتنقذ درجة كاملة في الامتحان. فوق في الأزرق عندنا الكسر x minus 2 times x plus 3 over x minus 2 times x plus 1. بص على التحذير الأحمر اللي تحته: STOP! اكتب الـ Domain قبل ما تعمل Cancel لأي Factor! لو كتبت الـ Domain قبل الـ Cancelling هتلاقي الصندوق الأخضر صح: R minus negative 1 and 2. إنما لو استعجلت وعملت Cancel لـ x minus 2 الأول، هتقع في الفخ الأحمر على اليمين وتكتب R minus negative 1 بس وتنسى الـ 2! ليه الـ 2 لازم تفضل Excluded؟ زي ما مكتوب تحت في البرتقالي، لو عملت Substitute بـ x equals 2 في الكسر الأصلي هيطلع zero over zero يعني Undefined!',
    microChecks: [
      {
        promptEn: 'What is the domain of $f(x) = \\frac{x - 4}{(x - 4)(x + 5)}$?',
        choices: ['$\\mathbb{R} \\setminus \\{-5\\}$', '$\\mathbb{R} \\setminus \\{-5, 4\\}$', '$\\mathbb{R} \\setminus \\{4\\}$', '$\\mathbb{R}$'],
        correctIndex: 1,
        trapExplainAr: 'الـ Original Denominator فيه $(x - 4)$ و $(x + 5)$، فنستبعد $-5$ و $4$ قبل أي Cancel.',
      },
      {
        promptEn: 'What is the common domain of $\\frac{1}{x - 2}$ and $\\frac{3}{x + 7}$?',
        choices: ['$\\mathbb{R} \\setminus \\{2\\}$', '$\\mathbb{R} \\setminus \\{-7\\}$', '$\\mathbb{R} \\setminus \\{-7, 2\\}$', '$\\mathbb{R} \\setminus \\{-2, 7\\}$'],
        correctIndex: 2,
        trapExplainAr: 'الـ Common Domain بيلم الـ Zeroes بتاعة كل الـ Denominators: $2$ و $-7$.',
      },
    ],
  },
  D2: {
    id: 'D2',
    titleEn: 'Division Domain (Include Divisor Numerator!)',
    examMarksHookEn: 'Prevents the #1 lost 0.5-mark trap in Q13 Rational Division (3 marks)',
    clipId: 'rescue_D2',
    marksHookAr: 'ده أشهر فخ في سؤال Q13 (3 درجات): الـ Zeroes بتاعة الـ Divisor Numerator لازم تتشال في الـ Division!',
    contrastRightLatex: '\\text{Domain}\\left(\\dfrac{N_1}{D_1} \\div \\dfrac{N_2}{D_2}\\right) = \\mathbb{R} \\setminus (Z(D_1) \\cup Z(D_2) \\cup Z(N_2))',
    contrastTrapLatex: '\\text{Missing } Z(N_2) \\text{ loses } 0.5\\text{ mark!}',
    contrastExplainAr:
      'بص على التلات مربعات الحمرا فوق في السبورة يا آسر: لما تقسم $\\frac{N_1}{D_1} \\div \\frac{N_2}{D_2}$، امشي مع السهم البرتقالي اللي بيلف: الـ Divisor Numerator $N_2$ هينزل في الـ Denominator لما نعمل Flip! عشان كده في المربع الأحمر في النص لازم تستبعد الـ Zeroes بتاعة التلاتة: $D_1$ و $D_2$ و $N_2$! ونفس القانون بالظبط ينطبق على الـ Multiplicative Inverse (Reciprocal).',
    speechAr:
      'بص معايا يا آسر على السبورة اللي قدامك، ده أشهر فخ بيطير نص درجة في سؤال Q13 كل سنة ومش هتقع فيه تاني أبداً. بص للكسرين فوق: N1 over D1 divided by N2 over D2. عد معايا المربعات الحمرا: عندنا تلات مربعات حمرا مش اتنين! أول Denominator D1، وتاني Denominator D2، وكمان الـ Divisor Numerator N2! ليه N2 محطوط في مربع أحمر؟ امشي مع السهم البرتقالي اللي بيلف على اليمين: لما تقلب علامة الـ Division لـ Multiplication وتعمل Flip للكسر التاني، N2 بتنزل تحت في الـ Denominator! فممنوع تساوي zero. انزل للمربع الأحمر الكبير في النص: Domain equals R minus zeroes of D1, D2, AND N2. ونفس الكلام في الـ Multiplicative Inverse أو الـ Reciprocal، بتستبعد الـ Zeroes بتاعة الـ Numerator والـ Denominator مع بعض.',
    microChecks: [
      {
        promptEn: 'Find the domain of:',
        promptLatex: '\\dfrac{x + 1}{x - 2} \\div \\dfrac{x + 5}{x - 3}',
        choices: ['$\\mathbb{R} \\setminus \\{2, 3\\}$', '$\\mathbb{R} \\setminus \\{-5, 2, 3\\}$', '$\\mathbb{R} \\setminus \\{-1, 2, 3\\}$', '$\\mathbb{R} \\setminus \\{-5, -1, 2, 3\\}$'],
        correctIndex: 1,
        trapExplainAr: 'نستبعد أول Denominator ($2$)، تاني Denominator ($3$)، والـ Divisor Numerator ($-5$). الـ Numerator الأول ($-1$) مسموح عادي!',
      },
      {
        promptEn: 'Find the domain of the multiplicative inverse (reciprocal) of $\\frac{x - 2}{x + 3}$:',
        choices: ['$\\mathbb{R} \\setminus \\{-3\\}$', '$\\mathbb{R} \\setminus \\{2\\}$', '$\\mathbb{R} \\setminus \\{-3, 2\\}$', '$\\mathbb{R} \\setminus \\{-2, 3\\}$'],
        correctIndex: 2,
        trapExplainAr: 'في الـ Multiplicative Inverse (Reciprocal) بنستبعد الـ Zeroes بتاعة الـ Original Denominator ($-3$) والـ Original Numerator ($2$).',
      },
    ],
  },
  G1: {
    id: 'G1',
    titleEn: 'Parallel Lines (Z-Angles) & Vertically Opposite (X-Angles)',
    examMarksHookEn: 'Unlocks the first 1.5 marks of every Q16 Similarity Proof (3 marks)',
    clipId: 'rescue_G1',
    marksHookAr: 'الأداة دي بتديك أول درجة ونص في الـ Proof بتاع Q16 بمجرد ما تلمح حرف Z وحرف X على الرسمة.',
    contrastRightLatex: 'AB \\parallel DC \\implies \\angle BAE = \\angle DCE \\;(\\text{Alternate}) \\quad\\&\\quad \\angle AEB = \\angle CED \\;(\\text{Vert. Opp.})',
    contrastTrapLatex: '\\text{Only 1 angle pair is NOT enough for AA Similarity!}',
    contrastExplainAr:
      'بص على الشكلين اللي في السبورة يا آسر: على الشمال في الأزرق حرف Z (Alternate Interior Angles) بيظهر دايماً مع Parallel Lines، والزاويتين اللي جوه الحرف Equal. وعلى اليمين في الأخضر حرف X (Vertically Opposite Angles) عند نقطة التقاطع، الزاويتين اللي قصاد بعض Equal دايماً. اتنين Equal Angle Pairs مع بعض يدوك AA Similarity فوراً!',
    speechAr:
      'بص معايا يا آسر على الشكلين اللي قدامك على السبورة، دول المفتاح اللي بيجيبلك أول درجة ونص في الـ Proof بتاع Q16 في ثواني. بص على المربع الأزرق على الشمال: ده حرف Z، لما يكون عندك Parallel Lines زي الخطين الزرق دول وقاطعهم Transversal برتقالي، الزاويتين اللي جوه ثنيات حرف الـ Z بيكونوا Equal واسمهم Alternate Interior Angles. دلوقتي بص على المربع الأخضر على اليمين: ده حرف X، أي خطين مستقيمين يتقاطعوا في نقطة يعملوا زاويتين في وش بعض Equal دايماً واسمهم Vertically Opposite Angles. وبص للصندوق الأخضر تحت: بمجرد ما تكتب الزوجين دول باسم تلات حروف لكل زاوية زي angle BAE equals angle DCE، تكتب على طول إن المثلثين Similar بـ AA Similarity.',
    microChecks: [
      {
        promptEn: 'If $AB \\parallel DC$ and $AC$ is a transversal, $\\angle BAC$ and $\\angle DCA$ are equal because they are:',
        choices: ['Vertically opposite angles', 'Alternate interior angles', 'Complementary angles', 'Supplementary angles'],
        correctIndex: 1,
        trapExplainAr: 'الـ Parallel Lines بتعمل حرف Z يعني Alternate Interior Angles.',
      },
      {
        promptEn: 'How many pairs of equal angles are needed to prove AA Similarity?',
        choices: ['1 pair', '2 pairs', '3 sides only', '4 angles'],
        correctIndex: 1,
        trapExplainAr: 'كفاية 2 Pairs من الـ Equal Angles عشان الزاوية التالتة بتتساوى تلقائي (AA Similarity).',
      },
    ],
  },
  G2: {
    id: 'G2',
    titleEn: 'Similarity Vertex Order & Side Ratios',
    examMarksHookEn: 'Prevents the #1 Q16 trap (scrambled vertices) and unlocks final 1.5 marks',
    clipId: 'rescue_G2',
    marksHookAr: 'الـ Vertex Order في جملة الـ Similarity هو اللي بيخليك تكتب الـ Proportion صح من أول مرة من غير لخبطة.',
    contrastRightLatex: '\\triangle ABE \\sim \\triangle CDE \\implies \\dfrac{AB}{CD} = \\dfrac{BE}{DE} = \\dfrac{AE}{CE}',
    contrastTrapLatex: '\\triangle ABE \\sim \\triangle DCE \\;(\\text{Wrong! } \\angle A \\neq \\angle D)',
    contrastExplainAr:
      'بص على الأرقام 1، 2، 3 تحت حروف المثلثين في السبورة يا آسر: الحرف الأول قصاد الأول ($\\angle A = \\angle C$)، والتاني قصاد التاني ($\\angle B = \\angle D$)، والتالت قصاد التالت ($\\angle E = \\angle E$). وبص في الأخضر: تقرأ الـ Side Ratios مباشرة من الـ Vertex Order: $\\frac{AB}{CD} = \\frac{BE}{DE} = \\frac{AE}{CE}$. وإوعى تقع في الفخ الأحمر تحت وتعكس $C$ مع $D$!',
    speechAr:
      'بص معايا يا آسر على السبورة، الـ Vertex Order في جملة الـ Similarity ده سر إنك تكتب الـ Proportion صح مية في المية. بص فوق في الأزرق على الأرقام 1 و 2 و 3 تحت الحروف: triangle ABE similar to triangle CDE. ليه كتبنا A قصاد C و B قصاد D و E قصاد E؟ عشان angle A equals angle C بـ Alternate Interior Angles، و angle B equals angle D، و angle E بـ Vertically Opposite Angles. بمجرد ما تظبط الـ Vertex Order ده، بص في الصندوق الأخضر في النص: تسحب الـ Side Ratios مباشرة من الحروف من غير ما حتى تبص للرسمة! الأول والتاني على الأول والتاني AB over CD، يساوي التاني والتالت BE over DE، يساوي الأول والتالت AE over CE. إنما بص للفخ الأحمر تحت: لو كتبتها triangle DCE بالغلط، هتلاقي كل الـ Ratios اتقلبت والإجابة طلعت غلط.',
    microChecks: [
      {
        promptEn: 'If $\\triangle ABE \\sim \\triangle CDE$, which side corresponds to $AE$?',
        choices: ['$CD$', '$DE$', '$CE$', '$BE$'],
        correctIndex: 2,
        trapExplainAr: '$A$ الأول و $E$ التالت في المثلث الأول، فيناضرهم الأول والتالت في التاني: $CE$.',
      },
      {
        promptEn: 'If $\\angle A = \\angle C$, $\\angle B = \\angle D$, and $\\angle E = \\angle E$, write the valid similarity statement:',
        choices: ['$\\triangle ABE \\sim \\triangle DCE$', '$\\triangle ABE \\sim \\triangle CDE$', '$\\triangle ABE \\sim \\triangle EDC$', '$\\triangle ABE \\sim \\triangle CED$'],
        correctIndex: 1,
        trapExplainAr: '$A \\leftrightarrow C$، $B \\leftrightarrow D$، $E \\leftrightarrow E$ يعني $\\triangle ABE \\sim \\triangle CDE$ بالظبط.',
      },
    ],
  },
  G3: {
    id: 'G3',
    titleEn: 'Pythagoras & Special Angles (30°, 45°, 60°)',
    examMarksHookEn: 'Unlocks Q14 (3 marks) & Q7 (1 mark)',
    clipId: 'rescue_G3',
    marksHookAr: 'الـ Pythagorean Theorem مع جدول الـ Special Angles ($30^{\\circ}, 45^{\\circ}, 60^{\\circ}$) هما مفتاح كل أسئلة الـ Trigonometry.',
    contrastRightLatex: '\\sin 30^\\circ = \\frac{1}{2}, \\; \\cos 30^\\circ = \\frac{\\sqrt{3}}{2}, \\; \\tan 45^\\circ = 1',
    contrastTrapLatex: '\\sin 60^\\circ \\neq \\frac{1}{2}',
    contrastExplainAr:
      'بص على السبورة يا آسر: فوق في الأزرق الـ Pythagorean Theorem — لو عايز الـ Hypotenuse تجمع الـ Squares تحت الـ Square Root، ولو عايز Leg تطرح ($\\text{Hypotenuse}^2 - \\text{Leg}^2$). وتحت جدول الـ Special Angles: $\\sin 30^{\\circ} = \\frac{1}{2}$ و $\\cos 60^{\\circ} = \\frac{1}{2}$، و $\\sin 60^{\\circ} = \\frac{\\sqrt{3}}{2}$ و $\\cos 30^{\\circ} = \\frac{\\sqrt{3}}{2}$، و $\\tan 45^{\\circ} = 1$.',
    speechAr:
      'بص معايا يا آسر على السبورة، هنا حاجتين ماينفعش تدخل الامتحان من غيرهم. أول حاجة فوق في الأزرق الـ Pythagorean Theorem في الـ Right Triangle: لو عايز الـ Hypotenuse تجمع مربعي الـ Legs تحت الـ Square Root، ولو عايز Leg تطرح Hypotenuse squared minus Leg squared. تاني حاجة الجدول اللي تحت بتاع الـ Special Angles 30 و 45 و 60: sin 30 equals 1 over 2 و cos 30 equals square root of 3 over 2 و tan 30 equals 1 over square root of 3. عند 45 الاتنين sin و cos بـ 1 over square root of 2 والـ tan بواحد. وعند 60 العكس بتاع الـ 30: sin 60 equals square root of 3 over 2 و cos 60 equals 1 over 2 و tan 60 equals square root of 3. راجع الجدول ده بعينك 10 ثواني وهيخلصلك Q7 و Q14.',
    microChecks: [
      {
        promptEn: 'What is $\\sin 60^{\\circ}$?',
        choices: ['$\\frac{1}{2}$', '$\\frac{\\sqrt{3}}{2}$', '$\\frac{1}{\\sqrt{2}}$', '$\\sqrt{3}$'],
        correctIndex: 1,
        trapExplainAr: '$\\sin 60^{\\circ} = \\frac{\\sqrt{3}}{2}$ (الـ $\\frac{1}{2}$ هي $\\sin 30^{\\circ}$ و $\\cos 60^{\\circ}$).',
      },
      {
        promptEn: 'In a right triangle with hypotenuse $13$ and one leg $5$, the other leg is:',
        choices: ['$8$', '$12$', '$18$', '$10$'],
        correctIndex: 1,
        trapExplainAr: 'عايزين Leg فنطرح: $\\sqrt{13^2 - 5^2} = \\sqrt{169 - 25} = \\sqrt{144} = 12$.',
      },
    ],
  },
  G4: {
    id: 'G4',
    titleEn: 'Slope Formula & Parallel/Perpendicular Rules',
    examMarksHookEn: 'Unlocks Q12 (2 marks) & Q8 (1 mark)',
    clipId: 'rescue_G4',
    marksHookAr: 'قانون الـ Slope $m$ مع شرط الـ Parallel والـ Perpendicular Lines بيضمنولك 3 درجات في Q8 و Q12.',
    contrastRightLatex: 'm = \\dfrac{y_2 - y_1}{x_2 - x_1}, \\quad m_{\\perp} = -\\dfrac{1}{m}',
    contrastTrapLatex: 'm \\neq \\dfrac{x_2 - x_1}{y_2 - y_1}',
    contrastExplainAr:
      'بص على التلات صناديق في السبورة: فوق في الأزرق الـ Slope من نقطتين (فرق الـ $y$ في الـ Numerator فوق على فرق الـ $x$ في الـ Denominator تحت). في النص في الأخضر معادلة الخط $y = mx + c$، ولو في الـ Standard Form $ax + by + c = 0$ يبقى الـ Slope $m = \\frac{-a}{b}$. وتحت في البرتقالي لو الخطين Perpendicular تقلب الكسر وتعكس الإشارة (Negative Reciprocal)، زي $2$ تبقى $-\\frac{1}{2}$.',
    speechAr:
      'بص معايا يا آسر على السبورة، التلات قوانين دول بيغطوا كل أسئلة الـ Straight Line. فوق في الأزرق: الـ Slope m من نقطتين بيساوي y2 minus y1 فوق في الـ Numerator على x2 minus x1 تحت في الـ Denominator، دايماً الـ y فوق. في النص في الأخضر: الـ Slope-Intercept Form y equals m x plus c، ولو المعادلة في الـ Standard Form a x plus b y plus c equals 0 فالـ Slope على طول negative a over b. وأخيراً تحت في البرتقالي: لو الخطين Parallel ليهم نفس الـ Slope، ولو Perpendicular تاخد الـ Negative Reciprocal يعني تقلب الكسر وتعكس إشارته، فمثلاً لو الـ Slope 2 يبقى الـ Perpendicular Slope negative 1 over 2، بحيث حاصل ضربهم يساوي negative 1.',
    microChecks: [
      {
        promptEn: 'Slope of line through $(2, 5)$ and $(3, 7)$:',
        choices: ['$\\frac{1}{2}$', '$2$', '$-2$', '$\\frac{12}{5}$'],
        correctIndex: 1,
        trapExplainAr: '$m = \\frac{7 - 5}{3 - 2} = \\frac{2}{1} = 2$.',
      },
      {
        promptEn: 'Perpendicular slope to $m = \\frac{3}{4}$:',
        choices: ['$\\frac{3}{4}$', '$-\\frac{3}{4}$', '$\\frac{4}{3}$', '$-\\frac{4}{3}$'],
        correctIndex: 3,
        trapExplainAr: 'اعمل Flip ($\\frac{4}{3}$) و Negate يبقى $-\\frac{4}{3}$.',
      },
    ],
  },
  S1: {
    id: 'S1',
    titleEn: 'Arithmetic Mean x̄',
    examMarksHookEn: 'Step 1 of Q15 Standard Deviation (worth 0.5m directly + drives the whole table)',
    clipId: 'rescue_S1',
    marksHookAr: 'الـ Arithmetic Mean $\\bar{x}$ هو أول خطوة في Q15 وعنده Self-Check بيأكدلك إنك صح قبل ما تكمل.',
    contrastRightLatex: '\\bar{x} = \\dfrac{\\sum x}{n}, \\quad \\text{check: } \\sum(x - \\bar{x}) = 0',
    contrastTrapLatex: '\\text{Never divide by } n - 1 \\text{ in Prep 3!}',
    contrastExplainAr:
      'بص على السبورة يا آسر: فوق في الأزرق قانون الـ Mean $\\bar{x} = \\frac{\\sum x}{n}$ (مجموع القيم على عددها $n$). وبص في الصندوق الأخضر في النص على الـ Self-Check الذهبي: بعد ما تحسب عمود الـ Deviations $(x - \\bar{x})$، اجمعه في دماغك — لازم الـ Sum يطلع $0$ بالظبط! لو ماطلعش $0$ يبقى في غلطة في الـ Mean تلحقها فوراً. وتحت في البرتقالي: في الـ Frequency Table نضرب $f \\times x$ ونقسم على $\\sum f$.',
    speechAr:
      'بص معايا يا آسر على السبورة، الـ Arithmetic Mean هو أول خطوة في سؤال الـ Standard Deviation. فوق في الأزرق قانونه سهل: مجموع القيم على عددهم n، وإحنا في Prep 3 بنقسم على n بالظبط مش n minus 1. دلوقتي بص على الصندوق الأخضر في النص، دي حركة سحرية بتخليك تراجع نفسك جوه الامتحان: بعد ما تحسب عمود الـ Deviations يعني x minus x bar، اجمع الأرقام بتاعته، لازم الـ Sum يطلع zero! لو طلع مش zero تعرف فوراً إنك غلطت في الـ Mean وتصلحها قبل ما تكمل الجدول. وتحت في البرتقالي لو جالك Frequency Table فيه f، تضرب كل f times x وتقسم الـ Sum على sum of f.',
    microChecks: [
      {
        promptEn: 'Find the arithmetic mean of: $11, 9, 7, 5, 3$',
        choices: ['$5$', '$7$', '$35$', '$8$'],
        correctIndex: 1,
        trapExplainAr: 'الـ Sum $35$ على $n = 5$ قيم $= 7$.',
      },
      {
        promptEn: 'What must the sum of deviations $\\sum(x - \\bar{x})$ equal for any dataset?',
        choices: ['$1$', '$0$', '$n$', '$\\bar{x}$'],
        correctIndex: 1,
        trapExplainAr: 'مجموع الـ Deviations $\\sum(x - \\bar{x})$ دايماً يساوي $0$ — دي أحسن Self-Check في الامتحان.',
      },
    ],
  },
  S2: {
    id: 'S2',
    titleEn: 'Range, Median & Quartiles (IQR)',
    examMarksHookEn: 'Unlocks Q9 Statistics MCQ (1 mark) & Q16 IQR Variant',
    clipId: 'rescue_S2',
    marksHookAr: 'الترتيب Ascending الأول هو مفتاح الـ Median والـ Quartiles والـ IQR في Q9.',
    contrastRightLatex: '\\text{IQR} = Q_3 - Q_1, \\quad \\text{Range} = \\text{Max} - \\text{Min}',
    contrastTrapLatex: '\\text{Never find } Q_1, Q_3 \\text{ before sorting ascending!}',
    contrastExplainAr:
      'بص على السبورة يا آسر: خطوة 1 فوق في الأزرق لازم تعمل Sort Ascending من الصغير للكبير الأول! بعد الترتيب، الرقم اللي في النص هو الـ Median ($Q_2$)، واللي في نص النصف الأصغر هو الـ Lower Quartile $Q_1 = 58$، واللي في نص النصف الأكبر هو الـ Upper Quartile $Q_3 = 71$. وتحت في الأخضر: $\\text{IQR} = Q_3 - Q_1 = 71 - 58 = 13$، والـ $\\text{Range} = \\text{Max} - \\text{Min} = 73 - 57 = 16$.',
    speechAr:
      'بص معايا يا آسر على السبورة، هنا كل قوانين الـ Range والـ Quartiles في لقطة واحدة. خطوة واحد فوق في الأزرق ودي أهم خطوة: اعمل Sort Ascending من الصغير للكبير الأول! في المثال بتاعنا رتبناهم من 57 لحد 73. الرقم اللي في النص بالظبط 66 ده الـ Median. نبص على التلات أرقام اللي قبله على الشمال، اللي في نصهم 58 ده Q1 أو Lower Quartile. ونبص على التلات أرقام اللي بعده على اليمين، اللي في نصهم 71 ده Q3 أو Upper Quartile. ننزل للصندوق الأخضر تحت: الـ IQR بيساوي Q3 minus Q1 يعني 71 minus 58 equals 13، والـ Range بيساوي Max minus Min يعني 73 minus 57 equals 16.',
    microChecks: [
      {
        promptEn: 'If $\\text{IQR} = 8.5$ and $Q_1 = 29$, find $Q_3$:',
        choices: ['$20.5$', '$37.5$', '$21.5$', '$38.5$'],
        correctIndex: 1,
        trapExplainAr: '$\\text{IQR} = Q_3 - Q_1$، إذن $Q_3 = Q_1 + \\text{IQR} = 29 + 8.5 = 37.5$.',
      },
      {
        promptEn: 'Find the Range of: $14, 9, 15, 8, 12$',
        choices: ['$6$', '$7$', '$8$', '$15$'],
        correctIndex: 1,
        trapExplainAr: 'الـ Max Value $15$ والـ Min Value $8$، يبقى $\\text{Range} = 15 - 8 = 7$.',
      },
    ],
  },
};

export const PREREQ_LIST: PrereqNode[] = Object.values(PREREQ_NODES);
