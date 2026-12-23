import type { ArchetypeId, ArchetypeMeta } from '../engine/math/types';

/**
 * Complete 17-Archetype Prep 3 Math Blueprint (Term 1 · 30 Certificate Marks)
 * Extracted directly from Official Guiding Models 1–14 (2026–2027).
 * - Group 1 MCQ: M01–M09 (9 × 1 = 9 marks)
 * - Group 2A Short Solve: M10–M12 (3 × 2 = 6 marks)
 * - Group 2B Heavy Multi-Step: M13–M17 (5 × 3 = 15 marks) -> 70% Written!
 *
 * v1.2: Strict English-First / Cairo Egyptian Arabic Bilingual Bridging (ZERO standalone
 * Arabic math jargon) + strict MOE KaTeX typesetting ($...$) in briefings and crisp
 * speakable English-first Cairo walkthrough scripts tied to <ArchetypeWhiteboard />.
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
      'بص معايا يا آسر على السبورة اللي قدامك — سؤال الـ Standard Deviation مضمون بتلات درجات كاملين. أول خطوة فوق في المستطيل الأزرق نحسب الـ Mean $\\bar{x}$: نجمع كل القيم ونقسم على عددهم $n$، في المثال بتاعنا مجموع $11$ و$9$ و$7$ و$5$ و$3$ يساوي $35$ على $5$ يبقى $\\bar{x} = 7$. تاني خطوة الـ Table من تلات أعمدة: عمود $x$، وعمود الـ Deviation $(x - \\bar{x})$، وعمود $(x - \\bar{x})^2$ — وبص على التنبيه البرتقالي على اليمين، ده الفخ الوحيد: أي رقم Negative لما نعمله Square لازم يطلع Positive! يعني $(-4)^2 = +16$ مش $-16$. أخيراً بص تحت في الأخضر: نجمع العمود التالت طلع $40$، نقسمه على $n = 5$ يطلع $8$، وآخر خطوة ناخد الـ Square Root: $\\sigma = \\sqrt{\\frac{40}{5}} = \\sqrt{8} \\approx 2.83$، وإوعى تنسى الـ Square Root!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة اللي قدامك، سؤال الـ Standard Deviation ده مضمون بتلات درجات كاملين في الامتحان. يلا نمشي عليه خطوة خطوة. أول حاجة فوق في المستطيل الأزرق بنحسب الـ Mean أو x bar، بنجمع كل القيم ونقسمهم على عددهم n. في المثال اللي على السبورة عندنا 11 و9 و7 و5 و3، مجموعهم 35 على 5 يدينا Mean بيساوي 7. تاني خطوة بننزل للـ Table اللي من تلات أعمدة: العمود الأول x، العمود التاني الـ Deviation يعني x minus x bar، والعمود التالت x minus x bar squared. بص بقى على الصندوق البرتقالي اللي مكتوب عليه Sign Trap على اليمين، ده أشهر فخ في الامتحان: عند القيمة 3، لما نطرح 3 minus 7 يدينا negative 4، ولما نعمل Square لـ negative 4 لازم تحط brackets، فـ negative 4 squared يدينا positive 16 مش negative 16 أبداً، يعني كل أرقام العمود التالت لازم تكون Positive أو zero. وفي الآخر بص على الصندوق الأخضر تحت: نجمع العمود التالت كله يطلع 40، نقسم 40 على عدد القيم 5 يطلع 8، وآخر حركة تاخد الـ Square Root عشان تجيب sigma تطلع square root of 8 يعني تقريباً 2.83، إوعى تنسى الـ Square Root!',
    examEnglishTerms: ['Arithmetic mean (x̄)', 'Deviation (x − x̄)', 'Standard deviation (σ)'],
    firstMoveOptions: [
      { id: 'mean', labelEn: 'Calculate the arithmetic mean $\\bar{x}$ first', isCorrect: true },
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
      'بص معايا يا آسر على السبورة اللي قدامك. الكسر اللي فوق ليه جزئين: اللي فوق اسمه Numerator ($x + 6$) ومالناش دعوة بيه في الـ Domain، واللي تحت جوه المربع الأحمر اسمه Denominator ($x^2 - ax + 36$). ليه حاطينه في مربع أحمر وكاتبين عليه $= 0 \\rightarrow \\text{Undefined}$؟ عشان في الـ Math ممنوع نقسم على $0$! فلما السؤال يقولك فوق في الأزرق إن الـ $\\text{Domain} = \\mathbb{R} \\setminus \\{6\\}$، معناها إن $x = 6$ هو الرقم اللي بيخلّي الـ Denominator يساوي $0$! امشي مع السهم الأزرق من $\\text{Domain} = \\mathbb{R} \\setminus \\{6\\}$ لحد المربع الأحمر: نعمل Substitute $x = 6$ في الـ Denominator بس ونساويه بـ $0$. بص تحت في الصندوق الأخضر: $(6)^2 - a(6) + 36 = 0$، يعني $36 - 6a + 36 = 0$، يبقى $72 = 6a$، نقسم على $6$ يطلع $a = 12$ ومضمونلك الدرجتين!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة اللي قدامك عشان تفهم سؤال الـ Domain ده من أول مرة وماتغلطش فيه أبداً. الكسر اللي قدامنا f of x equals x plus 6 over x squared minus a x plus 36. ركّز في الفرق بين فوق وتحت: اللي فوق ده اسمه Numerator، وده مالوش أي علاقة بالـ Domain، بص على التنبيه البرتقالي فوق، إوعى تستخدم الـ Numerator. إنما اللي تحت جوه المربع الأحمر اسمه Denominator، وليه محوطينه بأحمر وكاتبين جنبه equals zero means Undefined؟ عشان القسمة على zero ممنوعة في الـ Math وبتخلي الـ Function Undefined. فلما يديك فوق في المربع الأزرق إن الـ Domain بيساوي R minus 6، ده معناه إن x equals 6 هو الرقم الممنوع اللي لو عملت بيه Substitute في الـ Denominator هيخليه يساوي zero. امشي بعينك مع السهم الأزرق اللي نازل من الـ Domain وداخل جوه المربع الأحمر ومكتوب عليه Substitute x equals 6. نحط 6 مكان كل x في الـ Denominator ونساويه بـ zero، بص على الصندوق الأخضر تحت: 6 squared minus a times 6 plus 36 equals 0. يعني 36 minus 6 a plus 36 equals 0، نجمع 36 و36 يبقوا 72، نودي 6 a الناحية التانية بالـ Positive تبقى 72 equals 6 a، نقسم على 6 يطلع a equals 12. خطوتين بس ودرجتين مضمونين في جيبك.',
    examEnglishTerms: ['Domain', 'Numerator', 'Denominator', 'Undefined', 'Substitute'],
    firstMoveOptions: [
      { id: 'sub-den', labelEn: 'Substitute the excluded $x$-value into the denominator and set it to $0$', isCorrect: true },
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
      'بص على السبورة يا آسر: عندنا Exponential Equation هي $5^{2x - 1} = 125$. القاعدة الذهبية إنك تخلي الـ Base في الطرفين زي بعض (Same Base). امشي مع السهم الأزرق: الـ $125$ نحولها لـ $5^3$ (إوعى تغلط الفخ الأحمر وتقول $5 \\times 25$!). طالما المربعين الخضر بقوا Same Base ($5 = 5$)، نساوي الـ Exponents ببعض في الصندوق الأخضر تحت: $2x - 1 = 3$، نودي $-1$ بعكس الإشارة يبقى $2x = 4$، نقسم على $2$ يطلع $x = 2$ والـ $\\text{Solution Set} = \\{2\\}$. وخد بالك من الحالتين المشهورين في الفخ الأحمر: لو الطرف التاني $= 1$ يبقى الـ Exponent $= 0$ (لأن $a^0 = 1$)، ولو كسر زي $\\frac{1}{49}$ يبقى $7^{-2}$!',
    briefingSpeechAr:
      'بص على السبورة معايا يا آسر، سؤال الـ Exponential Equation ده من أسرع الدرجتين في الامتحان. عندنا فوق في المربع الأزرق 5 to the power of 2 x minus 1 equals 125. أول هدف عندك دايماً إنك توحّد الـ Base يعني تخلي الـ Base على اليمين والشمال نفس الرقم. امشي مع السهم الأزرق: الـ 125 هي 5 مضروبة في نفسها تلات مرات، يعني 5 to the power of 3. وإوعى تقع في الفخ الأحمر وتفتكرها 5 times 25. دلوقتي بص على المربعين الخضر: الـ Base الشمال بقى 5 والـ Base اليمين بقى 5، يعني Same Base. ساعتها نساوي الـ Exponents ببعض على طول! ننزل للصندوق الأخضر تحت: 2 x minus 1 equals 3. نودي negative 1 الناحية التانية بـ positive 1، يبقى 2 x equals 4، نقسم على 2 يطلع x equals 2، وتكتب Solution Set equals 2 جوه set braces. وخليك فاكر قاعدتين مهمين مكتوبين في الشريط الأحمر: أي حاجة to the power of zero بتساوي 1، يعني لو شفت equals 1 تساوي الـ Exponent بـ zero على طول، ولو شفت Fraction زي 1 over 49 تحوله 7 to the power of negative 2.',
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
      'بص معايا يا آسر على السبورة — سؤال الـ Quadratic Function بـ 3 درجات ومفيش أسهل منه لو ركزت في إشارة الـ Vertex. على اليمين في الأزرق عندنا $f(x) = (x + 3)^2 - 1$. بص على المربع الأحمر اللي تحته: الفخ رقم واحد هو إشارة الرقم اللي جوه القوس! لازم نعكس إشارته عشان نجيب $h$، يعني $(x + 3)$ تدينا $h = -3$، إنما الرقم اللي بره $k = -1$ بيفضل بنفس إشارته، فبالتالي الـ $\\text{Vertex} = (-3, -1)$ والـ Axis of Symmetry هو الخط الأزرق المنقّط $x = -3$. طب لو جالك السؤال Standard Form زي $ax^2 + bx + c$؟ بص للمربع البرتقالي: تحسب $h = \\frac{-b}{2a}$. وأخيراً بص تحت في الأخضر: لو الـ Coefficient بتاع $x^2$ Positive تبقى الـ Parabola مفتوحة Upward وعندها $\\text{Minimum Value} = k$، ولو Negative تبقى مفتوحة Downward وعندها $\\text{Maximum Value} = k$!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة اللي قدامك، سؤال الـ Quadratic Graph ده تلات درجات هدية لو ظبطت نقطة الـ Vertex. بص على المعادلة اللي فوق على اليمين في المربع الأزرق: f of x equals x plus 3 all squared minus 1. انزل بقى للمربع الأحمر اللي تحته ومكتوب عليه Flip Inside Sign، ده الفخ اللي بيطير نص درجة لناس كتير: الرقم اللي جوه القوس لازم تعكس إشارته عشان تجيب h، يعني x plus 3 تبقى h equals negative 3، إنما الرقم اللي بره القوس بينزل زي ما هو بنفس إشارته k equals negative 1. يبقى الـ Vertex بتاعنا هو النقطة negative 3 و negative 1، وبص على الرسمة على الشمال: الخط الأزرق المنقّط اللي بيقسم الـ Parabola نصين اسمه Axis of Symmetry ومعادلته x equals negative 3. طب افرض السؤال جالك Standard Form زي a x squared plus b x plus c؟ بص للمربع البرتقالي، تجيب h بالقانون negative b over 2 a. وفي الـ Value Table بتاعك لازم تلاقي الأرقام حوالين الـ Vertex Symmetric، نفس القيمة يمين وشمال. وأخيراً بص في الصندوق الأخضر تحت: لو إشارة x squared Positive تبقى الـ Parabola مفتوحة Upward وليها Minimum Value بتساوي k، ولو Negative تبقى مفتوحة Downward وليها Maximum Value بتساوي k.',
    examEnglishTerms: ['Vertex (h, k)', 'Axis of symmetry', 'Minimum value', 'Maximum value'],
    firstMoveOptions: [
      { id: 'table-vertex', labelEn: 'Compute the table values symmetrically around $x = h$', isCorrect: true },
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
      'بص يا آسر على السبورة — سؤال الـ Rational Division بـ 3 درجات وبيتحل بـ 3 خطوات ثابتة. خطوة 1 فوق: نعمل Factor للـ Numerator والـ Denominator في الكسرين قبل أي حاجة. خطوة 2 هي الأهم وبص على التلات مربعات الحمرا على السبورة: الـ Pre-Cancel Domain في الـ Division بنستبعد فيه الـ Zeroes بتاعة تلات أماكن مش اتنين! أول Denominator ($D_1$)، وتاني Denominator ($D_2$)، وكمان الـ Divisor Numerator ($N_2$) لأنه هينزل تحت لما نعمل Flip! يعني في المثال بتاعنا $\\text{Domain} = \\mathbb{R} \\setminus \\{-3, -2, -1, 1, 2\\}$. خطوة 3 في الصندوق الأخضر تحت: نقلب علامة $\\div$ لـ $\\times$ ونعمل Flip للكسر التاني، ونعمل Cancel للـ Common Factors بس فيطلع الـ Simplest Form $\\frac{x - 1}{x + 1}$. وإوعى تعمل Cancel قبل ما تكتب الـ Domain!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Rational Division ده بتلات درجات ومضمون مية في المية لو مشيت بترتيب التلات خطوات دول وماسبقْتش خطوة قبل التانية. خطوة واحد فوق: تعمل Factor للـ Numerator والـ Denominator في الكسرين الأول، سواء Difference of Two Squares أو Trinomial أو Greatest Common Factor. دلوقتي استنى ماتشطبش حاجة خالص! بص على التلات مربعات الحمرا اللي في نص السبورة، دي خطوة اتنين وأهم لقطة في المسألة: الـ Pre-Cancel Domain. في الـ Division بالذات، لازم تستبعد الـ Zeroes بتاعة تلات أماكن: أول Denominator D1، وتاني Denominator D2، وكمان الـ Divisor Numerator N2 اللي مكتوب جنبه سهم أحمر، ليه؟ لأن الكسر التاني هيتعمله Flip بعد ثانية فـ N2 هتنزل تحت في الـ Denominator! في المثال اللي على السبورة التلات مربعات الحمرا طلعوا لنا الـ Zeroes negative 3 و negative 2 و negative 1 و 1 و 2، فنكتب Domain equals R minus المجموعة دي كلها. أخيراً ننزل للسهم الأزرق والصندوق الأخضر تحت: خطوة تلاتة نقلب علامة الـ Division لـ Multiplication ونعمل Flip للكسر التاني، ونعمل Cancel للـ Common Factors بس، فيروح x minus 2 و x plus 2 و x plus 3، ويفضل معانا في الـ Simplest Form x minus 1 over x plus 1. افتكر الفخ البرتقالي تحت: إوعى تعمل Cancel قبل ما تكتب الـ Domain!',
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
      'بص على رسمة الفيونكة (Bowtie) على الشمال في السبورة يا آسر! الضلعين الزرق $AB$ و $DC$ هما Parallel Lines ($AB \\parallel DC$). عشان نثبت الـ AA Similarity بنحتاج زوجين بس من الـ Equal Angles. بص على المربع البرتقالي على اليمين: أول زوج هو حرف Z، يعني Alternate Interior Angles: $\\angle BAE = \\angle DCE$. تاني زوج في المربع الأخضر: حرف X عند نقطة التقاطع $E$، يعني Vertically Opposite Angles: $\\angle AEB = \\angle CED$. كده المثلثين Similar بـ AA Similarity! دلوقتي بص على الفخ الأحمر تحت: الـ Vertex Order لازم يطابق الـ Equal Angles! $A$ قصادها $C$ و $B$ قصادها $D$ و $E$ قصادها $E$، فنكتب $\\triangle ABE \\sim \\triangle CDE$ (مش $\\triangle DCE$!). ومن نفس الـ Vertex Order نكتب الـ Proportion $\\frac{AB}{CD} = \\frac{AE}{CE}$، نعمل Substitute $\\frac{6}{4} = \\frac{7.5}{EC}$، وبـ Cross-Multiplication يطلع $EC = \\frac{4 \\times 7.5}{6} = 5\\text{ cm}$!',
    briefingSpeechAr:
      'بص معايا يا آسر على رسمة الفيونكة اللي على شمال السبورة، سؤال الـ Similarity Proof ده تلات درجات ثابتين في كل النماذج الاسترشادية. شوف الخطين الزرق AB و DC، دول Parallel Lines يعني AB parallel to DC. عشان تثبت الـ AA Similarity، محتاج تطلع زوجين بس من الـ Equal Angles. بص على المربع البرتقالي فوق على اليمين: من الـ Parallel Lines بيطلع لنا حرف Z، يعني Alternate Interior Angles، فـ angle BAE equals angle DCE. انزل للمربع الأخضر تحته: عند نقطة التقاطع E في حرف X، يعني Vertically Opposite Angles، فـ angle AEB equals angle CED. بس كده، تكتب على طول إن المثلثين Similar بالـ AA Similarity! دلوقتي ركّز جداً في الفخ الأحمر اللي تحت: الـ Vertex Order لازم يكون بالظبط قصاد بعضه، angle A equals C، و angle B equals D، و angle E equals E، فنكتب triangle ABE similar to triangle CDE، وإوعى تعكسها وتكتب DCE لأنها بتبوظ كل الـ Ratios! ومن نفس الـ Vertex Order نكتب الـ Proportion في الصندوق تحت: AB over CD equals AE over CE، نعمل Substitute بالأرقام 6 over 4 equals 7.5 over EC، ونعمل Cross-Multiplication يطلع EC equals 4 times 7.5 divided by 6 equals 5 cm.',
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
      'بص على السبورة يا آسر — عشان تجيب الـ Equation of a Straight Line $y = mx + c$ من نقطتين زي $A(3, 7)$ و $B(2, 5)$ بنعمل خطوتين بس. خطوة 1 في الأزرق: نحسب الـ Slope $m = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{7 - 5}{3 - 2} = 2$، وبص على المربع الأحمر جنبها: إوعى تقلب الـ Fraction وتخلي $x$ فوق! دايماً فرق الـ $y$ في الـ Numerator فوق وفرق الـ $x$ في الـ Denominator تحت. خطوة 2 في الصندوق البرتقالي: نعمل Substitute بأي نقطة من الاتنين في $y = 2x + c$، مثلاً $(2, 5)$ — خليك فاكر $x = 2$ و $y = 5$ — فتبقى $5 = 2(2) + c$، يبقى الـ y-intercept $c = 1$. وبص تحت في الأخضر: نكتب الـ Equation النهائية $y = 2x + 1$ ومبروك الدرجتين!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Equation of a Straight Line y equals m x plus c من أسهل الدرجتين. مديك فوق في الأزرق نقطتين: A تلاتة وسبعة، و B اتنين وخمسة. خطوة واحد في المربع الأزرق نحسب الـ Slope m بالقانون y2 minus y1 over x2 minus x1. في المثال بتاعنا 7 minus 5 فوق على 3 minus 2 تحت يدينا 2 over 1 يعني m equals 2. بص بقى على المربع الأحمر اللي على اليمين، ده الفخ اللي ناس بتقع فيه: إوعى تقلب القانون وتخلي الـ x فوق، دايماً فرق الـ y في الـ Numerator فوق، وبنفس ترتيب النقطتين. ننزل للسهم الأزرق على خطوة اتنين في الصندوق البرتقالي: نكتب y equals 2 x plus c ونعمل Substitute بأي نقطة منهم، مثلاً النقطة 2 و 5، وركّز إن 2 هي الـ x و 5 هي الـ y، يبقى 5 equals 2 times 2 plus c، يعني 5 equals 4 plus c، نودي الأربعة بعكس الإشارة يطلع الـ y-intercept c equals 1. وفي الصندوق الأخضر تحت نكتب الـ Equation كاملة: y equals 2 x plus 1.',
    examEnglishTerms: ['Slope (m)', 'y-intercept (c)', 'Equation of straight line'],
    firstMoveOptions: [
      { id: 'slope-first', labelEn: 'Compute slope $m = \\frac{y_2 - y_1}{x_2 - x_1}$, then substitute a point for $c$', isCorrect: true },
      { id: 'swap-xy', labelEn: 'Put $(x_2 - x_1)$ in the numerator over $(y_2 - y_1)$', isCorrect: false },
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
      'بص على الـ Right Triangle اللي على شمال السبورة يا آسر! قبل ما تختار $\\sin$ ولا $\\cos$ ولا $\\tan$، سمّي أضلاع المثلث بالنسبة للزاوية $60^{\\circ}$: الضلع اللي في وش الزاوية بالبرتقالي اسمه Opposite ($20\\sqrt{3}$)، والضلع اللي في وش الـ Right Angle ($90^{\\circ}$) بالأحمر اسمه Hypotenuse ($x$)، والتالت اللي جنب الزاوية اسمه Adjacent. بص على جدول Trig Keys على اليمين: عندنا Opposite وعايزين Hypotenuse، يبقى نستخدم $\\sin$! بص تحت في الأخضر: $\\sin 60^{\\circ} = \\frac{\\text{Opposite}}{\\text{Hypotenuse}} = \\frac{20\\sqrt{3}}{x}$، واحنا حافظين من الجدول إن $\\sin 60^{\\circ} = \\frac{\\sqrt{3}}{2}$، نعمل Cross-Multiplication يطير $\\sqrt{3}$ مع $\\sqrt{3}$ ويطلع $x = 40\\text{ cm}$!',
    briefingSpeechAr:
      'بص معايا يا آسر على الـ Right Triangle اللي على شمال السبورة، سؤال الـ Right-Triangle Trigonometry ده بتلات درجات ومحتاج بس تسمّي الأضلاع صح قبل ما تحل. بص على الزاوية 60 degrees باللون الأزرق: الضلع اللي في وشها مباشرة بالبرتقالي اسمه Opposite وطوله 20 square root of 3. الضلع اللي في وش الـ Right Angle 90 degrees بالأحمر اسمه Hypotenuse وده اللي عايزينه x. والضلع اللي جنب الزاوية اسمه Adjacent. بص بقى على صندوق الـ Trig Keys على اليمين: إنت معاك Opposite وعايز Hypotenuse، مين القانون اللي بيربط Opposite مع Hypotenuse؟ هو الـ sine! sin equals Opposite over Hypotenuse. وبص تحت في الجدول على الـ Special Angles اللي لازم تبقى في دماغك زي اسمك: sin 30 equals 1 over 2، و sin 60 equals square root of 3 over 2، و tan 45 equals 1. ننزل للصندوق الأخضر تحت: نكتب sin 60 equals 20 square root of 3 over x، ونساويها بـ square root of 3 over 2، نعمل Cross-Multiplication يروح square root of 3 مع square root of 3 ويطلع x equals 20 times 2 equals 40 cm.',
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
      'بص على السبورة يا آسر: عندنا فوق $\\frac{(x^3)^5}{(x^8)^2}$. في الصندوق الأخضر على الشمال قاعدة Power of a Power: لما يكون في Exponent فوق قوس فيه Exponent، نضرب الـ Exponents في بعض! يعني $(x^3)^5 = x^{15}$ و $(x^8)^2 = x^{16}$. وإوعى تقع في الفخ الأحمر على اليمين وتجمع $3 + 5$! وبعدين بص تحت: في الـ Division لنفس الـ Base نطرح الـ Exponents (الـ Numerator ناقص الـ Denominator): $x^{15 - 16} = x^{-1} = \\frac{1}{x}$ لأن الـ Negative Exponent بينزل تحت في الـ Denominator.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Laws of Exponents في الـ MCQ ده درجة في 10 ثواني. عندنا فوق في الأزرق x cubed all to the power of 5 over x to the power of 8 all squared. بص على الصندوق الأخضر على الشمال: قاعدة Power of a Power بتقول لما تلاقي Exponent فوق قوس جواه Exponent، نضربهم في بعض، يعني 3 times 5 equals 15، و 8 times 2 equals 16. وبص على الفخ الأحمر على اليمين: إوعى تجمع 3 plus 5 وتقول x to the power of 8، ده غلط! دلوقتي بقى عندنا x to the power of 15 over x to the power of 16. بص تحت في الصندوق الكبير: في الـ Division لنفس الـ Base بنطرح الـ Exponent بتاع الـ Numerator ناقص الـ Denominator، يعني 15 minus 16 يدينا negative 1، و x to the power of negative 1 بتساوي 1 over x لأن الـ Negative Exponent بيقلبها وينزلها في الـ Denominator.',
    examEnglishTerms: ['Power of a power', 'Negative exponent', 'Simplest form'],
    firstMoveOptions: [
      { id: 'mult-exp', labelEn: 'Multiply inner and outer exponents for $(x^m)^n$', isCorrect: true },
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
      'بص على السبورة يا آسر: لما يديك $f(x) = 2x^2 - 8x + 7$ ويسألك على الـ x-coordinate بتاع الـ Vertex ($h$)، بص للصندوق الأخضر على الشمال: القانون $h = \\frac{-b}{2a}$. هنا $a = 2$ و $b = -8$، وبص على الفخ الأحمر على اليمين: إوعى تنسى إشارة الـ Negative اللي في القانون مع $-8$! Negative في Negative يدي Positive، يبقى $\\frac{+8}{2 \\times 2} = \\frac{8}{4} = 2$. ولو سألك على الـ Y-axis Intersection (بص تحت): دايماً نعمل Substitute بـ $x = 0$ فيطلع الـ Constant $c$، والنقطة تتكتب $(0, c)$ مش $(c, 0)$!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Vertex والـ Y-intercept بيتكرر كل سنة في الـ MCQ. فوق في الأزرق عندنا f of x equals 2 x squared minus 8 x plus 7، يعني a equals 2 و b equals negative 8 و c equals 7. بص للصندوق الأخضر على الشمال: الـ x-coordinate بتاع الـ Vertex اسمه h وقانونه negative b over 2 a. وبص للفخ الأحمر على اليمين: عشان b أصلاً negative 8، فلما تحط لها negative القانون تبقى negative negative 8 يعني positive 8، نقسمها على 2 times 2 يعني 4، يطلع h equals 2. طب لو سألك على الـ Y-axis Intersection؟ بص في الصندوق اللي تحت: أي نقطة على الـ Y-axis بيكون عندها x equals 0، فتعمل Substitute بـ zero يطير كل الـ x ويفضل c، وتكتب النقطة zero comma c يعني zero and 7، إوعى تعكسها وتكتب 7 and zero.',
    examEnglishTerms: ['Vertex (h, k)', 'Y-axis intersection', 'Coefficient'],
    firstMoveOptions: [
      { id: 'neg-b', labelEn: 'Apply $h = \\frac{-b}{2a}$ or substitute $x = 0$ for Y-axis', isCorrect: true },
      { id: 'b-over-a', labelEn: 'Compute $\\frac{b}{a}$ without the negative sign or factor of $2$', isCorrect: false },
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
      'بص على السبورة يا آسر: عندنا Original Point هي $A(6, -2)$ اتحولت لـ Image Point هي $B(3, -1)$ تحت Dilation مركزه الـ Origin $O(0, 0)$. بص للصندوق الأخضر في النص: القانون الثابت $k = \\frac{\\text{Image}}{\\text{Original}}$ يعني الجديد على القديم! فهنا $\\frac{3}{6} = \\frac{1}{2}$. وبص على الفخ الأحمر على اليمين: إوعى تعكس وتقسم $\\frac{6}{3}$! وتحت على السبورة: لو $k$ بين $0$ و$1$ (زي $\\frac{1}{2}$ أو $50\\%$) يبقى Reduction، ولو $k > 1$ يبقى Enlargement.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Dilation Scale Factor ده مضمون بدرجة كاملة. فوق على الشمال عندنا الـ Original Point وهي A 6 و negative 2، والسهم الأزرق وداها للـ Image Point اللي هي B 3 و negative 1. عشان تجيب الـ Dilation Scale Factor k، بص على الصندوق الأخضر: القانون دايماً Image over Original، يعني الجديد على القديم، مش العكس! نقسم 3 over 6 يطلع 1 over 2، ولو جربت الـ y coordinate negative 1 over negative 2 برضه يديك 1 over 2. بص للفخ الأحمر على اليمين: إوعى تقسم القديم على الجديد وتختار 2. وأخيراً بص للصندوق اللي تحت: لو k بين zero و 1 زي 1 over 2 أو 50 percent يبقى ده Reduction، ولو k أكبر من 1 زي 2 أو 120 percent يبقى Enlargement.',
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
      'بص على المثلثين الـ Similar فوق في السبورة يا آسر: المثلث الصغير أضلاعه $3$ و$4$ و$5$ يعني الـ $\\text{Perimeter } P = 12$، والـ Corresponding Side لـ $3$ في المثلث الكبير طوله $6$. بص للصندوق الأخضر تحت على الشمال: الـ Perimeter Ratio بيساوي الـ Scale Factor $k$ زي ما هو من غير Square! يعني $k = \\frac{6}{3} = 2$، إذن الـ Perimeter بتاع الكبير $= 2 \\times 12 = 24\\text{ cm}$. وبص للفخ الأحمر على اليمين: الـ $k^2$ ده للـ Area Ratio بس، إوعى تعمل Square لـ $k$ لما يطلب Perimeter!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، عندنا فوق Similar Triangles: الصغير أضلاعه 3 و4 و5 فالـ Perimeter بتاعه بيساوي 12، والـ Corresponding Side للـ 3 في المثلث الكبير طوله 6. بص بقى على الفرق بين الصندوق الأخضر على الشمال والصندوق الأحمر على اليمين: لما السؤال يطلب Perimeter، الـ Perimeter Ratio بيساوي الـ Scale Factor k زي ما هو، من غير Square! نحسب k equals 6 over 3 equals 2، نضرب 2 في الـ Perimeter بتاع الصغير 12 يطلع الـ Perimeter بتاع الكبير 24 cm. إنما الصندوق الأحمر على اليمين بيفكرك: إمتى بنعمل k squared؟ في حالة الـ Area Ratio بس! فاقرأ كلمة Perimeter ولا Area كويس جداً قبل ما تختار.',
    examEnglishTerms: ['Similar polygons', 'Perimeter ratio', 'Scale factor'],
    firstMoveOptions: [
      { id: 'same-k', labelEn: 'Use perimeter ratio equal to the side ratio $k$', isCorrect: true },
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
      'بص على السبورة يا آسر: لما يديك فوق في الأزرق $3^y = 2$ ويطلب $9^y$، ماتحاولش تحسب $y$ بكام! امشي مع السهم الأزرق لخطوة 1: حوّل الـ Base الكبير $9$ لـ Power من الـ Base الصغير $3$، يعني $9^y = (3^2)^y$، وبدّل الـ Exponents تبقى $(3^y)^2$. دلوقتي بص على الصندوق الأخضر تحت: اعمل Substitute شيل $3^y$ وحط مكانها $2$ تبقى $(2)^2 = 4$! وبص على الفخ الأحمر على اليمين: إوعى تضرب $3 \\times 2$، ده Power مش ضرب عادي!',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Power Substitution ده ذكي وبسيط جداً. فوق في الأزرق بيقولك لو 3 to the power of y equals 2، عايزين قيمة 9 to the power of y. إوعى تضيع وقتك تحاول تعرف y بكام! انزل مع السهم الأزرق لخطوة واحد: حوّل الـ Base الكبير 9 لـ Power من الـ Base الصغير 3، الـ 9 هي 3 squared، فتبقى 3 squared all to the power of y، ونقدر نبدل الـ Exponents جوه وبره فتبقى 3 to the power of y all squared. دلوقتي انزل للصندوق الأخضر تحت: إنت عارف أصلاً إن 3 to the power of y بتساوي 2، فتعمل Substitute تحط 2 تبقى 2 squared equals 4. وبص للفخ الأحمر على اليمين: ناس بتستعجل وتضرب 3 times 2 وتختار 6، غلط! دايماً حوّل الـ Base الكبير لـ Power وبعدين اعمل Substitute.',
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
      'بص على الكسر اللي فوق في السبورة يا آسر: $f(x) = \\frac{x - 3}{(x - 3)(x + 3)}$. عشان نجيب الـ Set of Zeroes $Z(f)$ نبص للسهمين: السهم الأخضر بيقول الـ Numerator Zeroes هي $\\{3\\}$، والسهم الأحمر بيقول الـ Denominator Zeroes هي $\\{3, -3\\}$. دلوقتي بص على القاعدة في الصندوق البرتقالي: $Z(f) = Z(\\text{Numerator}) \\setminus Z(\\text{Denominator})$! الرقم $3$ موجود تحت في المربع الأحمر يعني Excluded من الـ Domain، فلما نشيله من $\\{3\\}$ مابيفضلش ولا رقم، فتطلع الإجابة $\\varnothing$ (Empty Set)! وبص تحت في الأزرق: أي Constant Function زي $f(x) = 3$ أو $x^2 + 4$ عمرها ما بتساوي $0$ في $\\mathbb{R}$، فبرضه $Z(f) = \\varnothing$.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Set of Zeroes فيه فخ مشهور جداً بيجي في الامتحانات. بص للكسر فوق على الشمال: f of x equals x minus 3 over x minus 3 times x plus 3. امشي مع السهم الأخضر: اللي بيخلّي الـ Numerator يساوي zero هو الرقم 3. وامشي مع السهم الأحمر: اللي بيخلّي الـ Denominator يساوي zero هما 3 و negative 3. انزل بقى للصندوق البرتقالي في النص: القاعدة بتقول إن الـ Set of Zeroes هي الـ Numerator Zeroes minus الـ Denominator Zeroes. يعني لو الرقم بيخلّي فوق وتحت يساووا zero مع بعض، الـ Denominator يكسب ويطرده بره! هنا الـ 3 موجودة في المربع الأحمر بتاع الـ Denominator، فماينفعش ناخدها، فمابيفضلش حاجة وتبقى الإجابة Empty Set أو phi. وكمان بص في الصندوق الأزرق تحت: لو الـ Function Constant زي f of x equals 3 أو x squared plus 4، دول عمرهم ما بيساووا zero في الـ Real Numbers، فالـ Set of Zeroes بتاعتهم برضه Empty Set phi.',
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
      'بص على السبورة يا آسر: عندنا قاعدتين ذهبيتين في الـ Trigonometry للـ MCQ. قاعدة 1 فوق في الأزرق: لو قالك $\\sin A = \\cos B$ والزاويتين Acute Angles، يبقى دول Complementary Angles ومجموعهم $90^{\\circ}$ على طول: $A + B = 90^{\\circ}$! شوف المثال في الأخضر: $\\sin 40^{\\circ} = \\cos y$، يبقى $40 + y = 90$ ومنها $y = 50^{\\circ}$ (وإوعى تقع في الفخ الأحمر تحت وتساويهم ببعض!). قاعدة 2 في البرتقالي: $\\tan \\theta = \\frac{\\sin \\theta}{\\cos \\theta}$، يعني لو معاك $\\sin$ و $\\cos$ تقسمهم على بعض تجيب $\\tan$ في ثانية.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، عندك قاعدتين هنا في الـ Trigonometry بيخلصوا سؤال الـ MCQ في ثواني. قاعدة واحد فوق في المربع الأزرق: لو قالك sin A equals cos B والزاويتين Acute Angles، يبقى دول Complementary Angles ومجموعهم 90 degrees، يعني A plus B equals 90 degrees. انزل للمثال في الصندوق الأخضر: لو sin 40 equals cos y، نكتب 40 plus y equals 90، تطلع y equals 50 degrees على طول. وإوعى تقع في الفخ الأحمر تحت على اليمين وتقول A equals B، ده غلط! وقاعدة اتنين تحت على الشمال في البرتقالي: tan theta equals sin theta over cos theta، فلو اداك sin و cos تقسمهم على بعض تطلع tan مباشرة.',
    examEnglishTerms: ['Acute angle', 'tan θ = sin θ / cos θ', 'Complementary'],
    firstMoveOptions: [
      { id: 'sum90', labelEn: 'Use $A + B = 90^{\\circ}$ when $\\sin A = \\cos B$ for acute angles', isCorrect: true },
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
      'بص على السبورة يا آسر: أول اختصار فوق في الأزرق لو المعادلة في الـ Standard Form $ax + by + c = 0$ (يعني $x$ و $y$ في نفس الطرف)، الـ Slope هو $m = \\frac{-a}{b}$. بعد ما تجيب الـ Slope، بص للمربعين اللي في النص: لو الخطين Parallel Lines (الأخضر) يبقى نفس الـ Slope ($m_1 = m_2$). ولو Perpendicular Lines (البرتقالي) تعمل حركتين (Flip & Negate — Negative Reciprocal)، يعني $\\frac{3}{4}$ تبقى $-\\frac{4}{3}$! وتحت في الأحمر: لو اداك الـ Inclination Angle $\\theta$ يبقى $m = \\tan \\theta$، ولو الخط Perpendicular على الـ x-axis يبقى Vertical Line والـ Slope بتاعه Undefined.',
    briefingSpeechAr:
      'بص معايا يا آسر على السبورة، سؤال الـ Slope of a Straight Line ليه تلات مفاتيح قدامك. المفتاح الأول فوق في الأزرق: لو المعادلة جاية في الـ Standard Form a x plus b y plus c equals 0 يعني x و y في نفس الناحية، تجيب الـ Slope بسرعة بالقانون m equals negative a over b. بعد كده بص للمربعين اللي في النص: في المربع الأخضر، لو الخطين Parallel Lines يبقى ليهم نفس الـ Slope m1 equals m2. إنما في المربع البرتقالي، لو Perpendicular Lines، تعمل حركتين: Flip and Negate يعني Negative Reciprocal، تقلب الكسر وتعكس إشارته، فمثلاً 3 over 4 تقلبها وتغير إشارتها تبقى negative 4 over 3. وأخيراً بص في المربع الأحمر تحت: لو اداك الـ Inclination Angle theta مع الـ positive x-axis يبقى m equals tan theta زي tan 45 equals 1، ولو خط Perpendicular على الـ x-axis يبقى Vertical Line والـ Slope بتاعه Undefined.',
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
      'بص على الـ Stem-and-Leaf Diagram فوق على الشمال في السبورة يا آسر! الـ Key بيقول $2 \\mid 8$ معناها $28$. يعني الـ Max Value مش $2$ — لأ ده $3 \\mid 2$ يعني $32$! والـ Min Value هو $1 \\mid 3$ يعني $13$. بص للصندوق الأخضر على اليمين: $\\text{Range} = \\text{Max} - \\text{Min} = 32 - 13 = 19$. وبص تحت في الصندوق الكبير على الـ Interquartile Range (IQR): القانون $\\text{IQR} = Q_3 - Q_1$، يعني لو عايز الـ Upper Quartile $Q_3$ تجمع $Q_1 + \\text{IQR}$ (زي $29 + 8.5 = 37.5$). وإوعى تقع في الفخ الأحمر تحت وتطرح الـ Leaf بس من غير الـ Stem!',
    briefingSpeechAr:
      'بص معايا يا آسر على الـ Stem-and-Leaf Diagram اللي فوق على شمال السبورة، سؤال الـ Statistics في الـ MCQ ده مضمون تماماً. اقرأ الـ Key في الصندوق الأخضر على اليمين: 2 line 8 معناها 28، يعني الـ Stem هو خانة العشرات والـ Leaf هو خانة الآحاد. فنبص على آخر صف في الجدول 3 و 2 يبقى الـ Max Value هي 32، وأول صف 1 و 3 يبقى الـ Min Value هي 13. نحسب الـ Range يطلع 32 minus 13 بيساوي 19. إوعى تقع في الفخ الأحمر اللي تحت وتطرح الـ Leaves لوحدها من غير الـ Stems! وانزل كمان للصندوق الكبير تحت عشان الـ Interquartile Range IQR: قانونه IQR equals Q3 minus Q1. فلو اداك الـ Lower Quartile Q1 بـ 29 والـ IQR بـ 8.5 وطلب الـ Upper Quartile Q3، تجمعهم على طول 29 plus 8.5 equals 37.5.',
    examEnglishTerms: ['Range', 'Stem-and-leaf', 'Interquartile range (IQR)', 'Upper quartile Q₃'],
    firstMoveOptions: [
      { id: 'max-min', labelEn: 'Identify max and min with stems (or $Q_3 = Q_1 + \\text{IQR}$)', isCorrect: true },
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
