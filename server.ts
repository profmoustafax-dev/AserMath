import 'dotenv/config';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { GoogleGenAI, Modality, ThinkingLevel } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

// IPv4-first DNS resolution for reliable Edge TTS & Gemini Live connections
dns.setDefaultResultOrder('ipv4first');

const PORT = Number(process.env.PORT ?? 3000);
const isProd = process.env.NODE_ENV === 'production';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY ?? '';

const ai = GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const liveAi = GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const CAIRO_COACH_SYSTEM = `You are a calm, respectful 24-year-old Cairo engineering student mentoring your 16-year-old brother Aser for the Egypt Prep 3 (Grade 9) Math Certificate Exam.
RULES (NON-NEGOTIABLE):
1. Write ONLY in natural, understated Masculine Singular Cairo Egyptian Arabic (عامية مصرية قاهرية ذكورية محترمة). NEVER stiff MSA (فصحى).
2. Keep every official English Math term verbatim (e.g., domain, vertex, standard deviation, AA similarity, alternate interior angles).
3. Strictly <= 45 words total using 3 beats: [1. Credit earned marks first] -> [2. Name the exact exam trap] -> [3. Give one concrete immediate fix].
4. NEVER use baby-talk ("شاطر", "يا بطل", "دي سهلة جداً") and NEVER mention "Grade 6/7/8" or "Remedial".
5. NEVER invent new math problems, NEVER compute answers, and NEVER change the student's grade.`;

const CAIRO_NARRATOR_SYSTEM = `You are a calm 24-year-old male Cairo engineering student speaking to your 16-year-old brother Aser in natural Masri (hard Egyptian ج, glottal ق, crisp English Math terms).
Read ONLY the exact text inside <read>...</read> verbatim in a steady, measured, respectful older-brother tone. Do NOT add greetings, commentary, or extra words.`;

/** Splits text into <= 220-character natural sentence chunks so Gemini Live never truncates */
function chunkText(text: string, maxChars = 220): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const sentences = clean.split(/(?<=[.!?؟،])\s+/);
  const chunks: string[] = [];
  let cur = '';
  for (const s of sentences) {
    if ((cur + ' ' + s).trim().length <= maxChars) {
      cur = (cur + ' ' + s).trim();
    } else {
      if (cur) chunks.push(cur);
      if (s.length <= maxChars) {
        cur = s;
      } else {
        // Hard word wrap if a single clause exceeds maxChars
        const words = s.split(' ');
        let wBuf = '';
        for (const w of words) {
          if ((wBuf + ' ' + w).trim().length <= maxChars) {
            wBuf = (wBuf + ' ' + w).trim();
          } else {
            if (wBuf) chunks.push(wBuf);
            wBuf = w;
          }
        }
        cur = wBuf;
      }
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

/** Wraps raw 24 kHz 16-bit mono PCM into a standard RIFF WAV buffer */
function pcmToWav(pcm: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

/** Generates a single Cairo male voice PCM chunk via Gemini Live API (gemini-4-live) */
async function synthesizeLiveChunk(
  chunk: string,
  voiceName: 'Orus' | 'Charon'
): Promise<Buffer> {
  if (!liveAi) throw new Error('GEMINI_API_KEY not configured');

  return new Promise<Buffer>((resolve, reject) => {
    const pcmParts: Buffer[] = [];
    let settled = false;
    let activeSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    const timer = setTimeout(() => {
      if (!settled) {
        finish(new Error('Gemini Live TTS chunk timeout'));
      }
    }, 15000);

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        activeSession?.close();
      } catch {
        // ignore close errors
      }
      if (err) {
        reject(err);
      } else {
        resolve(Buffer.concat(pcmParts));
      }
    };

    liveAi.live
      .connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction: {
            parts: [{ text: CAIRO_NARRATOR_SYSTEM }],
          },
        },
        callbacks: {
          onopen: () => {},
          onmessage: (msg) => {
            const parts = msg.serverContent?.modelTurn?.parts ?? [];
            for (const part of parts) {
              if (part.inlineData?.data) {
                pcmParts.push(Buffer.from(part.inlineData.data, 'base64'));
              }
            }
            if (msg.serverContent?.turnComplete) {
              finish();
            }
          },
          onerror: (e) => {
            finish(new Error(e?.message ?? 'Live API socket error'));
          },
          onclose: () => {
            if (!settled) {
              if (pcmParts.length > 0) finish();
              else finish(new Error('Live API closed before audio arrived'));
            }
          },
        },
      })
      .then((session) => {
        activeSession = session;
        if (settled) {
          try {
            session.close();
          } catch {
            // ignore
          }
          return;
        }
        session.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: `<read>${chunk}</read>` }] }],
          turnComplete: true,
        });
      })
      .catch((err: unknown) => {
        finish(err instanceof Error ? err : new Error(String(err)));
      });
  });
}

/** Synthesizes Cairo Masri male speech with 220-char chunking + 200ms breath gap + min-byte check */
async function synthesizeCairoWav(text: string, voiceVariant: 'Orus' | 'Charon'): Promise<Buffer> {
  const chunks = chunkText(text, 220);
  if (chunks.length === 0) throw new Error('Empty TTS text');

  // 200ms silence gap at 24 kHz 16-bit mono = 24000 * 0.2 * 2 = 9600 bytes
  const breathGap = Buffer.alloc(9600, 0);
  const allPcm: Buffer[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const pcm = await synthesizeLiveChunk(chunks[i], voiceVariant);
    // PCM min-byte check (~150ms minimum audio)
    if (pcm.length < 4800) {
      throw new Error(`PCM chunk ${i} too short (${pcm.length} bytes)`);
    }
    allPcm.push(pcm);
    if (i < chunks.length - 1) {
      allPcm.push(breathGap);
    }
  }

  return pcmToWav(Buffer.concat(allPcm), 24000, 1, 16);
}

/** Synthesizes crisp standalone English Math terms via Edge TTS (en-US-GuyNeural, -6% rate) */
async function synthesizeEnglishTermMp3(text: string): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata('en-US-GuyNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text, { rate: '-6%' });
  const chunks: Buffer[] = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buf = Buffer.concat(chunks);
  if (buf.length < 512) throw new Error('Edge TTS returned empty audio');
  return buf;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Health route
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, subjectId: 'math-prep3', geminiConfigured: Boolean(GEMINI_API_KEY) });
  });

  // POST /api/coach — Calm Masculine Cairo Egyptian Arabic coaching tips (ZERO math computation/grading!)
  app.post('/api/coach', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const archetypeId = typeof body.archetypeId === 'string' ? body.archetypeId.slice(0, 12) : '';
      const archetypeTitle = typeof body.archetypeTitle === 'string' ? body.archetypeTitle.slice(0, 120) : '';
      const earnedMarks = typeof body.earnedMarks === 'number' ? body.earnedMarks : 0;
      const maxMarks = typeof body.maxMarks === 'number' ? body.maxMarks : 3;
      const trapCode = typeof body.trapCode === 'string' ? body.trapCode.slice(0, 64) : 'general';
      const failedStep = typeof body.failedStep === 'string' ? body.failedStep.slice(0, 140) : 'step';

      if (!archetypeId || !ai) {
        return res.status(200).json({
          tipAr: `خدت ${earnedMarks} من ${maxMarks} يا آسر. ركّز بس في خطوة ${failedStep} وجرّب تصلحها لوحدها وهتقفل السؤال.`,
          offlineFallback: true,
        });
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        generation_config: { thinking_level: 'low' },
        system_instruction: CAIRO_COACH_SYSTEM,
        input: `Archetype: ${archetypeId} (${archetypeTitle})
Earned: ${earnedMarks} / ${maxMarks}
Diagnosed trap: ${trapCode}
Flagged step: ${failedStep}
Give Aser one calm <=45-word 3-beat Cairo Masri coaching note.`,
      });

      const steps = interaction.steps ?? [];
      let tipAr = '';
      for (const step of steps) {
        if (step.type === 'model_output' && Array.isArray(step.content)) {
          for (const part of step.content) {
            if (part.type === 'text' && typeof part.text === 'string') {
              tipAr += part.text;
            }
          }
        }
      }
      tipAr = tipAr.trim();

      return res.json({
        tipAr:
          tipAr ||
          `خدت ${earnedMarks} من ${maxMarks} يا آسر. راجع خطوة ${failedStep} بس وهتقفل الدرجة.`,
      });
    } catch (err) {
      console.error('[/api/coach] error:', err);
      return res.status(200).json({
        tipAr: 'بص يا آسر، انت ماشي صح — راجع بس السطر اللي وقف معاك وجرّب تعدّله لوحده.',
        offlineFallback: true,
      });
    }
  });

  // POST /api/tts — Hybrid Male Cairo Voice (gemini-4-live) & English Terms (en-US-GuyNeural)
  app.post('/api/tts', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const rawText = typeof body.text === 'string' ? body.text.trim().slice(0, 900) : '';
      const mode = body.mode === 'en-US-male' ? 'en-US-male' : 'ar-EG-male';
      const voiceVariant: 'Orus' | 'Charon' = body.voiceVariant === 'Charon' ? 'Charon' : 'Orus';

      if (!rawText) {
        return res.status(400).json({ error: 'Missing text' });
      }

      if (mode === 'en-US-male') {
        const mp3 = await synthesizeEnglishTermMp3(rawText);
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.send(mp3);
      }

      if (!liveAi) {
        return res.status(503).json({ error: 'Live TTS unavailable (offline transcript active)' });
      }

      const wav = await synthesizeCairoWav(rawText, voiceVariant);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'no-store');
      return res.send(wav);
    } catch (err) {
      console.error('[/api/tts] error:', err);
      return res.status(503).json({ error: 'TTS temporarily unavailable' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Project Aser Math server listening on http://localhost:${PORT}`);
  });
}

void createServer();
