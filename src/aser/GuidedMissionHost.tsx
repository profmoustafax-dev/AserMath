import React, { useMemo } from 'react';
import { ARCHETYPES } from '../data/archetypes';
import { OFFICIAL_MODELS } from '../data/officialModels';
import { genMcq, type McqSpec } from '../engine/math/genM01toM12';
import { ArchetypeWhiteboard } from '../components/whiteboard/ArchetypeWhiteboard';
import { AudioBriefingBar } from '../components/common/AudioBriefingBar';
import { ArabicCoachText, KatexMath } from '../components/common/KatexMath';
import { parseDrop } from './contract';
import {
  GuidedMissionWizard,
  type WizardExamQuestion,
  type WizardLessonBundle,
  type WizardPracticeQuestion,
} from './GuidedMissionWizard';
import type { ArchetypeId } from '../engine/math/types';

const MCQ_IDS: ArchetypeId[] = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09'];

function mcqToPractice(spec: McqSpec, key: string): WizardPracticeQuestion {
  const correctIdx = Math.max(
    0,
    spec.options.findIndex((o) => o.id === spec.correctOptionId),
  );
  const trapNote = spec.options.find((o) => !o.isCorrect && o.trapNoteAr)?.trapNoteAr;
  return {
    id: key,
    prompt: (
      <div className="space-y-2" dir="ltr">
        <div>
          <ArabicCoachText text={spec.promptEn} />
        </div>
        {spec.promptLatex && <KatexMath latex={spec.promptLatex} block />}
      </div>
    ),
    options: spec.options.map((o) =>
      o.labelLatex ? <KatexMath latex={o.labelLatex} /> : <span>{o.id}</span>,
    ),
    correctIndex: correctIdx,
    hint: <ArabicCoachText text={trapNote ?? spec.solutionSpeechAr} />,
    whyRight: <ArabicCoachText text={spec.solutionAr} />,
    whyWrong: (
      <div className="space-y-1">
        {trapNote && <ArabicCoachText text={trapNote} />}
        <ArabicCoachText text={spec.solutionAr} />
      </div>
    ),
    dir: 'ltr',
  };
}

function mcqToExam(spec: McqSpec, key: string): WizardExamQuestion {
  const p = mcqToPractice(spec, key);
  return {
    id: key,
    prompt: p.prompt,
    options: p.options,
    correctIndex: p.correctIndex,
    explanation: p.whyRight,
    dir: 'ltr',
  };
}

export const GuidedMissionHost: React.FC = () => {
  const params = useMemo(() => parseDrop(window.location.search), []);

  const lesson = useMemo<WizardLessonBundle | null>(() => {
    if (!params) return null;
    const archId = (params.archetypeId in ARCHETYPES ? params.archetypeId : 'M15') as ArchetypeId;
    const meta = ARCHETYPES[archId];
    const seedBase = Number(params.dropId.replace(/\D/g, '').slice(-5) || '2026') + 17;

    const isDirectMcq = MCQ_IDS.includes(archId);
    const practice2: WizardPracticeQuestion[] = [];
    const exam5: WizardExamQuestion[] = [];

    if (isDirectMcq) {
      practice2.push(mcqToPractice(genMcq(archId, seedBase + 1), `${archId}-p1`));
      practice2.push(mcqToPractice(genMcq(archId, seedBase + 2), `${archId}-p2`));
      for (let i = 0; i < 5; i++) {
        exam5.push(mcqToExam(genMcq(archId, seedBase + 10 + i * 7), `${archId}-e${i}`));
      }
    } else {
      // For heavy written archetypes (M10-M17):
      // Practice Q1: First-move tactical strategy check from ARCHETYPES[archId]
      const fmCorrect = Math.max(
        0,
        meta.firstMoveOptions.findIndex((o) => o.isCorrect),
      );
      practice2.push({
        id: `${archId}-fm`,
        prompt: (
          <div dir="ltr">
            For <strong>{meta.titleEn}</strong>, what is the exact FIRST step to solve it?
          </div>
        ),
        options: meta.firstMoveOptions.map((o) => <ArabicCoachText text={o.labelEn} />),
        correctIndex: fmCorrect,
        hint: <ArabicCoachText text={meta.briefingAr.slice(0, 180) + '...'} />,
        whyRight: <ArabicCoachText text={meta.briefingAr} />,
        whyWrong: <ArabicCoachText text={meta.briefingAr} />,
        dir: 'ltr',
      });

      // Practice Q2: Official MOE Guiding Model highlight for this archetype (or related MCQ)
      const matchingHighlights = OFFICIAL_MODELS.filter((m) => !m.isSealedMirror).flatMap((m) =>
        m.highlights.filter((h) => h.archetypeId === archId),
      );
      const otherHighlights = OFFICIAL_MODELS.filter((m) => !m.isSealedMirror).flatMap((m) =>
        m.highlights.filter((h) => h.archetypeId !== archId),
      );

      if (matchingHighlights.length >= 1) {
        const h0 = matchingHighlights[0];
        const distractors = otherHighlights
          .filter((d) => d.officialAnswerLatex !== h0.officialAnswerLatex)
          .slice(0, 3);
        const opts = [h0.officialAnswerLatex, ...distractors.map((d) => d.officialAnswerLatex)];
        practice2.push({
          id: `${archId}-om0`,
          prompt: (
            <div className="space-y-2" dir="ltr">
              <div>Select the verified MOE exam answer for:</div>
              <KatexMath latex={h0.stemLatex} block />
            </div>
          ),
          options: opts.map((lx) => <KatexMath latex={lx} />),
          correctIndex: 0,
          hint: <ArabicCoachText text={meta.briefingAr.slice(0, 180) + '...'} />,
          whyRight: <ArabicCoachText text={meta.briefingAr} />,
          whyWrong: <ArabicCoachText text={meta.briefingAr} />,
          dir: 'ltr',
        });
      } else {
        practice2.push(mcqToPractice(genMcq('M01', seedBase + 2), `${archId}-p2`));
      }

      // Exam 5 questions: matching official model highlights + fresh generated Math MCQs
      const extraMatches = matchingHighlights.slice(1, 3);
      for (let i = 0; i < extraMatches.length; i++) {
        const hm = extraMatches[i];
        const dist = otherHighlights
          .filter((d) => d.officialAnswerLatex !== hm.officialAnswerLatex)
          .slice(i * 2, i * 2 + 3);
        const rawOpts = [hm.officialAnswerLatex, ...dist.map((d) => d.officialAnswerLatex)];
        // Deterministic rotation so correct answer isn't always index 0
        const rot = (i + 1) % rawOpts.length;
        const rotated = [...rawOpts.slice(rawOpts.length - rot), ...rawOpts.slice(0, rawOpts.length - rot)];
        exam5.push({
          id: `${archId}-exm-${i}`,
          prompt: (
            <div className="space-y-2" dir="ltr">
              <div>Official Model Exam Item ({meta.shortLabel}):</div>
              <KatexMath latex={hm.stemLatex} block />
            </div>
          ),
          options: rotated.map((lx) => <KatexMath latex={lx} />),
          correctIndex: rot,
          explanation: <ArabicCoachText text={meta.briefingAr} />,
          dir: 'ltr',
        });
      }

      let k = 0;
      while (exam5.length < 5) {
        const subMcqId = MCQ_IDS[(seedBase + k) % MCQ_IDS.length];
        exam5.push(mcqToExam(genMcq(subMcqId, seedBase + 30 + k * 5), `${archId}-exg-${k}`));
        k++;
      }
    }

    return {
      subjectId: 'math',
      subjectLabelEn: 'Mathematics',
      archetypeId: archId,
      title: meta.titleEn,
      titleDir: 'ltr',
      keyRule: <ArabicCoachText text={meta.briefingAr} />,
      keyRuleDir: 'rtl',
      whiteboard: <ArchetypeWhiteboard targetId={archId} />,
      audioPlayer: (
        <AudioBriefingBar
          clipId={meta.briefingClipId}
          transcriptAr={meta.briefingAr}
          speechAr={meta.briefingSpeechAr}
          labelEn="Listen to Cairo Explanation"
          englishTerms={meta.examEnglishTerms}
        />
      ),
      practice2,
      exam5,
    };
  }, [params]);

  if (!params || !lesson) return null;
  return <GuidedMissionWizard params={params} lesson={lesson} />;
};
