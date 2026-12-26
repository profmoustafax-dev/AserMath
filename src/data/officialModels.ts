import type { ArchetypeId } from '../engine/math/types';

export interface OfficialModelQuestionSummary {
  qNum: number;
  archetypeId: ArchetypeId;
  marks: number;
  stemLatex: string;
  officialAnswerLatex: string;
  /** Memorization Detector echo value from the printed booklet */
  bookletEcho: string;
  /** False when the summary stem omits a diagram/table and shouldn't be served standalone in GuidedMissionHost */
  selfContained?: boolean;
}

export interface OfficialGuidingModel {
  modelNumber: number;
  titleEn: string;
  broadcastLabel: string;
  pagesLabel: string;
  /** Holdout lock: Models 12, 13, 14 are strictly SEALED for Layer 4 Hermetic Mirror Exams! */
  isSealedMirror: boolean;
  authority: 'official';
  highlights: OfficialModelQuestionSummary[];
}

/**
 * All 13 Official Guiding Models extracted from:
 * 01_Math_EN__Questions_13Models_p91-116.pdf & 01_Math_EN__Answers_13Models_p438-473.pdf
 * (Numbered Models 1–9, 11, 12, 13, 14 in the MOE booklet).
 * Models 12, 13, and 14 are strictly SEALED for Layer 4 Mirror Exams!
 */
export const OFFICIAL_MODELS: OfficialGuidingModel[] = [
  {
    modelNumber: 1,
    titleEn: 'Guiding Model 1',
    broadcastLabel: 'Nov 22, 2026 · Madrasetna',
    pagesLabel: 'Q p.91–92 · A p.438–440',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '5^{2x-1} = 125', officialAnswerLatex: '\\{2\\}', bookletEcho: '2' },
      { qNum: 11, archetypeId: 'M11', marks: 2, stemLatex: 'f(x)=\\frac{x+6}{x^2-ax+36},\\; D=\\mathbb{R}\\setminus\\{6\\}', officialAnswerLatex: 'a = 12', bookletEcho: '12' },
      { qNum: 12, archetypeId: 'M12', marks: 2, stemLatex: '\\text{Line through } (3,7)\\text{ and }(2,5)', officialAnswerLatex: 'y = 2x + 1', bookletEcho: '2x+1' },
      { qNum: 13, archetypeId: 'M13', marks: 3, stemLatex: '\\frac{x^2-4}{x^2-x-2} \\div \\frac{x^2+5x+6}{x^2+2x-3}', officialAnswerLatex: '\\frac{x-1}{x+1},\\; D=\\mathbb{R}\\setminus\\{-3,-2,-1,1,2\\}', bookletEcho: '(x-1)/(x+1)' },
      { qNum: 14, archetypeId: 'M14', marks: 3, stemLatex: '\\sin 60^{\\circ} = \\frac{20\\sqrt{3}}{x}', officialAnswerLatex: 'x = 40\\text{ cm}', bookletEcho: '40' },
      { qNum: 15, archetypeId: 'M15', marks: 3, stemLatex: '\\sigma \\text{ for } 11, 9, 7, 5, 3', officialAnswerLatex: '\\bar{x}=7,\\; \\sigma = 2\\sqrt{2}', bookletEcho: '2.83' },
      { qNum: 16, archetypeId: 'M16', marks: 3, stemLatex: 'AB \\parallel DC,\\; AB=6,\\; CD=4,\\; AE=7.5', officialAnswerLatex: '\\triangle ABE \\sim \\triangle CDE,\\; EC = 5\\text{ cm}', bookletEcho: '5' },
      { qNum: 17, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = (x+3)^2 - 1', officialAnswerLatex: '\\text{Vertex } (-3,-1),\\; \\min = -1', bookletEcho: '(-3,-1)' },
    ],
  },
  {
    modelNumber: 2,
    titleEn: 'Guiding Model 2',
    broadcastLabel: 'Nov 23, 2026 · Madrasetna',
    pagesLabel: 'Q p.93–94 · A p.441–443',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M13', marks: 2, stemLatex: '\\frac{x^2-4}{x^2-3x+2} \\div \\frac{x^2+5x+6}{x^2+2x-3}', officialAnswerLatex: '1,\\; D=\\mathbb{R}\\setminus\\{-3,-2,1,2\\}', bookletEcho: '1' },
      { qNum: 11, archetypeId: 'M10', marks: 2, stemLatex: '\\frac{8^x \\times 9^x}{18^x} = 64', officialAnswerLatex: 'x = 3', bookletEcho: '3' },
      { qNum: 12, archetypeId: 'M14', marks: 2, stemLatex: '\\triangle DEF,\\; DE=7,\\; DF=25', officialAnswerLatex: 'EF = 24,\\; \\sin^2 F + \\cos^2 F = 1', bookletEcho: '24' },
      { qNum: 13, archetypeId: 'M15', marks: 3, stemLatex: '\\sigma \\text{ for } 3, 5, 7, 9, 11', officialAnswerLatex: '\\bar{x}=7,\\; \\sigma=2\\sqrt{2}', bookletEcho: '2.8' },
      { qNum: 14, archetypeId: 'M12', marks: 3, stemLatex: '\\text{Find the equation of the line through } (4,5) \\text{ and } (8,3)', officialAnswerLatex: 'x + 2y = 14', bookletEcho: 'x+2y=14' },
      { qNum: 15, archetypeId: 'M16', marks: 3, stemLatex: '\\triangle ADE \\sim \\triangle ABC\\text{ (SAS)}', officialAnswerLatex: 'BC = 21\\text{ cm}', bookletEcho: '21', selfContained: false },
      { qNum: 17, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = (x-2)^2 + 1', officialAnswerLatex: '\\text{Vertex }(2,1),\\; \\min = 1', bookletEcho: '(2,1)' },
    ],
  },
  {
    modelNumber: 3,
    titleEn: 'Guiding Model 3',
    broadcastLabel: 'Nov 27, 2026 · Madrasetna',
    pagesLabel: 'Q p.95–96 · A p.444–446',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '\\frac{7^n \\times 27^n}{21^n} = 81', officialAnswerLatex: '\\{2\\}', bookletEcho: '2' },
      { qNum: 11, archetypeId: 'M14', marks: 2, stemLatex: '2\\cos(\\theta + 20)^{\\circ} = \\tan 45^{\\circ}', officialAnswerLatex: '\\theta = 40^{\\circ}', bookletEcho: '40' },
      { qNum: 13, archetypeId: 'M12', marks: 3, stemLatex: '\\text{Through }(2,-3) \\parallel 2x - y + 1 = 0', officialAnswerLatex: 'y = 2x - 7', bookletEcho: '2x-7' },
      { qNum: 14, archetypeId: 'M13', marks: 3, stemLatex: '\\frac{x^2+2x+1}{1-x^2} \\div \\frac{x^2+5x+4}{x^2+3x-4}', officialAnswerLatex: '-1,\\; D=\\mathbb{R}\\setminus\\{-4,-1,1\\}', bookletEcho: '-1' },
      { qNum: 15, archetypeId: 'M16', marks: 3, stemLatex: 'AE \\parallel DC,\\; AB=x+3,\\; BC=2x-8', officialAnswerLatex: 'x = 7', bookletEcho: '7', selfContained: false },
      { qNum: 16, archetypeId: 'M15', marks: 3, stemLatex: '\\text{Frequency table ages of 10 children}', officialAnswerLatex: '\\bar{x}=11,\\; \\sigma=\\sqrt{3}\\approx 1.7', bookletEcho: '1.7', selfContained: false },
      { qNum: 17, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = 2x - x^2', officialAnswerLatex: '\\text{Vertex }(1,1),\\; \\max = 1', bookletEcho: '(1,1)' },
    ],
  },
  {
    modelNumber: 4,
    titleEn: 'Guiding Model 4',
    broadcastLabel: 'Nov 28, 2026 · Madrasetna',
    pagesLabel: 'Q p.97–98 · A p.447–449',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '4^{x^2-9} = 1', officialAnswerLatex: '\\{-3, 3\\}', bookletEcho: '-3,3' },
      { qNum: 12, archetypeId: 'M11', marks: 2, stemLatex: 'f(x)=\\frac{x+a}{x-b},\\; f(2)\\text{ undef},\\; f(5)=2', officialAnswerLatex: 'a=1,\\; b=2', bookletEcho: '1,2' },
      { qNum: 13, archetypeId: 'M11', marks: 3, stemLatex: '\\text{Common domain of } \\frac{x^2+7x}{x^2-49},\\; \\frac{x-7}{x^2-10x+21}', officialAnswerLatex: '\\mathbb{R}\\setminus\\{-7,3,7\\}', bookletEcho: '-7,3,7' },
      { qNum: 15, archetypeId: 'M12', marks: 3, stemLatex: '\\text{Through }(0,-2) \\perp y = x - 2', officialAnswerLatex: 'y + x = -2', bookletEcho: '-x-2' },
      { qNum: 16, archetypeId: 'M13', marks: 3, stemLatex: '\\frac{x^2+x-20}{x-3} \\times \\frac{2x^2-6x}{x^2+3x-10}', officialAnswerLatex: '\\frac{2x(x-4)}{x-2},\\; D=\\mathbb{R}\\setminus\\{-5,2,3\\}', bookletEcho: '2x(x-4)/(x-2)' },
      { qNum: 17, archetypeId: 'M15', marks: 3, stemLatex: '\\text{Frequency table internet GB (30 days)}', officialAnswerLatex: '\\bar{x}=18,\\; \\sigma\\approx 3.6', bookletEcho: '3.6', selfContained: false },
    ],
  },
  {
    modelNumber: 5,
    titleEn: 'Guiding Model 5',
    broadcastLabel: 'Nov 29, 2026 · Madrasetna',
    pagesLabel: 'Q p.99–100 · A p.450–452',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '\\frac{7^{-x} \\times 25^{2x} \\times 3^{4x}}{49^x \\times 15^{4x}}', officialAnswerLatex: '\\frac{1}{7^{3x}},\\; \\text{at } x=1: \\frac{1}{343}', bookletEcho: '1/343' },
      { qNum: 11, archetypeId: 'M17', marks: 2, stemLatex: 'f(x) = x^2 - 2x - 3', officialAnswerLatex: '\\text{Vertex }(1,-4),\\; \\min = -4', bookletEcho: '(1,-4)' },
      { qNum: 13, archetypeId: 'M13', marks: 3, stemLatex: '\\text{Rhombus Base} = \\frac{x^2-3x-4}{x^2-2x} \\div \\frac{x^2-7x+12}{x^2-2x}', officialAnswerLatex: '\\frac{x+1}{x-3}', bookletEcho: '(x+1)/(x-3)' },
      { qNum: 14, archetypeId: 'M12', marks: 3, stemLatex: '\\text{Find the equation of the line through }(6,2) \\parallel 7x+3y+1=0', officialAnswerLatex: 'y = -\\frac{7}{3}x + 16', bookletEcho: 'y=-7/3x+16' },
      { qNum: 15, archetypeId: 'M16', marks: 3, stemLatex: 'ABCD\\text{ parallelogram, } \\triangle ABF \\sim \\triangle DEF', officialAnswerLatex: '\\text{Perimeter } = 36\\text{ cm}', bookletEcho: '36', selfContained: false },
      { qNum: 17, archetypeId: 'M15', marks: 3, stemLatex: '\\sigma \\text{ for } 18, 12, 15, 17, 13', officialAnswerLatex: '\\bar{x}=15,\\; \\sigma\\approx 2.28', bookletEcho: '2.28' },
    ],
  },
  {
    modelNumber: 6,
    titleEn: 'Guiding Model 6',
    broadcastLabel: 'Dec 3, 2026 · Madrasetna 2',
    pagesLabel: 'Q p.101–102 · A p.453–454',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '\\frac{2^4 \\times 2^{x-4}}{16^{x-2}}', officialAnswerLatex: '2^{8-3x},\\; \\text{at } x=1: 32', bookletEcho: '32' },
      { qNum: 11, archetypeId: 'M11', marks: 2, stemLatex: 'f(x)=g(x)\\text{ on common domain}', officialAnswerLatex: '\\mathbb{R}\\setminus\\{-4,-3,4\\}', bookletEcho: '-4,-3,4', selfContained: false },
      { qNum: 12, archetypeId: 'M12', marks: 2, stemLatex: '\\text{Through }(0,-2) \\perp y = x - 2', officialAnswerLatex: 'y = -x - 2', bookletEcho: 'y=-x-2' },
      { qNum: 13, archetypeId: 'M13', marks: 3, stemLatex: '\\frac{x^2+x}{x^2+3x+2} + \\frac{2x}{x^2+2x}', officialAnswerLatex: '1,\\; D=\\mathbb{R}\\setminus\\{-2,-1,0\\}', bookletEcho: '1' },
      { qNum: 14, archetypeId: 'M16', marks: 3, stemLatex: '\\triangle ABC \\sim \\triangle DBE\\text{ (SAS)}', officialAnswerLatex: 'x = 6\\text{ cm}', bookletEcho: '6', selfContained: false },
      { qNum: 16, archetypeId: 'M15', marks: 3, stemLatex: '\\sigma \\text{ for } 17, 12, 18, 13, 16, 14', officialAnswerLatex: '\\bar{x}=15,\\; \\sigma\\approx 2.16', bookletEcho: '2.16' },
      { qNum: 17, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = x^2 - 3', officialAnswerLatex: '\\text{Vertex }(0,-3),\\; \\min = -3', bookletEcho: '(0,-3)' },
    ],
  },
  {
    modelNumber: 7,
    titleEn: 'Guiding Model 7',
    broadcastLabel: 'Dec 5, 2026 · Madrasetna 2',
    pagesLabel: 'Q p.103–104 · A p.455–456',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '\\frac{a^4 \\times (a^{-1})^4}{(a^2)^5 \\times (a^5)^{-2}}', officialAnswerLatex: '1\\;(a\\neq 0)', bookletEcho: '1' },
      { qNum: 11, archetypeId: 'M12', marks: 2, stemLatex: '\\text{Parallel to }(2,5),(3,7),\\; c=2', officialAnswerLatex: '2x - y = -2', bookletEcho: '2x+2' },
      { qNum: 13, archetypeId: 'M13', marks: 3, stemLatex: '\\frac{x^2-x-2}{x^2-4x-5} \\div \\frac{x^2-4}{x^2-3x-10}', officialAnswerLatex: '1,\\; D=\\mathbb{R}\\setminus\\{-2,-1,2,5\\}', bookletEcho: '1' },
      { qNum: 15, archetypeId: 'M15', marks: 3, stemLatex: '\\sigma \\text{ for } 12, 18, 17, 15, 13', officialAnswerLatex: '\\bar{x}=15,\\; \\sigma\\approx 2.28', bookletEcho: '2.28' },
      { qNum: 17, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = (x-2)^2 + 3', officialAnswerLatex: '\\text{Vertex }(2,3),\\; \\min = 3', bookletEcho: '(2,3)' },
    ],
  },
  {
    modelNumber: 8,
    titleEn: 'Guiding Model 8',
    broadcastLabel: 'Dec 6, 2026 · Madrasetna 2',
    pagesLabel: 'Q p.105–106 · A p.457–458',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '\\frac{8^x \\times 9^x}{18^x} = 64', officialAnswerLatex: 'x = 3', bookletEcho: '3' },
      { qNum: 12, archetypeId: 'M14', marks: 2, stemLatex: '\\frac{\\cos 4\\theta}{\\sin 2\\theta} = 1', officialAnswerLatex: '\\theta = 15^{\\circ}', bookletEcho: '15' },
      { qNum: 13, archetypeId: 'M11', marks: 3, stemLatex: 'f(x)=\\frac{x^2-3x}{x^2-6x+9},\\; g(x)=\\frac{4x}{4x-12}', officialAnswerLatex: 'f=g,\\; D=\\mathbb{R}\\setminus\\{3\\}', bookletEcho: '3' },
      { qNum: 15, archetypeId: 'M16', marks: 3, stemLatex: '\\triangle ABD \\sim \\triangle CBA\\text{ (SAS)}', officialAnswerLatex: 'x = 6', bookletEcho: '6', selfContained: false },
      { qNum: 16, archetypeId: 'M15', marks: 3, stemLatex: '\\sigma \\text{ for } 8, 11, 13, 6, 7', officialAnswerLatex: '\\bar{x}=9,\\; \\sigma\\approx 2.6', bookletEcho: '2.6' },
      { qNum: 17, archetypeId: 'M12', marks: 3, stemLatex: '\\text{Area } \\triangle ABC = 12 \\implies \\text{eq. of } AC', officialAnswerLatex: 'y = \\frac{3}{2}x + 8', bookletEcho: 'y=3/2x+8', selfContained: false },
    ],
  },
  {
    modelNumber: 9,
    titleEn: 'Guiding Model 9',
    broadcastLabel: 'Madrasetna 2 Slides',
    pagesLabel: 'Q p.107–108 · A p.459–461',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '7^{2x-1} = \\frac{1}{49}', officialAnswerLatex: 'x = -\\frac{1}{2}', bookletEcho: '-0.5' },
      { qNum: 12, archetypeId: 'M12', marks: 2, stemLatex: '\\text{Find the equation of the line through }(-4,3) \\perp -y = 4x + 1', officialAnswerLatex: 'x - 4y = -16', bookletEcho: 'x-4y=-16' },
      { qNum: 13, archetypeId: 'M14', marks: 3, stemLatex: '\\text{Right }\\triangle ABC,\\; AB=10,\\; AC=6', officialAnswerLatex: 'CB=8,\\; \\sin a\\cos b + \\cos a\\sin b = 1', bookletEcho: '8' },
      { qNum: 14, archetypeId: 'M13', marks: 3, stemLatex: '\\frac{x^2-2x}{2x^2-x-6} \\div \\frac{2x^2-3x}{4x^2-9}', officialAnswerLatex: '1,\\; D=\\mathbb{R}\\setminus\\{-\\frac{3}{2},0,\\frac{3}{2},2\\}', bookletEcho: '1' },
      { qNum: 16, archetypeId: 'M15', marks: 3, stemLatex: '\\sigma \\text{ for } 25, 20, 18, 15, 12', officialAnswerLatex: '\\bar{x}=18,\\; \\sigma\\approx 4.43', bookletEcho: '4.43' },
      { qNum: 17, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = x^2 - 3x - 4', officialAnswerLatex: '\\text{Vertex }(1.5,-6.25),\\; \\min = -6.25', bookletEcho: '(1.5,-6.25)' },
    ],
  },
  {
    modelNumber: 11,
    titleEn: 'Guiding Model 11',
    broadcastLabel: 'Madrasetna 2 Slides',
    pagesLabel: 'Q p.109–110 · A p.462–464',
    isSealedMirror: false,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '3^{x^2} = 81^{3-x}', officialAnswerLatex: '\\{-6, 2\\}', bookletEcho: '-6,2' },
      { qNum: 11, archetypeId: 'M13', marks: 2, stemLatex: '\\frac{x}{x+3} \\div \\frac{x^2}{x^2+3x}', officialAnswerLatex: '1,\\; D=\\mathbb{R}\\setminus\\{-3,0\\}', bookletEcho: '1' },
      { qNum: 12, archetypeId: 'M14', marks: 2, stemLatex: '\\cos 4\\theta = \\frac{1}{2}', officialAnswerLatex: '\\theta = 15^{\\circ}', bookletEcho: '15' },
      { qNum: 13, archetypeId: 'M11', marks: 3, stemLatex: '\\text{Common domain of } g, k, f', officialAnswerLatex: '\\mathbb{R}\\setminus\\{-3,0,3\\}', bookletEcho: '-3,0,3', selfContained: false },
      { qNum: 15, archetypeId: 'M12', marks: 3, stemLatex: '\\text{Find the equation of the line through }(6,1)\\text{ and }(8,-4)', officialAnswerLatex: 'y = -\\frac{5}{2}x + 16', bookletEcho: 'y=-5/2x+16' },
      { qNum: 17, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = (x+3)^2 - 1', officialAnswerLatex: '\\text{Vertex }(-3,-1),\\; \\min = -1', bookletEcho: '(-3,-1)' },
    ],
  },
  // === SEALED HOLDOUT MIRRORS (MODELS 12, 13, 14) — NEVER SHOWN IN PRACTICE! ===
  {
    modelNumber: 12,
    titleEn: 'Guiding Model 12 (Sealed Mirror Holdout)',
    broadcastLabel: 'Madrasetna 2 · Held Back for Layer 4',
    pagesLabel: 'Q p.111–112 · A p.465–467',
    isSealedMirror: true,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '\\text{Parallelogram } ABCD:\\; 3^{x-1} = 27 \\implies x = ?', officialAnswerLatex: 'x = 4', bookletEcho: '4', selfContained: false },
      { qNum: 11, archetypeId: 'M11', marks: 2, stemLatex: 'f(x) = \\frac{x^2 - 3x}{x^2 - 6x + 9},\\; g(x) = \\frac{4x}{4x - 12},\\; \\text{prove } f = g', officialAnswerLatex: 'f = g = \\frac{x}{x-3},\\; D = \\mathbb{R}\\setminus\\{3\\}', bookletEcho: '3' },
      { qNum: 12, archetypeId: 'M14', marks: 2, stemLatex: '2x \\tan 45^{\\circ} \\cos 30^{\\circ} = \\tan 60^{\\circ}', officialAnswerLatex: 'x = 1', bookletEcho: '1' },
      { qNum: 13, archetypeId: 'M13', marks: 3, stemLatex: 'f(x) = \\frac{x^2 + x - 20}{x - 4} \\times \\frac{x - 3}{2x + 10}', officialAnswerLatex: '\\frac{x-3}{2},\\; D = \\mathbb{R}\\setminus\\{-5, 4\\}', bookletEcho: '(x-3)/2' },
      { qNum: 14, archetypeId: 'M16', marks: 3, stemLatex: '\\text{Prove } \\triangle AXY \\sim \\triangle ABC\\text{ and find } XC', officialAnswerLatex: 'AC = 8\\text{ cm},\\; XC = 3\\text{ cm}', bookletEcho: '3', selfContained: false },
      { qNum: 15, archetypeId: 'M12', marks: 3, stemLatex: '\\text{Line through } (6, 4)\\text{ with slope } m = \\frac{1}{2}', officialAnswerLatex: 'y = \\frac{1}{2}x + 1', bookletEcho: 'y=1/2x+1' },
      { qNum: 16, archetypeId: 'M15', marks: 3, stemLatex: '\\sigma \\text{ for } 25, 20, 18, 15, 12', officialAnswerLatex: '\\bar{x} = 18,\\; \\sigma = \\sqrt{19.6} \\approx 4.43', bookletEcho: '4.43' },
      { qNum: 17, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = (x - 2)^2 + 4', officialAnswerLatex: '\\text{Vertex } (2, 4),\\; x = 2,\\; \\min = 4', bookletEcho: '(2,4)' },
    ],
  },
  {
    modelNumber: 13,
    titleEn: 'Guiding Model 13 (Sealed Mirror Holdout)',
    broadcastLabel: 'Madrasetna 2 · Held Back for Layer 4',
    pagesLabel: 'Q p.113–114 · A p.468–470',
    isSealedMirror: true,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '\\frac{(m^5)^5}{(-m^2)^6}\\;(m \\neq 0)', officialAnswerLatex: 'm^{13}', bookletEcho: 'm^13' },
      { qNum: 11, archetypeId: 'M11', marks: 2, stemLatex: 'f(x) = \\frac{x^2 - 3x}{x^2 - 6x + 9},\\; g(x) = \\frac{4x}{4x - 12},\\; \\text{prove } f = g', officialAnswerLatex: 'f = g = \\frac{x}{x-3},\\; D = \\mathbb{R}\\setminus\\{3\\}', bookletEcho: '3' },
      { qNum: 12, archetypeId: 'M14', marks: 2, stemLatex: '\\text{Prove } \\sin^2 30^{\\circ} = 5\\cos^2 60^{\\circ} - \\tan^2 45^{\\circ}', officialAnswerLatex: '\\text{LHS} = \\text{RHS} = \\frac{1}{4}', bookletEcho: '1/4' },
      { qNum: 13, archetypeId: 'M13', marks: 3, stemLatex: 'f(x) = \\frac{x^2 + x - 20}{x - 3} \\times \\frac{2x^2 - 6x}{x^2 + 3x - 10}', officialAnswerLatex: '\\frac{2x(x-4)}{x-2},\\; D = \\mathbb{R}\\setminus\\{-5, 2, 3\\}', bookletEcho: '2x(x-4)/(x-2)' },
      { qNum: 14, archetypeId: 'M12', marks: 3, stemLatex: '\\text{Line through } (1, 4) \\perp 2x + y + 3 = 0', officialAnswerLatex: 'y = \\frac{1}{2}x + \\frac{7}{2}', bookletEcho: 'y=1/2x+7/2' },
      { qNum: 15, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = (x - 1)^2 + 2', officialAnswerLatex: '\\text{Vertex } (1, 2),\\; x = 1,\\; \\min = 2', bookletEcho: '(1,2)' },
      { qNum: 16, archetypeId: 'M16', marks: 3, stemLatex: 'XY = 4,\\; XM = 3,\\; LZ = ML = 6,\\; YZ = 8 \\implies \\triangle XYM \\sim \\triangle XZL', officialAnswerLatex: 'MY = 2\\text{ cm}', bookletEcho: '2', selfContained: false },
      { qNum: 17, archetypeId: 'M15', marks: 3, stemLatex: '\\sigma \\text{ for } 12, 18, 17, 15, 13', officialAnswerLatex: '\\bar{x} = 15,\\; \\sigma = \\sqrt{5.2} \\approx 2.28', bookletEcho: '2.28' },
    ],
  },
  {
    modelNumber: 14,
    titleEn: 'Guiding Model 14 (Sealed Mirror Holdout)',
    broadcastLabel: 'Madrasetna 2 · Held Back for Layer 4',
    pagesLabel: 'Q p.115–116 · A p.471–473',
    isSealedMirror: true,
    authority: 'official',
    highlights: [
      { qNum: 10, archetypeId: 'M10', marks: 2, stemLatex: '\\frac{4^x \\times 2^{x-4}}{16^{x-2}},\\; \\text{evaluate at } x = 1', officialAnswerLatex: '\\frac{16}{2^x},\\; \\text{at } x = 1: 8', bookletEcho: '8' },
      { qNum: 11, archetypeId: 'M11', marks: 2, stemLatex: 'f(x) = \\frac{x^2 + 2x}{x^2 + 4x + 4},\\; g(x) = \\frac{6x}{6x + 12},\\; \\text{prove } f = g', officialAnswerLatex: 'f = g = \\frac{x}{x+2},\\; D = \\mathbb{R}\\setminus\\{-2\\}', bookletEcho: '-2' },
      { qNum: 12, archetypeId: 'M16', marks: 2, stemLatex: 'AE \\parallel DC,\\; EB = 5,\\; BD = 3 \\implies \\triangle AEB \\sim \\triangle CDB', officialAnswerLatex: 'x = 7', bookletEcho: '7', selfContained: false },
      { qNum: 13, archetypeId: 'M13', marks: 3, stemLatex: 'f(x) = \\frac{x^2 + 6x}{x^2 + 5x} + \\frac{x^2 + 2x - 8}{x^2 + 3x - 10}', officialAnswerLatex: '2,\\; D = \\mathbb{R}\\setminus\\{-5, 0, 2\\}', bookletEcho: '2' },
      { qNum: 14, archetypeId: 'M14', marks: 3, stemLatex: '\\text{Isosceles trapezium } ABCD:\\; AB = AD = DC = 10,\\; BC = 22', officialAnswerLatex: 'm(\\angle C) \\approx 53^{\\circ} 8^{\\prime},\\; \\text{Area} = 128\\text{ cm}^2', bookletEcho: '128', selfContained: false },
      { qNum: 15, archetypeId: 'M12', marks: 3, stemLatex: '\\text{Perpendicular bisector of } \\overline{AB},\\; A(2, 5),\\; B(8, -3)', officialAnswerLatex: '3x - 4y = 11', bookletEcho: '3x-4y=11' },
      { qNum: 16, archetypeId: 'M15', marks: 3, stemLatex: '\\text{IQR for } 58, 71, 73, 64, 66, 57, 67, 68', officialAnswerLatex: 'Q_1 = 61,\\; Q_3 = 69.5,\\; \\text{IQR} = 8.5', bookletEcho: '8.5' },
      { qNum: 17, archetypeId: 'M17', marks: 3, stemLatex: 'f(x) = (x - 1)^2 + 3', officialAnswerLatex: '\\text{Vertex } (1, 3),\\; x = 1,\\; \\min = 3', bookletEcho: '(1,3)' },
    ],
  },
];

export const SEALED_MIRROR_SEEDS: Record<number, number> = {
  12: 202712,
  13: 202713,
  14: 202714,
};
