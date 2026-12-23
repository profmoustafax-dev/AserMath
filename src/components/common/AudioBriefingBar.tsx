import React, { useEffect, useState } from 'react';
import { Loader2, Play, Square, Volume2 } from 'lucide-react';
import {
  audioArbitrator,
  PLAYBACK_SPEEDS,
  type AudioStatus,
  type PlaybackSpeed,
} from '../../lib/audioArbitrator';
import { ArabicCoachText } from './KatexMath';

interface AudioBriefingBarProps {
  clipId?: string;
  transcriptAr: string;
  speechAr: string;
  voiceVariant?: 'Orus' | 'Charon';
  labelEn?: string;
  englishTerms?: string[];
  compact?: boolean;
}

export const AudioBriefingBar: React.FC<AudioBriefingBarProps> = ({
  clipId,
  transcriptAr,
  speechAr,
  voiceVariant = 'Orus',
  labelEn = 'Cairo Tutor Voice',
  englishTerms,
  compact = false,
}) => {
  const [status, setStatus] = useState<AudioStatus>('idle');
  const [activeTerm, setActiveTerm] = useState<string | null>(null);
  const [speed, setSpeed] = useState<PlaybackSpeed>(() => audioArbitrator.getPlaybackRate());

  useEffect(() => {
    const unsub = audioArbitrator.subscribeSpeed(setSpeed);
    return () => {
      unsub();
      audioArbitrator.stop();
    };
  }, []);

  useEffect(() => {
    setStatus('idle');
    setActiveTerm(null);
  }, [clipId, speechAr]);

  const handleTogglePlay = async () => {
    setActiveTerm(null);
    if (status === 'playing' || status === 'loading') {
      audioArbitrator.stop();
      setStatus('idle');
      return;
    }
    if (status === 'needs_tap') {
      await audioArbitrator.replayPending();
      return;
    }
    await audioArbitrator.play({
      clipId,
      speechText: speechAr,
      mode: 'ar-EG-male',
      voiceVariant,
      onStatus: setStatus,
    });
  };

  const handleSpeedChange = (nextSpeed: PlaybackSpeed) => {
    audioArbitrator.setPlaybackRate(nextSpeed);
  };

  const handleSpeakTerm = async (term: string) => {
    setActiveTerm(term);
    await audioArbitrator.play({
      speechText: term,
      mode: 'en-US-male',
      onStatus: (s) => {
        if (s === 'idle' || s === 'fallback_text') {
          setActiveTerm(null);
        }
      },
    });
  };

  return (
    <div
      className={`rounded-xl bg-slate-900/90 border border-slate-700/80 ${
        compact ? 'p-3 space-y-2.5' : 'p-3.5 sm:p-4 space-y-3'
      }`}
    >
      {/* Row 1: Title + Play/Stop */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Volume2 className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="text-xs font-semibold text-slate-200 truncate">{labelEn}</span>
        </div>

        <button
          type="button"
          onClick={handleTogglePlay}
          className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 ${
            status === 'playing'
              ? 'bg-amber-500/20 border border-amber-400/70 text-amber-200'
              : status === 'needs_tap'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-sky-500/15 border border-sky-400/60 text-sky-200 hover:bg-sky-500/25'
          }`}
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading…
            </>
          ) : status === 'playing' ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" />
              Stop
            </>
          ) : status === 'needs_tap' ? (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              Tap to Play
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              Listen
            </>
          )}
        </button>
      </div>

      {/* Row 2: Compact Speed Control Pill (1.0x | 1.15x | 1.25x | 1.5x) */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-[11px] font-medium text-slate-400 shrink-0">Pace:</span>
        <div
          className="inline-flex items-center rounded-lg bg-slate-950/90 border border-slate-700/80 p-0.5 gap-0.5"
          role="group"
          aria-label="Audio playback speed"
        >
          {PLAYBACK_SPEEDS.map((sp) => {
            const active = speed === sp;
            const label = sp === 1 ? '1.0×' : `${sp}×`;
            return (
              <button
                key={sp}
                type="button"
                onClick={() => handleSpeedChange(sp)}
                className={`min-h-[30px] px-2 rounded-md font-mono-num text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-sky-500/25 border border-sky-400/70 text-sky-200'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Instant Cairo Transcript (zero hang even offline) */}
      <ArabicCoachText
        text={transcriptAr}
        className={`${compact ? 'text-sm' : 'text-[15px]'} text-slate-100 leading-relaxed`}
      />

      {status === 'fallback_text' && (
        <div className="text-[11px] text-slate-400">
          Offline transcript mode active — read the Cairo note above and continue immediately.
        </div>
      )}

      {/* Tappable MOE Exam English Terms (en-US-GuyNeural pronunciation) */}
      {englishTerms && englishTerms.length > 0 && (
        <div className="pt-1.5 border-t border-slate-800 space-y-1.5">
          <div className="text-[11px] text-slate-400">Tap any official exam term to hear pronunciation:</div>
          <div className="flex flex-wrap gap-1.5">
            {englishTerms.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleSpeakTerm(term)}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium border transition-colors flex items-center gap-1 ${
                  activeTerm === term
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
              >
                <Volume2 className="w-3 h-3 text-sky-400 shrink-0" />
                <bdi dir="ltr">{term}</bdi>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
