import { apiUrl, assetUrl, SUBJECT_ID, STUDENT_ALIAS } from './apiConfig';

export type AudioStatus = 'idle' | 'loading' | 'playing' | 'needs_tap' | 'fallback_text';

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

class AudioArbitrator {
  private audioEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private currentAbort: AbortController | null = null;
  private currentObjectUrl: string | null = null;
  private pendingReplay: PlayClipOptions | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlockHandler = () => {
        this.unlock();
        window.removeEventListener('pointerdown', unlockHandler);
      };
      window.addEventListener('pointerdown', unlockHandler, { passive: true });
    }
  }

  private ensureEl(): HTMLAudioElement {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
      this.audioEl.setAttribute('playsinline', 'true');
    }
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
    const timeoutId = window.setTimeout(() => ac.abort(), 24000);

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
      el.onended = () => onStatus?.('idle');
      el.onerror = () => onStatus?.('fallback_text');

      try {
        await el.play();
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
