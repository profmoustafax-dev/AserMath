import type { ArchetypeId, ArchetypeMeta } from '../engine/math/types';

/**
 * Complete 17-Archetype Prep 3 Math Blueprint (Term 1 · 30 Certificate Marks)
 * Extracted directly from Official Guiding Models 1–14 (2026–2027).
 * - Group 1 MCQ: M01–M09 (9 × 1 = 9 marks)
 * - Group 2A Short Solve: M10–M12 (3 × 2 = 6 marks)
 * - Group 2B Heavy Multi-Step: M13–M17 (5 × 3 = 15 marks) -> 70% Written!
 *
 * UPGRADE 2: Uncapped deep masculine Cairo Egyptian Arabic tutor walkthroughs
 * tied visually to every colored box, arrow, and English term on <ArchetypeWhiteboard />.
 */
export const ARCHETYPES: Record<ArchetypeId, ArchetypeMeta> = {
  M15: {
    id: 'M15',
    questionNumber: 'Q15',
    group: 'G2B_HEAVY',
    titleEn: 'Standard Deviation Table & Calculation',
    shortLabel: 'Standard Deviation',
    maxMarks: 3,
    appearProb: 1.0,
    estHoursToMastery: 0.35,
    prereqIds: ['S1', 'N1', 'N4'],
    encompassingWeights: { S1: 0.8, N1: 0.7, N4: 0.6 },
    briefingClipId: 'brief_M15',
    briefingAr:
      'بص معايا يا آسر على السبورة اللي قدامك — سؤال الـ Standard Deviation مضمون بتلات درجات كاملين. أول خطوة فوق في المستطيل الأزرق نحسب الـ Mean x̄: نجمع القيم ونقسم على عددهم، في المثال بتاعنا مجموع 11 و9 و7 و5 و3 يساوي 35 على 5 يبقى x̄ بيساوي 7. تاني خطوة الجدول من تلات أعمدة: عمود x، وعمود x minus x̄، وعمود (x minus x̄)² — وبص على التنبيه البرتقالي على اليمين، ده الفخ الوحيد: أي رقم سالب لما يتربّع لازم يطلع موجب! يعني (−4)² بـ +16 مش −16. أخيراً بص تحت في الأخضر: نجمع العمود التالت طلع 40، نقسمه على n اللي هي 5 يطلع 8، وناخد الجذر التربيعي σ = √8 ≈ 2.83، وإوعى تنسى الجذر!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة اللي قدامك، سؤال الـ Standard Deviation ده مضمون بتلات درجات كاملين في الامتحان. يلا نمشي عليه خطوة خطوة. أول حاجة فوق في المستطيل الأزرق بنحسب الـ Mean أو x bar، بنجمع كل القيم ونقسمهم على عددهم n. في المثال اللي على السبورة عندنا 11 و9 و7 و5 و3، مجموعهم 35 على 5 يدينا Mean بيساوي 7. تاني خطوة بننزل للجدول اللي من تلات أعمدة: العمود الأول x، العمود التاني x minus x bar، والعمود التالت x minus x bar squared. بص بقى على الصندوق البرتقالي اللي مكتوب عليه Sign Trap على اليمين، ده أشهر فخ في الامتحان: عند القيمة 3، لما نطرح 3 ناقص 7 يدينا سالب 4، ولما نربّع سالب 4 لازم تحط أقواس، فسالب 4 تربيع يدينا موجب 16 مش سالب 16 أبداً، يعني كل أرقام العمود التالت لازم تكون موجبة أو صفر. وفي الآخر بص على الصندوق الأخضر تحت: نجمع العمود التالت كله يطلع 40، نقسم 40 على عدد القيم 5 يطلع 8، وآخر حركة تاخد الـ square root عشان تجيب sigma تطلع root 8 يعني تقريباً 2.83، إوعى تنسى الجذر!',
    examEnglishTerms: ['Arithmetic mean (x̄)', 'Deviation (x − x̄)', 'Standard deviation (σ)'],
    firstMoveOptions: [
      { id: 'mean', labelEn: 'Calculate the arithmetic mean x̄ first', isCorrect: true },
      { id: 'sqrt', labelEn: 'Take the square root of the raw values directly', isCorrect: false },
    ],
  },
  M11: {
    id: 'M11',
    questionNumber: 'Q11',
    group: 'G2A_SHORT',
    titleEn: 'Domain & Unknown Constant in Denominator',
    shortLabel: 'Domain Constant',
    maxMarks: 2,
    appearProb: 0.95,
    estHoursToMastery: 0.30,
    prereqIds: ['D1', 'E1'],
    encompassingWeights: { D1: 0.8, E1: 0.6 },
    briefingClipId: 'brief_M11',
    briefingAr:
      'بص معايا يا آسر على السبورة اللي قدامك. الكسر اللي فوق ده ليه جزئين: اللي فوق اسمه Numerator (x + 6) ومالناش دعوة بيه في الـ Domain، واللي تحت جوه المربع الأحمر اسمه Denominator (x² − ax + 36). ليه حاطينه في مربع أحمر وكاتبين عليه = 0 → Undefined؟ عشان في الرياضة ممنوع نقسم على صفر! فلما السؤال يقولك فوق في الأزرق إن الـ Domain = ℝ \\ {6}، معناها إن الرقم 6 هو اللي بيخلي المقام بصفر! امشي مع السهم الأزرق من Domain = ℝ \\ {6} لحد المربع الأحمر: نعمل Substitute x = 6 في المقام بس، ونساويه بصفر. بص تحت في الصندوق الأخضر: (6)² − a(6) + 36 = 0، يعني 36 − 6a + 36 = 0، يبقى 72 = 6a، نقسم على 6 يطلع a = 12 ومضمونلك الدرجتين!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة اللي قدامك عشان تفهم سؤال الـ Domain ده من الجذر وماتغلطش فيه أبداً. الكسر اللي قدامنا f of x بيساوي x plus 6 على x squared minus a x plus 36. ركّز في الفرق بين فوق وتحت: اللي فوق ده اسمه Numerator، وده مالوش أي علاقة بالـ Domain، بص على التنبيه البرتقالي فوق، إوعى تستخدم البسط. إنما اللي تحت جوه المربع الأحمر اسمه Denominator، وليه محوطينه بأحمر وكاتبين جنبه equals zero means Undefined؟ عشان القسمة على صفر ممنوعة في الرياضة وبتخلي الدالة Undefined. فلما يديك فوق في المربع الأزرق إن الـ Domain بيساوي R minus 6، ده معناه إن x equals 6 هو الرقم الممنوع اللي لو عوضت بيه في الـ Denominator هيخليه يساوي صفر. امشي بعينك مع السهم الأزرق اللي نازل من الـ Domain وداخل جوه المربع الأحمر ومكتوب عليه Substitute x equals 6. نعوض بـ 6 مكان كل x في المقام ونساويه بصفر، بص على الصندوق الأخضر تحت: 6 squared minus a times 6 plus 36 equals 0. يعني 36 ناقص 6 a زائد 36 بيساوي صفر، نجمع 36 و36 يبقوا 72، نودي 6 a الناحية التانية بالموجب تبقى 72 بتساوي 6 a، نقسم على 6 يطلع a equals 12. خطوتين بس ودرجتين مضمونين في جيبك.',
    examEnglishTerms: ['Domain', 'Numerator', 'Denominator', 'Undefined', 'Substitute'],
    firstMoveOptions: [
      { id: 'sub-den', labelEn: 'Substitute the excluded x-value into the denominator and set it to 0', isCorrect: true },
      { id: 'sub-num', labelEn: 'Set the numerator equal to zero instead', isCorrect: false },
    ],
  },
  M10: {
    id: 'M10',
    questionNumber: 'Q10',
    group: 'G2A_SHORT',
    titleEn: 'Exponential Equations & Prime Bases',
    shortLabel: 'Exponential Solve',
    maxMarks: 2,
    appearProb: 1.0,
    estHoursToMastery: 0.35,
    prereqIds: ['N5', 'N2', 'E1'],
    encompassingWeights: { N5: 0.8, N2: 0.7, E1: 0.6 },
    briefingClipId: 'brief_M10',
    briefingAr:
      'بص على السبورة يا آسر: عندنا معادلة أسية 5^(2x − 1) = 125. القاعدة الذهبية إنك تخلي الأساسين زي بعض (Same Base). امشي مع السهم الأزرق: الـ 125 نحولها لـ 5³ (إوعى تغلط الفخ الأحمر وتقول 5 × 25!). طالما المربعين الخضر بقوا نفس الأساس 5 = 5، نسحب الأسس ونساويهم ببعض في الصندوق الأخضر تحت: 2x − 1 = 3، نودي السالب 1 بعكس الإشارة يبقى 2x = 4، نقسم على 2 يطلع x = 2 والـ Solution Set = {2}. وخد بالك من الحالتين المشهورين في الفخ الأحمر: لو الطرف التاني = 1 يبقى الأس = 0 (لأن a⁰ = 1)، ولو كسر زي 1/49 يبقى 7⁻²!',
    briefingSpeechAr:
      'بص على السبورة معايا يا آسر، سؤال الـ Exponential Equation ده من أسرع الدرجتين في الامتحان. عندنا فوق في المربع الأزرق 5 to the power 2 x minus 1 equals 125. أول هدف عندك دايماً إنك توحّد الـ Base يعني تخلي الأساسين على اليمين والشمال نفس الرقم. امشي مع السهم الأزرق: الـ 125 هي 5 مضروبة في نفسها تلات مرات، يعني 5 to the power 3. وإوعى تقع في الفخ الأحمر وتفتكرها 5 في 25. دلوقتي بص على المربعين الخضر: الأساس الشمال بقى 5 والأساس اليمين بقى 5، يعني Same Base. ساعتها نساوي الـ Exponents ببعض على طول! ننزل للصندوق الأخضر تحت: 2 x minus 1 equals 3. نودي سالب 1 الناحية التانية بموجب 1، يبقى 2 x equals 4، نقسم على 2 يطلع x equals 2، وتكتب Solution Set equals 2 جوه قوس مجموعة. وخليك فاكر قاعدتين مهمين مكتوبين في الشريط الأحمر: أي حاجة power 0 بتساوي 1، يعني لو شفت يساوي 1 تساوي الأس بصفر على طول، ولو شفت كسر زي 1 على 49 تحوله 7 power negative 2.',
    examEnglishTerms: ['Base', 'Exponent', 'Solution set in ℝ', 'Prime factorization'],
    firstMoveOptions: [
      { id: 'same-base', labelEn: 'Rewrite both sides using the same prime base', isCorrect: true },
      { id: 'divide-base', labelEn: 'Divide both sides directly by the base number', isCorrect: false },
    ],
  },
  M17: {
    id: 'M17',
    questionNumber: 'Q17',
    group: 'G2B_HEAVY',
    titleEn: 'Quadratic Function Table, Graph & Vertex',
    shortLabel: 'Quadratic Graph',
    maxMarks: 3,
    appearProb: 1.0,
    estHoursToMastery: 0.45,
    prereqIds: ['N1', 'E1'],
    encompassingWeights: { N1: 0.7, E1: 0.5 },
    briefingClipId: 'brief_M17',
    briefingAr:
      'بص معايا يا آسر على السبورة — سؤال الـ Quadratic Function بـ 3 درجات ومفيش أسهل منه لو ركزت في إشارة الـ Vertex. على اليمين في الأزرق عندنا f(x) = (x + 3)² − 1. بص على المربع الأحمر اللي تحته: الفخ رقم واحد هو إشارة الرقم اللي جوه القوس! لازم نعكس إشارته عشان نجيب h، يعني (x + 3) تدينا h = −3، إنما الرقم اللي بره k = −1 بيفضل بنفس إشارته، فبالتالي الـ Vertex = (−3, −1) والـ Axis of Symmetry هو الخط الأزرق المنقّط x = −3. طب لو جالك السؤال Expanded Standard Form زي ax² + bx + c؟ بص للمربع البرتقالي: تحسب h = −b / 2a. وأخيراً بص تحت في الأخضر: لو معامل x² موجب يبقى المنحنى فاتح لفوق وعنده Minimum Value = k، ولو سالب يبقى فاتح لتحت وعنده Maximum Value = k!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة اللي قدامك، سؤال الـ Quadratic Graph ده تلات درجات هدية لو ظبطت نقطة الـ Vertex. بص على المعادلة اللي فوق على اليمين في المربع الأزرق: f of x equals x plus 3 all squared minus 1. انزل بقى للمربع الأحمر اللي تحته ومكتوب عليه Flip Inside Sign، ده الفخ اللي بيطير نص درجة لناس كتير: الرقم اللي جوه القوس لازم تعكس إشارته عشان تجيب h، يعني x plus 3 تبقى h equals negative 3، إنما الرقم اللي بره القوس بينزل زي ما هو بنفس إشارته k equals negative 1. يبقى الـ Vertex بتاعنا هو النقطة negative 3 و negative 1، وبص على الرسمة على الشمال: الخط الأزرق المنقّط اللي بيقسم المنحنى نصين اسمه Axis of Symmetry ومعادلته x equals negative 3. طب افرض السؤال جالك مفكوك Standard Form زي a x squared plus b x plus c؟ بص للمربع البرتقالي، تجيب h بالقانون negative b over 2 a. وفي الجدول بتاعك لازم تلاقي الأرقام حوالين الـ Vertex متماثلة، نفس القيمة يمين وشمال. وأخيراً بص في الصندوق الأخضر تحت: لو إشارة x squared موجبة يبقى المنحنى فاتح لفوق وليه Minimum Value بتساوي k، ولو سالبة يبقى فاتح لتحت وليه Maximum Value بتساوي k.',
    examEnglishTerms: ['Vertex (h, k)', 'Axis of symmetry', 'Minimum value', 'Maximum value'],
    firstMoveOptions: [
      { id: 'table-vertex', labelEn: 'Compute the table values symmetrically around x = h', isCorrect: true },
      { id: 'straight-line', labelEn: 'Connect only the two endpoints with a straight line', isCorrect: false },
    ],
  },
  M13: {
    id: 'M13',
    questionNumber: 'Q13',
    group: 'G2B_HEAVY',
    titleEn: 'Rational Fraction Division & Pre-Cancel Domain',
    shortLabel: 'Rational Division',
    maxMarks: 3,
    appearProb: 1.0,
    estHoursToMastery: 0.55,
    prereqIds: ['F3', 'F2', 'F1', 'D2', 'R1'],
    encompassingWeights: { F3: 0.8, F2: 0.7, D2: 0.8, R1: 0.7 },
    briefingClipId: 'brief_M13',
    briefingAr:
      'بص يا آسر على السبورة — سؤال قسمة الكسور الجبرية (Rational Division) بـ 3 درجات وبيتحل بـ 3 خطوات ثابتة. خطوة 1 فوق: نعمل Factor للبسط والمقام في الكسرين قبل أي حاجة. خطوة 2 هي الأهم وبص على التلات مربعات الحمرا على السبورة: الـ Pre-Cancel Domain في القسمة بنستبعد فيه أصفار تلات أماكن مش اتنين! المقام الأول D1، والمقام التاني D2، وكمان بسط الكسر التاني N2 (لأنه هينزل في المقام لما نقلب القسمة لضرب!). يعني في المثال بتاعنا Domain = ℝ \\ {−3, −2, −1, 1, 2}. خطوة 3 في الصندوق الأخضر تحت: نقلب علامة ÷ لـ × ونقلب الكسر التاني، ونشطب الأقواس المتشابهة بس (Cancel Factors) فيطلع أبسط صورة (x − 1)/(x + 1). وإوعى تختصر قبل ما تكتب الـ Domain!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Rational Division ده بتلات درجات ومضمون مية في المية لو مشيت بترتيب التلات خطوات دول وماسبقْتش خطوة قبل التانية. خطوة واحد فوق: تعمل Factor للـ Numerator والـ Denominator في الكسرين الأول، فرق بين مربعين، أو مقدار ثلاثي، أو عامل مشترك. دلوقتي استنى ماتشطبش حاجة خالص! بص على التلات مربعات الحمرا اللي في نص السبورة، دي خطوة اتنين وأهم لقطة في المسألة: الـ Pre-Cancel Domain. في القسمة بالذات، لازم تستبعد أصفار تلات أماكن: المقام الأول D1، والمقام التاني D2، وكمان بسط الكسر التاني N2 اللي مكتوب جنبه سهم أحمر، ليه؟ لأن الكسر التاني هيتقلب بعد ثانية فالبسط بتاعه هينزل في المقام! في المثال اللي على السبورة التلات مربعات الحمرا طلعوا لنا أصفار سالب 3 وسالب 2 وسالب 1 و1 و2، فنكتب Domain equals R minus المجموعة دي كلها. أخيراً ننزل للسهم الأزرق والصندوق الأخضر تحت: خطوة تلاتة نقلب علامة القسمة لضرب ونقلب الكسر التاني، ونشطب الأقواس المتشابهة بس، فيروح x minus 2 و x plus 2 و x plus 3، ويفضل معانا في أبسط صورة x minus 1 over x plus 1. افتكر الفخ البرتقالي تحت: إوعى تختصر قبل ما تكتب الـ Domain!',
    examEnglishTerms: ['Simplest form', 'Pre-cancel domain', 'Divisor numerator', 'Reciprocal'],
    firstMoveOptions: [
      { id: 'factor-first', labelEn: 'Factor all numerators and denominators before finding the domain', isCorrect: true },
      { id: 'cancel-first', labelEn: 'Cancel matching terms first, then write the domain', isCorrect: false },
    ],
  },
  M16: {
    id: 'M16',
    questionNumber: 'Q16',
    group: 'G2B_HEAVY',
    titleEn: 'Formal Triangle Similarity Proof (AA) & Side Length',
    shortLabel: 'Similarity Proof',
    maxMarks: 3,
    appearProb: 1.0,
    estHoursToMastery: 0.65,
    prereqIds: ['G1', 'G2', 'N3'],
    encompassingWeights: { G1: 0.8, G2: 0.8, N3: 0.7 },
    briefingClipId: 'brief_M16',
    briefingAr:
      'بص على رسمة الفيونكة (Bowtie) على الشمال في السبورة يا آسر! الضلعين الزرق AB و DC متوازيين (AB ∥ DC). عشان نثبت تشابه المثلثين بـ AA Similarity بنحتاج زوجين بس من الزوايا المتساوية. بص على المربع البرتقالي على اليمين: أول زوج هو حرف Z، يعني Alternate Interior Angles: ∠BAE = ∠DCE. تاني زوج في المربع الأخضر: حرف X عند نقطة التقاطع E، يعني Vertically Opposite Angles: ∠AEB = ∠CED. كده المثلثين متشابهين بـ AA! دلوقتي بص على الفخ الأحمر تحت: ترتيب الحروف لازم يطابق الزوايا المتساوية! A قصادها C و B قصادها D و E قصادها E، فنكتب △ABE ∼ △CDE (مش △DCE!). ومن نفس الترتيب نكتب التناسب AB/CD = AE/CE، نعوض 6/4 = 7.5/EC، نعمل مقص يطلع EC = (4 × 7.5)/6 = 5 cm!',
    briefingSpeechAr:
      'بص معايا يا آسر على رسمة الفيونكة اللي على شمال السبورة، سؤال الـ Similarity Proof ده تلات درجات ثابتين في كل النماذج الاسترشادية. شوف الخطين الزرق AB و DC، دول متوازيين يعني AB parallel to DC. عشان تثبت إن المثلثين متشابهين بـ AA Similarity، محتاج تطلع زوجين بس من الزوايا المتساوية. بص على المربع البرتقالي فوق على اليمين: من التوازي بيطلع لنا حرف Z، يعني Alternate Interior Angles، فالزاوية BAE بتساوي الزاوية DCE. انزل للمربع الأخضر تحته: عند نقطة التقاطع E في حرف X، يعني Vertically Opposite Angles، فالزاوية AEB بتساوي الزاوية CED. بس كده، تكتب على طول إن المثلثين متشابهين بالـ AA Similarity! دلوقتي ركّز جداً في الفخ الأحمر اللي تحت: ترتيب الرؤوس Vertex Order لازم يكون بالظبط قصاد بعضه، زاوية A بتساوي C، وزاوية B بتساوي D، وزاوية E بتساوي E، فنكتب triangle ABE similar to triangle CDE، وإوعى تعكسها وتكتب DCE لأنها بتبوظ كل النسب! ومن نفس ترتيب الحروف نكتب التناسب في الصندوق تحت: AB over CD equals AE over CE، نعوض بالأرقام 6 على 4 بيساوي 7.5 على EC، نعمل cross multiplication يطلع EC equals 4 times 7.5 divided by 6 equals 5 cm.',
    examEnglishTerms: ['Alternate interior angles', 'Vertically opposite angles', 'AA similarity', 'Corresponding sides'],
    firstMoveOptions: [
      { id: 'two-angles', labelEn: 'Prove two pairs of equal angles (Alternate + Vertically Opposite)', isCorrect: true },
      { id: 'add-sides', labelEn: 'Subtract side lengths without proving similarity first', isCorrect: false },
    ],
  },
  M12: {
    id: 'M12',
    questionNumber: 'Q12',
    group: 'G2A_SHORT',
    titleEn: 'Equation of a Straight Line from 2 Points / Slope',
    shortLabel: 'Line Equation',
    maxMarks: 2,
    appearProb: 1.0,
    estHoursToMastery: 0.40,
    prereqIds: ['G4', 'E1', 'N1'],
    encompassingWeights: { G4: 0.8, E1: 0.6 },
    briefingClipId: 'brief_M12',
    briefingAr:
      'بص على السبورة يا آسر — عشان تجيب معادلة الخط المستقيم y = mx + c من نقطتين زي A(3, 7) و B(2, 5) بنعمل خطوتين بس. خطوة 1 في الأزرق: نحسب الـ Slope m = (y₂ − y₁)/(x₂ − x₁) = (7 − 5)/(3 − 2) = 2، وبص على المربع الأحمر جنبها: إوعى تقلب الكسر وتخلي x فوق! دايماً فرق الـ y فوق وفرق الـ x تحت. خطوة 2 في الصندوق البرتقالي: نعوض بأي نقطة من الاتنين في y = 2x + c، مثلاً (2, 5) — خليك فاكر x = 2 و y = 5 — فتبقى 5 = 2(2) + c، يبقى c = 1. وبص تحت في الأخضر: نكتب المعادلة النهائية y = 2x + 1 ومبروك الدرجتين!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال معادلة الخط المستقيم y equals m x plus c من أسهل الدرجتين. مديك فوق في الأزرق نقطتين: A ثلاثة وسبعة، و B اتنين وخمسة. خطوة واحد في المربع الأزرق نحسب الـ Slope أو الميل m بالقانون y2 minus y1 over x2 minus x1. في المثال بتاعنا 7 ناقص 5 فوق على 3 ناقص 2 تحت يدينا 2 على 1 يعني m equals 2. بص بقى على المربع الأحمر اللي على اليمين، ده الفخ اللي ناس بتقع فيه: إوعى تقلب القانون وتخلي الـ x فوق، دايماً فرق الـ y في الـ Numerator فوق، وبنفس ترتيب النقطتين. ننزل للسهم الأزرق على خطوة اتنين في الصندوق البرتقالي: نكتب y equals 2 x plus c ونعمل Substitute بأي نقطة منهم، مثلاً النقطة 2 و 5، وركّز إن 2 هي الـ x و 5 هي الـ y، يبقى 5 equals 2 times 2 plus c، يعني 5 بتساوي 4 زائد c، نودي الأربعة بعكس الإشارة يطلع c equals 1. وفي الصندوق الأخضر تحت نكتب المعادلة كاملة: y equals 2 x plus 1.',
    examEnglishTerms: ['Slope (m)', 'y-intercept (c)', 'Equation of straight line'],
    firstMoveOptions: [
      { id: 'slope-first', labelEn: 'Compute slope m = (y₂ − y₁)/(x₂ − x₁), then substitute a point for c', isCorrect: true },
      { id: 'swap-xy', labelEn: 'Put (x₂ − x₁) in the numerator over (y₂ − y₁)', isCorrect: false },
    ],
  },
  M14: {
    id: 'M14',
    questionNumber: 'Q14',
    group: 'G2B_HEAVY',
    titleEn: 'Right-Triangle Trigonometry & Special Angles',
    shortLabel: 'Right-Triangle Trig',
    maxMarks: 3,
    appearProb: 0.95,
    estHoursToMastery: 0.45,
    prereqIds: ['G3', 'N3', 'N4'],
    encompassingWeights: { G3: 0.8, N3: 0.6 },
    briefingClipId: 'brief_M14',
    briefingAr:
      'بص على المثلث القائم اللي على شمال السبورة يا آسر! قبل ما تختار sin ولا cos ولا tan، سمّي أضلاع المثلث بالنسبة للزاوية 60°: الضلع اللي في وش الزاوية بالبرتقالي اسمه Opposite = 20√3، والوتر اللي في وش الزاوية القائمة بالأحمر اسمه Hypotenuse = x، والتالت Adjacent. بص على جدول Trig Keys على اليمين: عندنا Opposite وعايزين Hypotenuse، يبقى نستخدم sin! بص تحت في الأخضر: sin 60° = Opposite / Hypotenuse = (20√3) / x، واحنا حافظين من الجدول إن sin 60° = √3 / 2، نعمل مقص يطير √3 مع √3 ويطلع x = 40 cm!',
    briefingSpeechAr:
      'بص معايا يا آسر على المثلث القائم اللي على شمال السبورة، سؤال الـ Right-Triangle Trigonometry ده بتلات درجات ومحتاج بس تسمّي الأضلاع صح قبل ما تحل. بص على الزاوية 60 درجة باللون الأزرق: الضلع اللي في وشها مباشرة بالبرتقالي اسمه Opposite وطوله 20 root 3. الضلع المايل اللي في وش الزاوية القائمة 90 درجة بالأحمر اسمه Hypotenuse وده اللي عايزينه x. والضلع اللي جنب الزاوية اسمه Adjacent. بص بقى على صندوق الـ Trig Keys على اليمين: إنت معاك Opposite وعايز Hypotenuse، مين القانون اللي بيربط Opposite مع Hypotenuse؟ هو الـ sine! sin equals Opposite over Hypotenuse. وبص تحت في الجدول على القيم الخاصة اللي لازم تبقى في دماغك زي اسمك: sin 30 equals half، و sin 60 equals root 3 over 2، و tan 45 equals 1. ننزل للصندوق الأخضر تحت: نكتب sin 60 equals 20 root 3 over x، ونساويها بـ root 3 over 2، نعمل cross multiplication يروح root 3 مع root 3 ويطلع x equals 20 times 2 equals 40 cm.',
    examEnglishTerms: ['Hypotenuse', 'Opposite', 'Adjacent', 'sin θ', 'cos θ', 'tan θ'],
    firstMoveOptions: [
      { id: 'label-sides', labelEn: 'Label Opposite, Adjacent, and Hypotenuse relative to the given angle', isCorrect: true },
      { id: 'guess-tan', labelEn: 'Always use tan even when the hypotenuse is involved', isCorrect: false },
    ],
  },
  M01: {
    id: 'M01',
    questionNumber: 'Q1',
    group: 'G1_MCQ',
    titleEn: 'Laws of Exponents (MCQ)',
    shortLabel: 'Exponent Laws',
    maxMarks: 1,
    appearProb: 1.0,
    estHoursToMastery: 0.25,
    prereqIds: ['N2'],
    encompassingWeights: { N2: 0.7 },
    briefingClipId: 'brief_M01',
    briefingAr:
      'بص على السبورة يا آسر: عندنا فوق (x³)⁵ / (x⁸)². في الصندوق الأخضر على الشمال قاعدة Power of a Power: لما يكون في أس فوق قوس فيه أس، نضرب الأسس في بعض! يعني (x³)⁵ = x¹⁵ و (x⁸)² = x¹⁶. وإوعى تقع في الفخ الأحمر على اليمين وتجمع 3 + 5! وبعدين بص تحت: في القسمة لنفس الأساس نطرح الأسس (اللي فوق ناقص اللي تحت): x^(15−16) = x⁻¹ = 1/x لأن الأس السالب بينزل تحت في المقام.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال قوانين الأسس في الـ MCQ ده درجة في 10 ثواني. عندنا فوق في الأزرق x cubed all to the power 5 على x to the power 8 all squared. بص على الصندوق الأخضر على الشمال: قاعدة Power of a Power بتقول لما تلاقي أس فوق قوس جواه أس، نضربهم في بعض، يعني 3 في 5 بـ 15، و 8 في 2 بـ 16. وبص على الفخ الأحمر على اليمين: إوعى تجمع 3 زائد 5 وتقول x power 8، ده غلط! دلوقتي بقى عندنا x power 15 على x power 16. بص تحت في الصندوق الكبير: في القسمة لنفس الأساس بنطرح الأس اللي فوق ناقص اللي تحت، يعني 15 ناقص 16 يدينا سالب 1، و x power negative 1 بتساوي 1 over x لأن الأس السالب بيقلب الكسر وينزله في المقام.',
    examEnglishTerms: ['Power of a power', 'Negative exponent', 'Simplest form'],
    firstMoveOptions: [
      { id: 'mult-exp', labelEn: 'Multiply inner and outer exponents for (xᵐ)ⁿ', isCorrect: true },
      { id: 'add-exp', labelEn: 'Add exponents when raising a power to a power', isCorrect: false },
    ],
  },
  M02: {
    id: 'M02',
    questionNumber: 'Q2',
    group: 'G1_MCQ',
    titleEn: 'Quadratic Vertex & Y-Intercept (MCQ)',
    shortLabel: 'Vertex & Y-Axis',
    maxMarks: 1,
    appearProb: 0.95,
    estHoursToMastery: 0.25,
    prereqIds: ['N1', 'E1'],
    encompassingWeights: { N1: 0.6 },
    briefingClipId: 'brief_M02',
    briefingAr:
      'بص على السبورة يا آسر: لما يديك f(x) = 2x² − 8x + 7 ويسألك على إحداثي الـ Vertex الـ h، بص للصندوق الأخضر على الشمال: القانون h = −b / (2a). هنا a = 2 و b = −8، وبص على الفخ الأحمر على اليمين: إوعى تنسى السالب اللي في القانون مع سالب 8! سالب في سالب بموجب، يبقى +8 على 2×2 اللي هي 4، يطلع h = 2. ولو سألك على نقطة التقاطع مع الـ Y-axis (بص تحت): دايماً تعوّض بـ x = 0 فيطلع الحد المطلق c، والنقطة تتكتب (0, c) مش (c, 0)!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Vertex والـ Y-intercept بيتكرر كل سنة في الـ MCQ. فوق في الأزرق عندنا f of x equals 2 x squared minus 8 x plus 7، يعني a equals 2 و b equals negative 8 و c equals 7. بص للصندوق الأخضر على الشمال: إحداثي الـ x بتاع الـ Vertex اسمه h وقانونه negative b over 2 a. وبص للفخ الأحمر على اليمين: عشان b أصلاً سالب 8، فلما تحط لها سالب القانون تبقى negative negative 8 يعني موجب 8، نقسمها على 2 times 2 يعني 4، يطلع h equals 2. طب لو سألك على نقطة التقاطع مع الـ Y-axis؟ بص في الصندوق اللي تحت: أي نقطة على الـ Y-axis بيكون عندها x equals 0، فتعوّض بـ 0 يطير كل الـ x ويفضل c، وتكتب النقطة zero comma c يعني 0 و 7، إوعى تعكسها وتكتب 7 و 0.',
    examEnglishTerms: ['Vertex (h, k)', 'Y-axis intersection', 'Coefficient'],
    firstMoveOptions: [
      { id: 'neg-b', labelEn: 'Apply h = −b/(2a) or substitute x = 0 for Y-axis', isCorrect: true },
      { id: 'b-over-a', labelEn: 'Compute b/a without the negative sign or factor of 2', isCorrect: false },
    ],
  },
  M03: {
    id: 'M03',
    questionNumber: 'Q3',
    group: 'G1_MCQ',
    titleEn: 'Dilation Scale Factor k (MCQ)',
    shortLabel: 'Dilation Factor',
    maxMarks: 1,
    appearProb: 1.0,
    estHoursToMastery: 0.25,
    prereqIds: ['N3'],
    encompassingWeights: { N3: 0.6 },
    briefingClipId: 'brief_M03',
    briefingAr:
      'بص على السبورة يا آسر: عندنا نقطة أصلية (Original) هي A(6, −2) اتحولت لصورة (Image) هي B(3, −1) بـ Dilation مركزه نقطة الأصل O(0,0). بص للصندوق الأخضر في النص: القانون الثابت k = Image / Original يعني الجديد على القديم! فهنا 3 على 6 يساوي 1/2. وبص على الفخ الأحمر على اليمين: إوعى تعكس وتقسم 6 على 3! وتحت على السبورة: لو k بين 0 و 1 (زي 1/2 أو 50%) يبقى Reduction تصغير، ولو k أكبر من 1 يبقى Enlargement تكبير.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Dilation ده مضمون بدرجة كاملة. فوق على الشمال عندنا النقطة الأصلية Original وهي A ستة وسالب اتنين، والسهم الأزرق وداها للصورة Image اللي هي B تلاتة وسالب واحد. عشان تجيب معامل التكبير أو التصغير Scale Factor k، بص على الصندوق الأخضر: القانون دايماً Image over Original، يعني الجديد على القديم، مش العكس! نقسم 3 على 6 يطلع 1 over 2 يعني نص، ولو جربت الـ y سالب 1 على سالب 2 برضه يديك نص. بص للفخ الأحمر على اليمين: إوعى تقسم القديم على الجديد وتختار 2. وأخيراً بص للصندوق اللي تحت: لو k بين الصفر والواحد زي نص أو 50 في المية يبقى ده Reduction يعني تصغير، ولو k أكبر من واحد زي 2 أو 120 في المية يبقى Enlargement يعني تكبير.',
    examEnglishTerms: ['Dilation factor k', 'Origin O(0,0)', 'Reduction', 'Image'],
    firstMoveOptions: [
      { id: 'img-over-orig', labelEn: 'Divide Image coordinate by Original coordinate (new / old)', isCorrect: true },
      { id: 'orig-over-img', labelEn: 'Divide Original by Image coordinate', isCorrect: false },
    ],
  },
  M04: {
    id: 'M04',
    questionNumber: 'Q4',
    group: 'G1_MCQ',
    titleEn: 'Similar Polygons & Perimeters (MCQ)',
    shortLabel: 'Polygon Ratios',
    maxMarks: 1,
    appearProb: 1.0,
    estHoursToMastery: 0.25,
    prereqIds: ['G2', 'N3'],
    encompassingWeights: { G2: 0.6 },
    briefingClipId: 'brief_M04',
    briefingAr:
      'بص على المثلثين المتشابهين فوق في السبورة يا آسر: المثلث الصغير أضلاعه 3 و4 و5 يعني محيطه P = 12، والضلع المناظر لـ 3 في المثلث الكبير طوله 6. بص للصندوق الأخضر تحت على الشمال: نسبة المحيطين (Perimeter Ratio) بتساوي معامل التشابه k زي ما هو من غير تربيع! يعني k = 6/3 = 2، إذن محيط الكبير = 2 × 12 = 24 cm. وبص للفخ الأحمر على اليمين: التربيع k² ده للمساحة (Area) بس، إوعى تربع k لما يطلب Perimeter!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، عندنا فوق مضلعين أو مثلثين متشابهين: الصغير أضلاعه 3 و4 و5 فمحيطه Perimeter بيساوي 12، والضلع المناظر للـ 3 في المثلث الكبير طوله 6. بص بقى على الفرق بين الصندوق الأخضر على الشمال والصندوق الأحمر على اليمين: لما السؤال يطلب Perimeter يعني محيط، النسبة بين المحيطين بتساوي معامل التشابه k زي ما هو، مش مربّعه! نحسب k equals 6 over 3 equals 2، نضرب 2 في محيط الصغير 12 يطلع محيط الكبير 24 cm. إنما الصندوق الأحمر على اليمين بيفكرك: إمتى بنربّع k ونعمل k squared؟ في حالة الـ Area يعني المساحة بس! فاقرأ كلمة Perimeter ولا Area كويس جداً قبل ما تختار.',
    examEnglishTerms: ['Similar polygons', 'Perimeter ratio', 'Scale factor'],
    firstMoveOptions: [
      { id: 'same-k', labelEn: 'Use perimeter ratio equal to the side ratio k', isCorrect: true },
      { id: 'sq-k', labelEn: 'Square the scale factor for perimeters', isCorrect: false },
    ],
  },
  M05: {
    id: 'M05',
    questionNumber: 'Q5',
    group: 'G1_MCQ',
    titleEn: 'Exponential Substitution (MCQ)',
    shortLabel: 'Power Substitution',
    maxMarks: 1,
    appearProb: 0.95,
    estHoursToMastery: 0.25,
    prereqIds: ['N5', 'N2'],
    encompassingWeights: { N5: 0.6 },
    briefingClipId: 'brief_M05',
    briefingAr:
      'بص على السبورة يا آسر: لما يديك فوق في الأزرق 3ʸ = 2 ويطلب 9ʸ، ماتحاولش تحسب y بكام! امشي مع السهم الأزرق لخطوة 1: حوّل الأساس الكبير 9 لقوة للأساس الصغير 3، يعني 9ʸ = (3²)ʸ، وبدّل الأسين تبقى (3ʸ)². دلوقتي بص على الصندوق الأخضر تحت: شيل 3ʸ وحط مكانها 2 تبقى (2)² = 4! وبص على الفخ الأحمر على اليمين: إوعى تضرب 3 × 2، دي قوة أسية مش ضرب عادي!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال التعويض الأسي ده ذكي وبسيط جداً. فوق في الأزرق بيقولك لو 3 to the power y equals 2، عايزين قيمة 9 to the power y. إوعى تضيع وقتك تحاول تعرف y بكام! انزل مع السهم الأزرق لخطوة واحد: حوّل التسعة لقوة للأساس الصغير تلاتة، الـ 9 هي 3 squared، فتبقى 3 squared all to the power y، ونقدر نبدل الأسين جوه وبره فتبقى 3 power y الكل تربيع. دلوقتي انزل للصندوق الأخضر تحت: إنت عارف أصلاً إن 3 power y بتساوي 2، فتشيلها وتحط 2 تبقى 2 squared equals 4. وبص للفخ الأحمر على اليمين: ناس بتستعجل وتضرب 3 في 2 وتختار 6، غلط! دايماً فك الأساس الكبير لقوة وبعدين عوّض.',
    examEnglishTerms: ['Power of a power', 'Substitute'],
    firstMoveOptions: [
      { id: 'rewrite', labelEn: 'Rewrite the larger base as a power of the given base', isCorrect: true },
      { id: 'mult', labelEn: 'Multiply the given value by the base', isCorrect: false },
    ],
  },
  M06: {
    id: 'M06',
    questionNumber: 'Q6',
    group: 'G1_MCQ',
    titleEn: 'Set of Zeroes & Rational Exclusion (MCQ)',
    shortLabel: 'Set of Zeroes',
    maxMarks: 1,
    appearProb: 1.0,
    estHoursToMastery: 0.28,
    prereqIds: ['D1', 'F1', 'F2'],
    encompassingWeights: { D1: 0.6, F1: 0.6 },
    briefingClipId: 'brief_M06',
    briefingAr:
      'بص على الكسر اللي فوق في السبورة يا آسر: f(x) = (x − 3) / [(x − 3)(x + 3)]. عشان نجيب Set of Zeroes Z(f) نبص للسهمين: السهم الأخضر بيقول أصفار البسط {3}، والسهم الأحمر بيقول أصفار المقام {3, −3}. دلوقتي بص على القاعدة في الصندوق البرتقالي: Z(f) = أصفار البسط ما عدا أصفار المقام! الرقم 3 موجود تحت في المربع الأحمر يعني ممنوع ومستبعد، فلما نشيله من {3} مابيفضلش ولا رقم، فتطلع الإجابة ∅ (Empty Set)! وبص تحت في الأزرق: أي دالة ثابتة زي f(x) = 3 أو x² + 4 عمرها ما بتساوي صفر، فبرضه Z(f) = ∅.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Set of Zeroes فيه فخ مشهور جداً بيجي في الامتحانات. بص للكسر فوق على الشمال: f of x equals x minus 3 over x minus 3 times x plus 3. امشي مع السهم الأخضر: اللي بيصفر البسط Numerator هو الرقم 3. وامشي مع السهم الأحمر: اللي بيصفر المقام Denominator هما 3 وسالب 3. انزل بقى للصندوق البرتقالي في النص: القاعدة بتقول إن أصفار الدالة الكسرية هي أصفار البسط ما عدا أصفار المقام. يعني لو الرقم بيصفر فوق وتحت مع بعض، المقام يكسب ويطرده بره! هنا الـ 3 موجودة في المربع الأحمر بتاع المقام، فماينفعش ناخدها، فمابيفضلش حاجة وتبقى الإجابة Empty Set أو فاي. وكمان بص في الصندوق الأزرق تحت: لو الدالة ثابتة زي f of x equals 3 أو x squared plus 4، دول عمرهم ما بيساووا صفر في الأعداد الحقيقية، فمجموعة أصفارهم برضه فاي.',
    examEnglishTerms: ['Set of zeroes', 'Excluded from domain', 'Empty set ∅'],
    firstMoveOptions: [
      { id: 'check-den', labelEn: 'Find zeroes of numerator and verify they do not zero the denominator', isCorrect: true },
      { id: 'den-zero', labelEn: 'Use the zeroes of the denominator directly', isCorrect: false },
    ],
  },
  M07: {
    id: 'M07',
    questionNumber: 'Q7',
    group: 'G1_MCQ',
    titleEn: 'Trig Ratios & Complementary Angles (MCQ)',
    shortLabel: 'Trig Identities',
    maxMarks: 1,
    appearProb: 1.0,
    estHoursToMastery: 0.28,
    prereqIds: ['G3'],
    encompassingWeights: { G3: 0.6 },
    briefingClipId: 'brief_M07',
    briefingAr:
      'بص على السبورة يا آسر: عندنا قاعدتين ذهبيتين في حساب المثلثات للـ MCQ. قاعدة 1 فوق في الأزرق: لو قالك sin A = cos B والزاويتين حادتين (Acute)، يبقى مجموعهم 90° على طول: A + B = 90°! شوف المثال في الأخضر: sin 40° = cos y، يبقى 40 + y = 90 ومنها y = 50° (وإوعى تقع في الفخ الأحمر تحت وتساويهم ببعض!). قاعدة 2 في البرتقالي: tan θ = sin θ / cos θ، يعني لو معاك sin و cos تقسمهم على بعض تجيب tan في ثانية.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، عندك قاعدتين هنا في حساب المثلثات بيخلصوا سؤال الـ MCQ في ثواني. قاعدة واحد فوق في المربع الأزرق: لو قالك sin A equals cos B والزاويتين Acute يعني حادتين، يبقى مجموعهم 90 درجة، يعني A plus B equals 90 degrees. انزل للمثال في الصندوق الأخضر: لو sin 40 equals cos y، نكتب 40 plus y equals 90، تطلع y equals 50 degrees على طول. وإوعى تقع في الفخ الأحمر تحت على اليمين وتقول A equals B، ده غلط! وقاعدة اتنين تحت على الشمال في البرتقالي: tan theta equals sin theta over cos theta، فلو اداك sin و cos تقسمهم على بعض تطلع tan مباشرة.',
    examEnglishTerms: ['Acute angle', 'tan θ = sin θ / cos θ', 'Complementary'],
    firstMoveOptions: [
      { id: 'sum90', labelEn: 'Use A + B = 90° when sin A = cos B for acute angles', isCorrect: true },
      { id: 'eq', labelEn: 'Set the two angles equal to each other', isCorrect: false },
    ],
  },
  M08: {
    id: 'M08',
    questionNumber: 'Q8',
    group: 'G1_MCQ',
    titleEn: 'Slope, Parallel & Perpendicular Lines (MCQ)',
    shortLabel: 'Line Slopes',
    maxMarks: 1,
    appearProb: 1.0,
    estHoursToMastery: 0.30,
    prereqIds: ['G4'],
    encompassingWeights: { G4: 0.6 },
    briefingClipId: 'brief_M08',
    briefingAr:
      'بص على السبورة يا آسر: أول اختصار فوق في الأزرق لو المعادلة ax + by + c = 0 (يعني x و y في نفس الطرف)، الميل m = −a / b (سالب معامل x على معامل y). بعد ما تجيب الميل، بص للمربعين اللي في النص: لو المستقيمين Parallel (الأخضر) يبقى نفس الميل m₁ = m₂. ولو Perpendicular (البرتقالي) تعمل حركتين: تقلب الكسر وتعكس إشارته (Flip & Negate)، يعني 3/4 تبقى −4/3! وتحت في الأحمر: لو اداك زاوية الميل θ يبقى m = tan θ، ولو المستقيم عمودي على محور x يبقى رأسي وميله Undefined.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال ميل الخط المستقيم ليه تلات مفاتيح قدامك. المفتاح الأول فوق في الأزرق: لو المعادلة جاية في الصورة القياسية a x plus b y plus c equals 0 يعني x و y في نفس الناحية، تجيب الميل بسرعة بالقانون m equals negative a over b، سالب معامل x على معامل y. بعد كده بص للمربعين اللي في النص: في المربع الأخضر، لو الخطين Parallel يعني متوازيين يبقى ليهم نفس الميل m1 equals m2. إنما في المربع البرتقالي، لو Perpendicular يعني متعامدين، تعمل حركتين: Flip and Negate، تقلب الكسر وتعكس إشارته، فمثلاً 3 على 4 تقلبها وتغير إشارتها تبقى سالب 4 على 3. وأخيراً بص في المربع الأحمر تحت: لو اداك زاوية الميل مع الاتجاه الموجب لمحور x يبقى m equals tan theta زي tan 45 equals 1، ولو خط عمودي على محور x يبقى رأسي وميله Undefined.',
    examEnglishTerms: ['Parallel lines', 'Perpendicular', 'Negative reciprocal'],
    firstMoveOptions: [
      { id: 'neg-recip', labelEn: 'Find the given slope, then flip and negate for perpendicular', isCorrect: true },
      { id: 'same', labelEn: 'Keep the exact same slope for a perpendicular line', isCorrect: false },
    ],
  },
  M09: {
    id: 'M09',
    questionNumber: 'Q9',
    group: 'G1_MCQ',
    titleEn: 'Range, Stem-and-Leaf & IQR (MCQ)',
    shortLabel: 'Range & IQR',
    maxMarks: 1,
    appearProb: 1.0,
    estHoursToMastery: 0.22,
    prereqIds: ['S2'],
    encompassingWeights: { S2: 0.7 },
    briefingClipId: 'brief_M09',
    briefingAr:
      'بص على جدول الـ Stem-and-Leaf فوق على الشمال في السبورة يا آسر! الـ Key بيقول 2 | 8 معناها 28. يعني أكبر رقم مش 2 — لأ ده 3 | 2 يعني 32! وأصغر رقم هو 1 | 3 يعني 13. بص للصندوق الأخضر على اليمين: Range = Max − Min = 32 − 13 = 19. وبص تحت في الصندوق الكبير على الـ Interquartile Range: القانون IQR = Q₃ − Q₁، يعني لو عايز Q₃ تجمع Q₁ + IQR (زي 29 + 8.5 = 37.5). وإوعى تقع في الفخ الأحمر تحت وتطرح الـ Leaf بس من غير الـ Stem!',
    briefingSpeechAr:
      'بص معايا يا آسر على جدول الـ Stem and Leaf اللي فوق على شمال السبورة، سؤال الإحصاء في الـ MCQ ده مضمون تماماً. اقرأ المفتاح Key في الصندوق الأخضر على اليمين: 2 line 8 معناها 28، يعني الـ Stem هو العشرات والـ Leaf هو الآحاد. فنبص على آخر صف في الجدول 3 و 2 يبقى أكبر قيمة Max هي 32، وأول صف 1 و 3 يبقى أصغر قيمة Min هي 13. نحسب الـ Range يطلع 32 ناقص 13 بيساوي 19. إوعى تقع في الفخ الأحمر اللي تحت وتطرح الأرقام اللي في الـ Leaves لوحدها من غير الـ Stems! وانزل كمان للصندوق الكبير تحت عشان الـ Interquartile Range: قانونه IQR equals Q3 minus Q1. فلو اداك Q1 بـ 29 والـ IQR بـ 8.5 وطلب Q3، تجمعهم على طول 29 plus 8.5 equals 37.5.',
    examEnglishTerms: ['Range', 'Stem-and-leaf', 'Interquartile range (IQR)', 'Upper quartile Q₃'],
    firstMoveOptions: [
      { id: 'max-min', labelEn: 'Identify max and min with stems (or Q₃ = Q₁ + IQR)', isCorrect: true },
      { id: 'leaf-only', labelEn: 'Subtract only the single-digit leaves ignoring stems', isCorrect: false },
    ],
  },
};

export const ARCHETYPE_LIST: ArchetypeMeta[] = [
  ARCHETYPES.M15,
  ARCHETYPES.M11,
  ARCHETYPES.M10,
  ARCHETYPES.M17,
  ARCHETYPES.M13,
  ARCHETYPES.M16,
  ARCHETYPES.M12,
  ARCHETYPES.M14,
  ARCHETYPES.M01,
  ARCHETYPES.M02,
  ARCHETYPES.M03,
  ARCHETYPES.M04,
  ARCHETYPES.M05,
  ARCHETYPES.M06,
  ARCHETYPES.M07,
  ARCHETYPES.M08,
  ARCHETYPES.M09,
];

export const BLUEPRINT_ORDER: ArchetypeId[] = [
  'M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09',
  'M10', 'M11', 'M12',
  'M13', 'M14', 'M15', 'M16', 'M17',
];
