import React, { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  MessageSquare,
  Mic,
  Send,
  ShieldAlert,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import type { ArchetypeId } from '../../engine/math/types';
import { apiUrl, STUDENT_ALIAS, SUBJECT_ID } from '../../lib/apiConfig';
import { audioArbitrator, type AudioStatus } from '../../lib/audioArbitrator';
import { ArabicCoachText } from '../common/KatexMath';

export interface AskTutorContext {
  currentScreen: string;
  currentArchetypeId: ArchetypeId | null;
  currentArchetypeTitle: string;
  currentAudioScript: string;
  visibleControls: string[];
  isSealedExam: boolean;
}

interface AskTutorDrawerProps {
  open: boolean;
  context: AskTutorContext;
  onClose: () => void;
}

interface TutorTurn {
  id: string;
  question: string;
  answerAr: string;
  speakableScriptAr: string;
  englishTermsUsed: string[];
}

type BrowserSpeechRec = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

async function hasNonSilentAudio(blob: Blob): Promise<boolean> {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return true;
    const ctx = new AudioCtx();
    const buf = await blob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(buf.slice(0));
    const data = decoded.getChannelData(0);
    let sumSq = 0;
    for (let i = 0; i < data.length; i += 4) {
      sumSq += data[i] * data[i];
    }
    const rms = Math.sqrt(sumSq / Math.max(1, data.length / 4));
    await ctx.close().catch(() => {});
    return rms >= 0.005;
  } catch {
    // If browser cannot decode webm opus in AudioContext, allow upload to server
    return true;
  }
}

export const AskTutorDrawer: React.FC<AskTutorDrawerProps> = ({ open, context, onClose }) => {
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<TutorTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [dictLang, setDictLang] = useState<'ar' | 'en'>('ar');
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [playingTurnId, setPlayingTurnId] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<AudioStatus>('idle');
  const [activeTerm, setActiveTerm] = useState<string | null>(null);

  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      stopRecording();
      audioArbitrator.stop();
      setPlayingTurnId(null);
      setAudioStatus('idle');
    }
  }, [open]);

  useEffect(() => {
    if (open && turns.length > 0) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [turns, open]);

  const stopRecording = () => {
    if (mediaRecRef.current && mediaRecRef.current.state !== 'inactive') {
      try {
        mediaRecRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setRecording(false);
  };

  const quickChips = context.isSealedExam
    ? [
        { label: 'What do these buttons do?', query: 'الزراير اللي على الشاشة دي وظيفتها إيه؟' },
        { label: 'Jump between questions', query: 'إزاي أتنقل بين الأسئلة في الامتحان؟' },
        { label: 'Timer & Submit guide', query: 'إزاي أسلّم الامتحان وأشوف درجتي؟' },
      ]
    : [
        { label: 'Explain this another way', query: 'اشرحهالي بطريقة ومثال رقمي تاني أبسط' },
        { label: 'What do these buttons do?', query: 'الزراير اللي على الشاشة دي وظيفتها إيه؟' },
        { label: 'Why is the red box a trap?', query: 'ليه الجزء الأحمر اللي على السبورة ده فخ في الامتحان؟' },
      ];

  const sendQuestion = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || loading) return;
    setInput('');
    setMicNote(null);
    setLoading(true);

    try {
      const res = await fetch(apiUrl('/api/coach'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestKind: 'ask_tutor',
          subjectId: SUBJECT_ID,
          studentAlias: STUDENT_ALIAS,
          question: q,
          currentScreen: context.currentScreen,
          currentArchetypeId: context.currentArchetypeId,
          currentArchetypeTitle: context.currentArchetypeTitle,
          currentAudioScript: context.currentAudioScript,
          visibleControls: context.visibleControls,
          isSealedExam: context.isSealedExam,
        }),
      });

      if (!res.ok) throw new Error('Coach request failed');
      const data = (await res.json()) as {
        answerAr?: string;
        speakableScriptAr?: string;
        englishTermsUsed?: string[];
      };

      const turn: TutorTurn = {
        id: `t-${Date.now()}`,
        question: q,
        answerAr:
          data.answerAr ||
          'بص يا آسر، جرب توضح سؤالك أكتر وهشرحهولك بمثال رقمي واضح على طول.',
        speakableScriptAr: data.speakableScriptAr || data.answerAr || '',
        englishTermsUsed: Array.isArray(data.englishTermsUsed) ? data.englishTermsUsed : [],
      };
      setTurns((prev) => [...prev.slice(-7), turn]);
    } catch {
      const fallbackTurn: TutorTurn = {
        id: `t-${Date.now()}`,
        question: q,
        answerAr: context.isSealedExam
          ? 'بص يا آسر، إحنا جوه Sealed Mirror Exam (وضع دليل الزراير بس): استخدم شريط الأرقام فوق عشان تتنقل بين Q1 لحد Q17، ولما تخلص اضغط Submit Mirror Exam.'
          : 'بص يا آسر، الاتصال بالشرح المباشر أوفلاين حالياً — راجع السبورة الملونة فوق: الأحمر هو الفخ أو الممنوع، الأزرق هو المعطى والخطوة، والأخضر هو الحل النهائي.',
        speakableScriptAr: context.isSealedExam
          ? 'إحنا جوه Sealed Mirror Exam يا آسر، استخدم شريط الأرقام فوق عشان تتنقل بين الأسئلة، ولما تخلص اضغط Submit Mirror Exam.'
          : 'الاتصال بالشرح المباشر مش متاح دلوقتي يا آسر، راجع السبورة الملونة فوق والصوت المسجل.',
        englishTermsUsed: context.isSealedExam ? ['Submit Mirror Exam'] : ['Denominator', 'Domain'],
      };
      setTurns((prev) => [...prev.slice(-7), fallbackTurn]);
    } finally {
      setLoading(false);
    }
  };

  const startBrowserSpeechFallback = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRec;
      webkitSpeechRecognition?: new () => BrowserSpeechRec;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setMicNote('Voice dictation unavailable on this browser — type your question below.');
      return;
    }
    try {
      const rec = new SR();
      rec.lang = dictLang === 'en' ? 'en-US' : 'ar-EG';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setRecording(true);
      setMicNote('Listening… speak now.');
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript?.trim() ?? '';
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setMicNote('Transcript ready — edit if needed, then tap Send.');
        } else {
          setMicNote('No speech detected — try speaking closer to the mic.');
        }
      };
      rec.onerror = () => {
        setMicNote('Mic unavailable — type your question below.');
        setRecording(false);
      };
      rec.onend = () => {
        setRecording(false);
      };
      rec.start();
    } catch {
      setRecording(false);
      setMicNote('Mic unavailable — type your question below.');
    }
  };

  const handleToggleMic = async () => {
    setMicNote(null);
    if (recording) {
      stopRecording();
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      startBrowserSpeechFallback();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : 'audio/webm';
      const mr = new MediaRecorder(stream, preferredMime ? { mimeType: preferredMime } : undefined);
      chunksRef.current = [];

      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setRecording(false);

        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        if (blob.size < 400) {
          setMicNote('Recording too short — hold and speak clearly.');
          return;
        }
        const audible = await hasNonSilentAudio(blob);
        if (!audible) {
          setMicNote('Silence detected — try speaking closer to the mic.');
          return;
        }

        setTranscribing(true);
        try {
          const fd = new FormData();
          const ext = blob.type.includes('mp4') ? 'm4a' : 'webm';
          fd.append('file', blob, `question.${ext}`);
          fd.append('language', dictLang);
          fd.append(
            'promptHint',
            `Prep 3 Math: ${context.currentArchetypeTitle || 'Domain, Denominator, Vertex, Similarity, Standard Deviation'}`
          );

          const res = await fetch(apiUrl('/api/stt'), {
            method: 'POST',
            body: fd,
          });
          if (!res.ok) throw new Error('STT failed');
          const data = (await res.json()) as { text?: string };
          const text = (data.text ?? '').trim();
          if (text) {
            setInput((prev) => (prev ? `${prev} ${text}` : text));
            setMicNote('Transcript ready — edit if needed, then tap Send.');
          } else {
            setMicNote('Could not catch words — please try again or type.');
          }
        } catch {
          setMicNote('Offline dictation fallback — type your question below.');
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecRef.current = mr;
      mr.start();
      setRecording(true);
      setMicNote('Recording… tap Stop Mic when done.');
    } catch {
      startBrowserSpeechFallback();
    }
  };

  const handleListenTurn = async (turn: TutorTurn) => {
    setActiveTerm(null);
    if (playingTurnId === turn.id && (audioStatus === 'playing' || audioStatus === 'loading')) {
      audioArbitrator.stop();
      setPlayingTurnId(null);
      setAudioStatus('idle');
      return;
    }
    setPlayingTurnId(turn.id);
    await audioArbitrator.play({
      speechText: turn.speakableScriptAr || turn.answerAr,
      mode: 'ar-EG-male',
      voiceVariant: 'Orus',
      onStatus: (s) => {
        setAudioStatus(s);
        if (s === 'idle' || s === 'fallback_text') {
          setPlayingTurnId(null);
        }
      },
    });
  };

  const handleSpeakTerm = async (term: string) => {
    setActiveTerm(term);
    await audioArbitrator.play({
      speechText: term,
      mode: 'en-US-male',
      onStatus: (s) => {
        if (s === 'idle' || s === 'fallback_text') setActiveTerm(null);
      },
    });
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[65] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Ask Tutor Assistant"
    >
      <div className="w-full max-w-xl max-h-[86dvh] rounded-t-2xl sm:rounded-2xl bg-[#1E293B] border-t sm:border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 bg-slate-900/95 border-b border-slate-700 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-400/50 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4 text-sky-400" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-100 truncate">Ask Tutor · Cairo Private Coach</div>
              <div className="text-[11px] text-slate-400 truncate">
                {context.isSealedExam
                  ? 'Sealed Mirror Exam · UI-Guide Only Mode'
                  : context.currentArchetypeId
                    ? `Context: ${context.currentArchetypeId} · ${context.currentArchetypeTitle}`
                    : `Context: ${context.currentScreen}`}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center shrink-0"
            aria-label="Close Ask Tutor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sealed Mirror Exam Strict Guard Banner */}
        {context.isSealedExam && (
          <div className="px-4 py-2.5 bg-amber-500/15 border-b border-amber-500/40 flex items-center gap-2 text-xs text-amber-200 shrink-0">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>UI-Guide Only Mode:</strong> Explains buttons &amp; navigation only. Math hints &amp; solutions stay locked until exam submission.
            </span>
          </div>
        )}

        {/* Quick-Ask 1-Tap Chips */}
        <div className="px-4 py-2.5 bg-slate-900/60 border-b border-slate-800 flex flex-wrap gap-1.5 shrink-0">
          {quickChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              disabled={loading}
              onClick={() => sendQuestion(chip.query)}
              className="min-h-[34px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600/80 hover:border-sky-400/70 text-xs font-medium text-sky-200 transition-colors"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Conversation Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {turns.length === 0 ? (
            <div className="rounded-xl bg-slate-900/70 border border-slate-700/80 p-4 space-y-2">
              <ArabicCoachText
                text={
                  context.isSealedExam
                    ? 'إحنا دلوقتي جوه امتحان حقيقي يا آسر — لو أي زرار على الشاشة مش واضح اسألني عنه، وبعد ما تسلّم الامتحان نراجع أي مسألة بالتفصيل.'
                    : 'اتفضل اسألني يا آسر عن أي خطوة على السبورة، أو اضغط على أي زرار سريع فوق — تقدر تكتب أو تضغط Speak وتتكلم بصوتك بالعربي أو الإنجليزي.'
                }
                className="text-sm text-slate-200"
              />
            </div>
          ) : (
            turns.map((t) => {
              const isThisPlaying = playingTurnId === t.id && audioStatus === 'playing';
              const isThisLoading = playingTurnId === t.id && audioStatus === 'loading';
              return (
                <div key={t.id} className="space-y-2">
                  {/* Student bubble */}
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-xl bg-sky-500/15 border border-sky-400/40 px-3 py-2 text-xs sm:text-sm text-sky-100">
                      {t.question}
                    </div>
                  </div>
                  {/* Cairo Tutor reply */}
                  <div className="rounded-xl bg-slate-900/90 border border-slate-700 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-emerald-400">
                        Cairo Tutor Reply
                      </span>
                      <button
                        type="button"
                        onClick={() => handleListenTurn(t)}
                        className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                          isThisPlaying
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-sky-500/15 border-sky-400/60 text-sky-200 hover:bg-sky-500/25'
                        }`}
                      >
                        {isThisLoading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Loading…
                          </>
                        ) : isThisPlaying ? (
                          <>
                            <Square className="w-3 h-3 fill-current" />
                            Stop
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            Listen
                          </>
                        )}
                      </button>
                    </div>

                    <ArabicCoachText text={t.answerAr} className="text-sm text-slate-100" />

                    {t.englishTermsUsed.length > 0 && (
                      <div className="pt-1.5 border-t border-slate-800 flex flex-wrap gap-1.5">
                        {t.englishTermsUsed.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => handleSpeakTerm(term)}
                            className={`min-h-[30px] px-2 rounded-md border text-[11px] font-medium flex items-center gap-1 ${
                              activeTerm === term
                                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                                : 'bg-slate-800 border-slate-700 text-slate-200'
                            }`}
                          >
                            <Volume2 className="w-3 h-3 text-sky-400 shrink-0" />
                            <bdi dir="ltr">{term}</bdi>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="rounded-xl bg-slate-900/70 border border-slate-700 p-3 flex items-center gap-2 text-xs text-sky-300">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              Preparing Cairo tutor answer…
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        {/* Input & Voice Dictation Footer */}
        <div className="p-3 bg-slate-900/95 border-t border-slate-700 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={transcribing || loading}
                onClick={handleToggleMic}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                  recording
                    ? 'bg-red-500/20 border-red-400 text-red-200'
                    : 'bg-slate-800 border-slate-600 text-sky-200 hover:border-sky-400'
                }`}
              >
                {transcribing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Transcribing…
                  </>
                ) : recording ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Stop Mic
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    Speak
                  </>
                )}
              </button>

              <div className="inline-flex rounded-lg bg-slate-950 border border-slate-700 p-0.5">
                {(['ar', 'en'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setDictLang(lang)}
                    className={`min-h-[30px] px-2 rounded text-[11px] font-mono-num font-bold uppercase ${
                      dictLang === lang
                        ? 'bg-sky-500/25 text-sky-200'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {micNote && (
              <span className="text-[11px] text-amber-300 truncate">{micNote}</span>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                context.isSealedExam
                  ? 'Ask about exam buttons or navigation…'
                  : 'Type or Speak your question (Arabic or English)…'
              }
              className="flex-1 min-h-[44px] rounded-xl bg-slate-950 border border-slate-700 focus:border-sky-400 focus:outline-none px-3 text-sm text-slate-100 placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1 shrink-0 transition-colors"
              aria-label="Send question to tutor"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
