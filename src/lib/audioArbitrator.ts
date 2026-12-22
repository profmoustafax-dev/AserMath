import { apiUrl, assetUrl, SUBJECT_ID, STUDENT_ALIAS } from './apiConfig';

export type AudioStatus = 'idle' | 'loading' | 'playing' | 'needs_tap' | 'fallback_text';

export const PLAYBACK_SPEEDS = [1.0, 1.15, 1.25, 1.5] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

const SPEED_STORAGE_KEY = 'aser_audio_speed_v1';

export interface PlayClipOptions {
  clipId?: string;
  speechText: string;
  mode?: 'ar-EG-male' | 'en-US-male';
  voiceVariant?: 'Orus' | 'Charon';
  onStatus?: (status: AudioStatus) => void;
}

// Tiny valid 1-sample silent PCM WAV data URI for iOS/Android first-gesture unmuted unlock
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

type PitchAudioEl = HTMLAudioElement & {
  preservesPitch?: boolean;
  mozPreservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
};

class AudioArbitrator {
  private audioEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private currentAbort: AbortController | null = null;
  private currentObjectUrl: string | null = null;
  private pendingReplay: PlayClipOptions | null = null;
  private playbackRate: PlaybackSpeed = 1.15;
  private speedListeners = new Set<(speed: PlaybackSpeed) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = Number(localStorage.getItem(SPEED_STORAGE_KEY));
        if ((PLAYBACK_SPEEDS as readonly number[]).includes(saved)) {
          this.playbackRate = saved as PlaybackSpeed;
        }
      } catch {
        // Default 1.15x
      }
      const unlockHandler = () => {
        this.unlock();
        window.removeEventListener('pointerdown', unlockHandler);
      };
      window.addEventListener('pointerdown', unlockHandler, { passive: true });
    }
  }

  public getPlaybackRate(): PlaybackSpeed {
    return this.playbackRate;
  }

  public setPlaybackRate(speed: PlaybackSpeed): void {
    this.playbackRate = speed;
    try {
      localStorage.setItem(SPEED_STORAGE_KEY, String(speed));
    } catch {
      // Ignore storage error
    }
    if (this.audioEl) {
      this.applyPlaybackRate(this.audioEl);
    }
    this.speedListeners.forEach((cb) => cb(speed));
  }

  public subscribeSpeed(listener: (speed: PlaybackSpeed) => void): () => void {
    this.speedListeners.add(listener);
    return () => {
      this.speedListeners.delete(listener);
    };
  }

  private applyPlaybackRate(el: HTMLAudioElement): void {
    const pitchEl = el as PitchAudioEl;
    pitchEl.preservesPitch = true;
    pitchEl.mozPreservesPitch = true;
    pitchEl.webkitPreservesPitch = true;
    el.defaultPlaybackRate = this.playbackRate;
    el.playbackRate = this.playbackRate;
  }

  private ensureEl(): HTMLAudioElement {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
      this.audioEl.setAttribute('playsinline', 'true');
    }
    this.applyPlaybackRate(this.audioEl);
    return this.audioEl;
  }

  public unlock(): void {
    if (this.unlocked || typeof window === 'undefined') return;
    try {
      const el = this.ensureEl();
      el.muted = false;
      el.src = SILENT_WAV_DATA_URI;
      const p = el.play();
      if (p) {
        p.then(() => {
          el.pause();
          this.unlocked = true;
        }).catch(() => {
          // Will unlock on next direct tap
        });
      }
    } catch {
      // Ignore
    }
  }

  public stop(): void {
    if (this.currentAbort) {
      this.currentAbort.abort();
      this.currentAbort = null;
    }
    if (this.audioEl) {
      this.audioEl.onended = null;
      this.audioEl.onerror = null;
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
    }
    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }
  }

  public async replayPending(): Promise<void> {
    if (this.pendingReplay) {
      const opts = this.pendingReplay;
      this.pendingReplay = null;
      await this.play(opts);
    }
  }

  public async play(opts: PlayClipOptions): Promise<void> {
    this.stop();
    const {
      clipId,
      speechText,
      mode = 'ar-EG-male',
      voiceVariant = 'Orus',
      onStatus,
    } = opts;

    const ac = new AbortController();
    this.currentAbort = ac;
    // Network-fetch watchdog ONLY (cleared before play()); playback completion relies strictly on <audio> 'ended' event
    const timeoutId = window.setTimeout(() => ac.abort(), 48000);

    onStatus?.('loading');

    try {
      let audioBlob: Blob | null = null;

      // 1. Try pre-generated static .m4a library first (instant, zero quota, offline-ready!)
      if (clipId) {
        const staticUrl = assetUrl(`subjects/${SUBJECT_ID}/audio/${clipId}.m4a`);
        try {
          const res = await fetch(staticUrl, { signal: ac.signal });
          const ct = res.headers.get('content-type') ?? '';
          if (res.ok && (ct.startsWith('audio/') || ct.includes('mp4') || ct.includes('octet-stream'))) {
            const b = await res.blob();
            if (b.size > 512) {
              audioBlob = b;
            }
          }
        } catch {
          // Fall through to live /api/tts
        }
      }

      // 2. Fallback to live /api/tts endpoint if static clip not present
      if (!audioBlob && speechText.trim()) {
        try {
          const res = await fetch(apiUrl('/api/tts'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: speechText,
              mode,
              voiceVariant,
              subjectId: SUBJECT_ID,
              studentAlias: STUDENT_ALIAS,
            }),
            signal: ac.signal,
          });
          const ct = res.headers.get('content-type') ?? '';
          if (res.ok && ct.startsWith('audio/')) {
            const b = await res.blob();
            if (b.size > 512) {
              audioBlob = b;
            }
          }
        } catch {
          // Instant Cairo transcript fallback — never hang!
        }
      }

      window.clearTimeout(timeoutId);
      if (ac.signal.aborted) return;

      if (!audioBlob) {
        onStatus?.('fallback_text');
        return;
      }

      const el = this.ensureEl();
      const objUrl = URL.createObjectURL(audioBlob);
      this.currentObjectUrl = objUrl;
      el.src = objUrl;
      this.applyPlaybackRate(el);
      // Rely strictly on native <audio> ended event — zero manual duration timers so 1.15x never clips the final word
      el.onended = () => {
        onStatus?.('idle');
      };
      el.onerror = () => {
        onStatus?.('fallback_text');
      };

      try {
        await el.play();
        // Re-apply playbackRate right after play() for iOS/Safari reliability
        this.applyPlaybackRate(el);
        onStatus?.('playing');
      } catch (err) {
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          this.pendingReplay = opts;
          onStatus?.('needs_tap');
        } else {
          onStatus?.('fallback_text');
        }
      }
    } catch {
      window.clearTimeout(timeoutId);
      onStatus?.('fallback_text');
    }
  }
}

export const audioArbitrator = new AudioArbitrator();
