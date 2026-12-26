import { apiUrl, assetUrl, SUBJECT_ID, STUDENT_ALIAS } from './apiConfig';
import { iosAudioPlayer, unlockIosAudioSync } from './iosAudioPlayback';
import { getOfflineClip, putOfflineClip } from './offlineAudioDb';

export type AudioStatus = 'idle' | 'loading' | 'playing' | 'needs_tap' | 'fallback_text';

export const PLAYBACK_SPEEDS = [1.0, 1.15, 1.25, 1.5] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

const SPEED_STORAGE_KEY = 'aser_audio_speed_v1';
const MAX_CACHED_BLOBS = 40;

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
  private playSeq = 0;
  private currentAbort: AbortController | null = null;
  private currentObjectUrl: string | null = null;
  private currentStatusCb: ((status: AudioStatus) => void) | null = null;
  private pendingReplay: PlayClipOptions | null = null;
  private playbackRate: PlaybackSpeed = 1.15;
  private speedListeners = new Set<(speed: PlaybackSpeed) => void>();
  private blobCache = new Map<string, Blob>();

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
    iosAudioPlayer.setPlaybackRate(speed);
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

  private putCache(key: string, blob: Blob): void {
    if (this.blobCache.size >= MAX_CACHED_BLOBS) {
      const oldest = this.blobCache.keys().next().value;
      if (oldest !== undefined) this.blobCache.delete(oldest);
    }
    this.blobCache.set(key, blob);
  }

  /**
   * Unlocks browser audio playback on first user gesture using an isolated
   * disposable silent element so it NEVER races with or pauses real playback.
   */
  public unlock(): void {
    unlockIosAudioSync();
    this.unlocked = true;
  }

  public stop(): void {
    this.playSeq++;
    iosAudioPlayer.stop(true);
    if (this.currentAbort) {
      this.currentAbort.abort();
      this.currentAbort = null;
    }
    if (this.currentStatusCb) {
      const prevCb = this.currentStatusCb;
      this.currentStatusCb = null;
      prevCb('idle');
    }
    if (this.audioEl) {
      this.audioEl.onended = null;
      this.audioEl.onerror = null;
      this.audioEl.pause();
      try {
        this.audioEl.currentTime = 0;
      } catch {
        // Ignore if metadata not loaded
      }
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
    const mySeq = ++this.playSeq;
    const {
      clipId,
      speechText,
      mode = 'ar-EG-male',
      voiceVariant = 'Orus',
      onStatus,
    } = opts;

    this.currentStatusCb = onStatus ?? null;
    const emit = (s: AudioStatus) => {
      if (this.playSeq !== mySeq) return;
      if (s === 'idle' || s === 'fallback_text') {
        if (this.currentStatusCb === onStatus) this.currentStatusCb = null;
      }
      onStatus?.(s);
    };

    // MUST unlock Web Audio synchronously inside the user tap BEFORE any await!
    unlockIosAudioSync();
    this.unlocked = true;
    const staticUrl = clipId ? assetUrl(`subjects/${SUBJECT_ID}/audio/${clipId}.m4a`) : null;

    const cacheKey = `${clipId ?? ''}|${mode}|${voiceVariant}|${speechText.trim()}`;
    const storageKey = clipId || cacheKey;
    const cachedBlob = this.blobCache.get(cacheKey) ?? null;

    const ac = new AbortController();
    this.currentAbort = ac;
    // Generous 95s fetch watchdog for multi-chunk live /api/tts; cleared before play()
    const timeoutId = window.setTimeout(() => ac.abort(), 95000);

    emit('loading');

    try {
      let audioBlob: Blob | null = cachedBlob;

      // 0. Check permanent IndexedDB offline store FIRST (0ms, iOS Safari Airplane-Mode safe!)
      if (!audioBlob) {
        audioBlob = await getOfflineClip(storageKey);
      }

      // 1. Try pre-generated static .m4a library first (instant, zero quota, offline-ready!)
      if (!audioBlob && clipId) {
        const staticUrl = assetUrl(`subjects/${SUBJECT_ID}/audio/${clipId}.m4a`);
        try {
          const res = await fetch(staticUrl, { signal: ac.signal });
          const ct = (res.headers.get('content-type') ?? '').toLowerCase();
          if (
            res.ok &&
            (ct.startsWith('audio/') || ct.includes('mp4') || ct.includes('octet-stream'))
          ) {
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
          const ct = (res.headers.get('content-type') ?? '').toLowerCase();
          if (res.ok && (ct.startsWith('audio/') || ct.includes('mp4'))) {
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
      if (ac.signal.aborted || this.playSeq !== mySeq) return;

      if (!audioBlob) {
        emit('fallback_text');
        return;
      }

      this.putCache(cacheKey, audioBlob);
      void putOfflineClip(storageKey, audioBlob);

      const started = await iosAudioPlayer.play({
        blob: audioBlob,
        staticUrl,
        playbackRate: this.playbackRate,
        onPlay: () => {
          if (this.playSeq === mySeq) emit('playing');
        },
        onEnded: () => {
          if (this.playSeq === mySeq) emit('idle');
        },
        onError: () => {
          if (this.playSeq === mySeq) emit('fallback_text');
        },
      });
      if (!started && this.playSeq === mySeq) {
        emit('fallback_text');
      }
    } catch {
      window.clearTimeout(timeoutId);
      if (this.playSeq !== mySeq) return;
      emit('fallback_text');
    }
  }
}

export const audioArbitrator = new AudioArbitrator();
