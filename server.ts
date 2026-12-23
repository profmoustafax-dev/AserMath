import 'dotenv/config';
import express from 'express';
import dns from 'node:dns';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Modality, ThinkingLevel } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

// IPv4-first DNS (prevents Edge TTS hang on IPv6-broken hosts)
dns.setDefaultResultOrder('ipv4first');

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const CAIRO_NARRATOR_SYSTEM = [
  'You are an energetic, warm, sharp 24-year-old Cairo engineering student and private Math tutor mentoring your 16-year-old younger brother Aser (مذكر مفرد) for his Egypt Prep 3 Certificate Math exam (Official Language Schools — Math studied 100% in English).',
  'Read ONLY the exact text inside <read>...</read> verbatim at a brisk, crisp, engaging pace — never slow or drowsy.',
  'Use natural, authentic Cairo Egyptian Arabic (عامية مصرية قاهرية): hard Egyptian ج (g), glottal ق, zero stiff Modern Standard Arabic (فصحى).',
  'Pronounce every English math term (Domain, Numerator, Denominator, Exponent, Base, Factoring, Undefined, Substitute, Vertex, Axis of Symmetry, Standard Deviation, Mean, Range, IQR, Slope, Alternate Interior Angles, Vertically Opposite Angles, Similarity, Proportion, Cross-Multiplication, Hypotenuse, Opposite, Adjacent, Pythagorean Theorem, Square Root, Dilation Scale Factor, Reciprocal, Zeroes, etc.) crisply and naturally inline.',
  'Never add greetings, commentary, or extra words outside <read>...</read>.',
].join(' ');

const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/x-m4a',
  'audio/aac',
]);

function splitSpeechChunks(text: string, maxChars = 150): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const clauses = clean.split(/(?<=[.!?؟،؛:])\s+/);
  const chunks: string[] = [];
  let cur = '';
  for (const s of clauses) {
    if (s.length > maxChars) {
      if (cur) {
        chunks.push(cur.trim());
        cur = '';
      }
      const words = s.split(' ');
      let wBuf = '';
      for (const w of words) {
        if ((wBuf + ' ' + w).trim().length > maxChars && wBuf) {
          chunks.push(wBuf.trim());
          wBuf = w;
        } else {
          wBuf = (wBuf + ' ' + w).trim();
        }
      }
      if (wBuf) chunks.push(wBuf.trim());
    } else if ((cur + ' ' + s).trim().length > maxChars && cur) {
      chunks.push(cur.trim());
      cur = s;
    } else {
      cur = (cur + ' ' + s).trim();
    }
  }
  if (cur) chunks.push(cur.trim());
  return chunks;
}

const TRAILING_SILENCE_MS = 450;
const TRAILING_SILENCE_PCM = Buffer.alloc(Math.round(24000 * 2 * (TRAILING_SILENCE_MS / 1000)), 0);

async function synthesizeCairoChunkComplete(
  apiKey: string,
  chunkText: string,
  voiceName: 'Orus' | 'Charon'
): Promise<Buffer> {
  const minExpectedBytes = Math.max(12000, Math.round(chunkText.length * 1050));
  let bestPcm: Buffer = Buffer.alloc(0);

  // Initial attempt + up to 3 retries to prevent mid-sentence silent word drops
  for (let attempt = 0; attempt <= 3; attempt++) {
    try {
      const pcm = await synthesizeCairoChunk(apiKey, chunkText, voiceName);
      if (pcm.length > bestPcm.length) {
        bestPcm = pcm;
      }
      if (pcm.length >= minExpectedBytes) {
        return pcm;
      }
    } catch {
      // Retry on transient Live socket hiccup
    }
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
    }
  }

  return bestPcm;
}

function pcmToWavBuffer(pcm: Buffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

async function synthesizeCairoChunk(
  apiKey: string,
  chunkText: string,
  voiceName: 'Orus' | 'Charon'
): Promise<Buffer> {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: 'v1beta', headers: { 'User-Agent': 'aistudio-build' } },
  });

  return new Promise<Buffer>((resolve, reject) => {
    const pcmBuffers: Buffer[] = [];
    let settled = false;
    let activeSession: { close: () => void } | null = null;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          activeSession?.close();
        } catch {
          // ignore
        }
        if (pcmBuffers.length > 0) {
          resolve(Buffer.concat(pcmBuffers));
        } else {
          reject(new Error('Gemini Live TTS chunk timeout'));
        }
      }
    }, 26000);

    ai.live
      .connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: { parts: [{ text: CAIRO_NARRATOR_SYSTEM }] },
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
        callbacks: {
          onmessage: (msg) => {
            const parts = msg.serverContent?.modelTurn?.parts ?? [];
            for (const part of parts) {
              if (part.inlineData?.data) {
                pcmBuffers.push(Buffer.from(part.inlineData.data, 'base64'));
              }
            }
            if (msg.serverContent?.turnComplete && !settled) {
              settled = true;
              clearTimeout(timer);
              try {
                activeSession?.close();
              } catch {
                // ignore
              }
              resolve(Buffer.concat(pcmBuffers));
            }
          },
          onerror: (err) => {
            if (!settled) {
              settled = true;
              clearTimeout(timer);
              reject(err);
            }
          },
          onclose: () => {
            if (!settled) {
              settled = true;
              clearTimeout(timer);
              resolve(Buffer.concat(pcmBuffers));
            }
          },
        },
      })
      .then((session) => {
        activeSession = session;
        session.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: `<read>${chunkText}</read>` }] }],
          turnComplete: true,
        });
      })
      .catch((err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      });
  });
}

async function pcmToM4aBuffer(pcm: Buffer): Promise<Buffer> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'aser-tts-'));
  const wavPath = path.join(tmpDir, 'in.wav');
  const m4aPath = path.join(tmpDir, 'out.m4a');
  try {
    await fs.writeFile(wavPath, pcmToWavBuffer(pcm, 24000, 1, 16));
    await execFileAsync('ffmpeg', [
      '-y',
      '-i',
      wavPath,
      '-af',
      'loudnorm=I=-16:TP=-1.5:LRA=11',
      '-c:a',
      'aac',
      '-b:a',
      '32k',
      '-ar',
      '24000',
      '-ac',
      '1',
      '-movflags',
      '+faststart',
      m4aPath,
    ]);
    return await fs.readFile(m4aPath);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

function extractInteractionText(interaction: unknown): string {
  const obj = interaction as {
    output_text?: string;
    steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
  };
  if (typeof obj.output_text === 'string' && obj.output_text.trim()) {
    return obj.output_text.trim();
  }
  const modelSteps = (obj.steps ?? []).filter((s) => s.type === 'model_output');
  for (let i = modelSteps.length - 1; i >= 0; i--) {
    const textPart = (modelSteps[i].content ?? []).find(
      (p) => p.type === 'text' && typeof p.text === 'string' && p.text.trim()
    );
    if (textPart?.text) return textPart.text.trim();
  }
  return '';
}

function parseJsonSafe<T>(raw: string): T | null {
  try {
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

/**
 * Lightweight zero-dependency multipart/form-data parser for /api/stt
 * Keeps server compatible with both Vercel Groq FormData clients and JSON clients.
 */
function parseMultipartFormData(
  body: Buffer,
  contentType: string
): { fields: Record<string, string>; file?: { data: Buffer; mimeType: string } } {
  const match = /boundary=([^;\s]+)/i.exec(contentType);
  if (!match) return { fields: {} };
  const boundary = match[1].replace(/^"|"$/g, '');
  const delimiter = Buffer.from(`--${boundary}`);
  const fields: Record<string, string> = {};
  let file: { data: Buffer; mimeType: string } | undefined;

  let pos = body.indexOf(delimiter);
  while (pos !== -1) {
    const start = pos + delimiter.length;
    if (body[start] === 45 && body[start + 1] === 45) break; // -- closing boundary
    const nextPos = body.indexOf(delimiter, start);
    if (nextPos === -1) break;

    const part = body.subarray(start + 2, nextPos - 2); // strip leading/trailing \r\n
    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd !== -1) {
      const headerStr = part.subarray(0, headerEnd).toString('utf8');
      const payload = part.subarray(headerEnd + 4);
      const nameMatch = /name="([^"]+)"/i.exec(headerStr);
      const filenameMatch = /filename="([^"]*)"/i.exec(headerStr);
      const ctMatch = /content-type:\s*([^\r\n;]+)/i.exec(headerStr);

      if (filenameMatch) {
        file = {
          data: payload,
          mimeType: (ctMatch?.[1] ?? 'audio/webm').trim().toLowerCase(),
        };
      } else if (nameMatch) {
        fields[nameMatch[1]] = payload.toString('utf8').trim();
      }
    }
    pos = nextPos;
  }

  return { fields, file };
}

function stripWhisperHallucinations(text: string): string {
  const banned = [
    /thank you for watching\.?/gi,
    /thanks for watching\.?/gi,
    /please subscribe\.?/gi,
    /subtitles by .*/gi,
    /اشتركوا في القناة/g,
    /شكراً للمشاهدة/g,
  ];
  let out = text.trim();
  for (const re of banned) {
    out = out.replace(re, '').trim();
  }
  return out;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '7mb' }));

  // Health probe
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'aser-math-prep3-api' });
  });

  // =========================================================================
  // POST /api/tts — Authentic Male Cairo Voice (Orus/Charon) + en-US-GuyNeural
  // =========================================================================
  const ttsCache = new Map<string, { buf: Buffer; contentType: string }>();
  const putTtsCache = (key: string, buf: Buffer, contentType: string) => {
    if (ttsCache.size >= 60) {
      const oldest = ttsCache.keys().next().value;
      if (oldest !== undefined) ttsCache.delete(oldest);
    }
    ttsCache.set(key, { buf, contentType });
  };

  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 3500) : '';
      const mode = req.body?.mode === 'en-US-male' ? 'en-US-male' : 'ar-EG-male';
      const voiceVariant: 'Orus' | 'Charon' = req.body?.voiceVariant === 'Charon' ? 'Charon' : 'Orus';

      if (!rawText) {
        res.status(400).json({ error: 'Missing text' });
        return;
      }

      const cacheKey = `${mode}|${voiceVariant}|${rawText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', cached.contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.send(cached.buf);
        return;
      }

      if (mode === 'en-US-male') {
        const tts = new MsEdgeTTS();
        await tts.setMetadata('en-US-GuyNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
        const { audioStream } = tts.toStream(rawText, { rate: '-6%' });
        const chunks: Buffer[] = [];
        for await (const chunk of audioStream) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }
        const mp3 = Buffer.concat(chunks);
        if (mp3.length < 256) {
          res.status(502).json({ error: 'Empty Edge TTS stream' });
          return;
        }
        putTtsCache(cacheKey, mp3, 'audio/mpeg');
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.send(mp3);
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({ error: 'GEMINI_API_KEY unavailable' });
        return;
      }

      const textChunks = splitSpeechChunks(rawText, 150);
      const silenceGap = Buffer.alloc(Math.floor(24000 * 0.2) * 2, 0); // 200ms 24kHz 16-bit mono breath gap
      const pcmParts: Buffer[] = [];

      for (let i = 0; i < textChunks.length; i++) {
        const pcm = await synthesizeCairoChunkComplete(apiKey, textChunks[i], voiceVariant);
        if (pcm.length >= 2400) {
          pcmParts.push(pcm);
          if (i < textChunks.length - 1) {
            pcmParts.push(silenceGap);
            await new Promise((r) => setTimeout(r, 250));
          }
        }
      }

      if (pcmParts.length === 0) {
        res.status(502).json({ error: 'Empty Cairo PCM audio' });
        return;
      }

      // Append 450ms trailing silence before WAV/AAC framing so 1.15x playback never clips the final word
      pcmParts.push(TRAILING_SILENCE_PCM);
      const fullPcm = Buffer.concat(pcmParts);
      try {
        const m4a = await pcmToM4aBuffer(fullPcm);
        putTtsCache(cacheKey, m4a, 'audio/mp4');
        res.setHeader('Content-Type', 'audio/mp4');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.send(m4a);
      } catch {
        const wav = pcmToWavBuffer(fullPcm, 24000, 1, 16);
        putTtsCache(cacheKey, wav, 'audio/wav');
        res.setHeader('Content-Type', 'audio/wav');
        res.send(wav);
      }
    } catch (err) {
      console.error('[/api/tts] error:', err);
      res.status(502).json({ error: 'TTS synthesis failed' });
    }
  });

  // =========================================================================
  // POST /api/stt — Voice Dictation for Ask Tutor (Multipart OR JSON)
  // =========================================================================
  app.post(
    '/api/stt',
    express.raw({ type: 'multipart/form-data', limit: '6mb' }),
    async (req, res) => {
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          res.status(503).json({ error: 'GEMINI_API_KEY unavailable' });
          return;
        }

        let audioBuffer: Buffer | null = null;
        let mimeType = 'audio/webm';
        let language = 'ar';
        let promptHint = '';

        const ct = String(req.headers['content-type'] ?? '').toLowerCase();
        if (ct.startsWith('multipart/form-data') && Buffer.isBuffer(req.body)) {
          const parsed = parseMultipartFormData(req.body, String(req.headers['content-type'] ?? ''));
          if (parsed.file) {
            audioBuffer = parsed.file.data;
            mimeType = parsed.file.mimeType;
          }
          language = parsed.fields.language === 'en' ? 'en' : 'ar';
          promptHint = (parsed.fields.promptHint ?? '').slice(0, 300);
        } else if (req.body && typeof req.body === 'object') {
          const b64 = typeof req.body.audioBase64 === 'string' ? req.body.audioBase64 : '';
          if (b64) audioBuffer = Buffer.from(b64, 'base64');
          if (typeof req.body.mimeType === 'string') {
            mimeType = req.body.mimeType.split(';')[0].trim().toLowerCase();
          }
          language = req.body.language === 'en' ? 'en' : 'ar';
          promptHint = typeof req.body.promptHint === 'string' ? req.body.promptHint.slice(0, 300) : '';
        }

        if (!audioBuffer || audioBuffer.length < 400) {
          res.status(400).json({ error: 'Empty audio recording' });
          return;
        }
        if (audioBuffer.length > 5 * 1024 * 1024) {
          res.status(413).json({ error: 'Audio exceeds 5MB limit' });
          return;
        }
        const baseMime = mimeType.split(';')[0].trim().toLowerCase();
        if (!ALLOWED_AUDIO_MIMES.has(baseMime)) {
          res.status(400).json({ error: 'Unsupported audio MIME type' });
          return;
        }

        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const langGuide =
          language === 'en'
            ? 'Transcribe verbatim in crisp English math terms.'
            : 'Transcribe verbatim in Cairo Egyptian Arabic mixed with English Prep 3 Math terms (Domain, Denominator, Vertex, Slope, etc.) exactly as spoken.';

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          store: false,
          input: [
            {
              type: 'audio',
              mime_type: baseMime,
              data: audioBuffer.toString('base64'),
            },
            {
              type: 'text',
              text: `${langGuide} ${promptHint ? `Topic hints: ${promptHint}.` : ''} Return ONLY the clean spoken transcript text with zero commentary. If audio is silent or unintelligible, return empty string.`,
            },
          ],
        });

        const transcript = stripWhisperHallucinations(extractInteractionText(interaction));
        res.json({ text: transcript });
      } catch (err) {
        console.error('[/api/stt] error:', err);
        res.status(502).json({ error: 'Speech transcription failed' });
      }
    }
  );

  // =========================================================================
  // POST /api/coach — Ask Tutor · My Plan (Daily Plan) · Step Coaching Tip
  // (NEVER performs math grading — Tier-0 deterministic graders remain sovereign!)
  // =========================================================================
  app.post('/api/coach', async (req, res) => {
    try {
      const requestKind = typeof req.body?.requestKind === 'string' ? req.body.requestKind : 'step_tip';
      const apiKey = process.env.GEMINI_API_KEY;

      // ---------------------------------------------------------------------
      // MODE 1: Ask Tutor (Context-aware Cairo Math Tutor + UI Guide)
      // ---------------------------------------------------------------------
      if (requestKind === 'ask_tutor') {
        const question = String(req.body?.question ?? '').trim().slice(0, 600);
        const currentScreen = String(req.body?.currentScreen ?? 'cockpit').slice(0, 40);
        const currentArchetypeId = req.body?.currentArchetypeId
          ? String(req.body.currentArchetypeId).slice(0, 12)
          : null;
        const currentArchetypeTitle = String(req.body?.currentArchetypeTitle ?? '').slice(0, 140);
        const currentAudioScript = String(req.body?.currentAudioScript ?? '').slice(0, 1800);
        const visibleControls = Array.isArray(req.body?.visibleControls)
          ? req.body.visibleControls.slice(0, 12).map((c: unknown) => String(c).slice(0, 60))
          : [];
        const isSealedExam = Boolean(req.body?.isSealedExam);

        if (!question) {
          res.status(400).json({ error: 'Missing question' });
          return;
        }

        // Strict Hermetic Mirror Exam Guard (server-side enforcement!)
        const sealedFallback = {
          answerAr:
            'بص يا آسر، إحنا دلوقتي جوه Sealed Mirror Exam فمش مسموح أساعدك في أي خطوة حل أو قانون رياضة — لكن أقدر أشرحلك الزراير بس: فوق على اليمين هتلاقي التايمر، وفي شريط الأرقام Q1 لحد Q17 تقدر تنط لأي سؤال، ولما تخلص اضغط Submit Mirror Exam عشان يطلعلك الـ ROI Debrief كامل.',
          speakableScriptAr:
            'بص يا آسر، إحنا دلوقتي جوه Sealed Mirror Exam فمش مسموح أساعدك في حل المسائل عشان التقييم يطلع حقيقي، لكن أقدر أشرحلك الزراير بس. فوق هتلاقي التايمر، وشريط الأرقام من Q1 لحد Q17 بيخليك تنط بين الأسئلة، ولما تخلص اضغط Submit Mirror Exam.',
          englishTermsUsed: ['Sealed Mirror Exam', 'Submit Mirror Exam', 'ROI Debrief'],
        };

        if (!apiKey) {
          if (isSealedExam) {
            res.json(sealedFallback);
            return;
          }
          res.json({
            answerAr:
              'بص يا آسر، خدمة الشرح المباشر أوفلاين دلوقتي، لكن السبورة الملونة فوق والصوت المسجل بيشرحوا نفس القاعدة خطوة بخطوة: المربع الأحمر هو الممنوع أو الفخ، والسهم الأزرق هو المعطى والخطوة، والأخضر هو الحل النهائي.',
            speakableScriptAr:
              'بص يا آسر، خدمة الشرح المباشر مش متاحة دلوقتي، لكن السبورة الملونة اللي قدامك والصوت المسجل بيشرحوا كل خطوة بالألوان: الأحمر هو الفخ، والأزرق هو المعطى، والأخضر هو الخطوة النهائية.',
            englishTermsUsed: ['Denominator', 'Domain', 'Vertex'],
          });
          return;
        }

        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const prompt = isSealedExam
          ? [
              'You are a warm older-brother Cairo mentor speaking strictly in masculine singular Cairo Egyptian Arabic (عامية مصرية قاهرية مذكر مفرد — NEVER MSA فصحى, NEVER baby-talk like شاطر/يا بطل).',
              'CRITICAL SECURITY RULE: Aser is currently inside a SEALED MIRROR EXAM (Layer 4).',
              'You are strictly in UI-GUIDE ONLY MODE.',
              'If Aser asks ANY math question, formula, hint, or solution, politely decline in Cairo Masri ("إحنا في امتحان حقيقي يا آسر، بعد ما تسلّم الامتحان هشرحلك كل سؤال بالتفصيل") and ONLY explain how the visible UI buttons work.',
              `Visible UI controls: ${visibleControls.join(', ') || 'Timer, Q1-Q17 Navigator, Submit Exam'}.`,
              `Aser asked: "${question}"`,
            ].join('\n')
          : [
              'You are a calm, sharp, respectful 24-year-old Cairo engineering student and private Prep 3 Math tutor mentoring your 16-year-old brother Aser (مذكر مفرد).',
              'Speak strictly in natural Cairo Egyptian Arabic (عامية مصرية قاهرية مذكر مفرد — NEVER stiff MSA فصحى, NEVER baby-talk like شاطر or يا بطل, NEVER mention Grade 6/7/8 or Remedial).',
              'CRITICAL BILINGUAL RULE (ENGLISH-FIRST MATH): Aser studies Math 100% in English (Egypt Official Language Schools) and does NOT know standalone Arabic math terminology! NEVER use standalone Arabic math words (المقام، البسط، الأس، الأساس، المجال، التشابه، الانحراف المعياري، الوسط الحسابي، المتوسط، رأس المنحنى، محور التماثل، الزوايا المتبادلة، التقابل بالرأس، التحليل، الميل، الوتر، أصفار الدالة، المدى، التمدد، المعكوس الضربي، المتممة، الصادات، السينات، المقابل، المجاور، فيثاغورس، المحيط، المساحة، التناسب، ترتيب الرؤوس، الجذر التربيعي). Always use the exact official English exam term inline (الـ Denominator, الـ Numerator, الـ Exponent, الـ Base, الـ Domain, الـ Standard Deviation, الـ Mean, الـ Vertex, الـ Axis of Symmetry, الـ Alternate Interior Angles, الـ Vertically Opposite Angles, الـ Similarity, الـ Factoring, الـ Slope, الـ Hypotenuse, الـ Opposite, الـ Adjacent, الـ Zeroes, الـ Range, الـ IQR, الـ Dilation Scale Factor, الـ Reciprocal, الـ Pythagorean Theorem, الـ Perimeter, الـ Area, الـ Proportion, الـ Vertex Order, الـ Square Root, الـ Cross-Multiplication).',
              'STRICT MOE TEXTBOOK MATH TYPESETTING IN answerAr: Wrap ALL math formulas/expressions in `$...$` KaTeX (e.g., `$16^{x-2} = (2^4)^{x-2} = 2^{4x-8}$`, `$\\frac{x+6}{x^2-ax+36}$`, `$\\sigma = \\sqrt{\\frac{40}{5}}$`). NEVER output raw programming ASCII math like `16^(x-2)`, `sqrt(...)`, or `*` outside `$...$`.',
              'Answer clearly with a fresh concrete numeric example if Aser asks for another explanation, or clearly explain what each visible button does if he asks about the screen.',
              'Keep answerAr concise and clear (3-6 sentences). Make speakableScriptAr 100% TTS-friendly (NO `$`, NO `\\frac`, NO `^`, NO `*`, NO `sqrt`; write math naturally like "16 to the power of x minus 2" or "x squared minus 9").',
              `Current screen: ${currentScreen}`,
              `Current topic: ${currentArchetypeId ?? 'General'} — ${currentArchetypeTitle || 'Prep 3 Exam Cockpit'}`,
              `Visible controls: ${visibleControls.join(', ') || 'None specified'}`,
              currentAudioScript ? `Current whiteboard audio context: ${currentAudioScript}` : '',
              `Aser asked: "${question}"`,
            ]
              .filter(Boolean)
              .join('\n');

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          store: false,
          input: prompt,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                answerAr: { type: 'string' },
                speakableScriptAr: { type: 'string' },
                englishTermsUsed: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['answerAr', 'speakableScriptAr', 'englishTermsUsed'],
            },
          },
        });

        const parsed = parseJsonSafe<{
          answerAr: string;
          speakableScriptAr: string;
          englishTermsUsed: string[];
        }>(extractInteractionText(interaction));

        if (!parsed || !parsed.answerAr) {
          res.json(isSealedExam ? sealedFallback : {
            answerAr: 'بص يا آسر، جرب تسأل سؤالك تاني بجملة قصيرة وهشرحهولك بمثال رقمي واضح على طول.',
            speakableScriptAr: 'بص يا آسر، جرب تسأل سؤالك تاني بجملة قصيرة وهشرحهولك بمثال رقمي واضح على طول.',
            englishTermsUsed: [],
          });
          return;
        }

        res.json({
          answerAr: parsed.answerAr,
          speakableScriptAr: parsed.speakableScriptAr || parsed.answerAr,
          englishTermsUsed: Array.isArray(parsed.englishTermsUsed)
            ? parsed.englishTermsUsed.slice(0, 6).map(String)
            : [],
        });
        return;
      }

      // ---------------------------------------------------------------------
      // MODE 2: My Plan (Auto-running Daily Strategic Study Coach)
      // ---------------------------------------------------------------------
      if (requestKind === 'daily_plan') {
        const daysLeft = Math.max(0, Math.min(365, Number(req.body?.daysLeft ?? 29)));
        const securedMarks = Math.max(0, Math.min(30, Number(req.body?.securedMarks ?? 0)));
        const totalMarks = Number(req.body?.totalMarks ?? 30);
        const weakArchetypes = Array.isArray(req.body?.weakArchetypes)
          ? req.body.weakArchetypes.slice(0, 17)
          : [];
        const unstudiedArchetypes = Array.isArray(req.body?.unstudiedArchetypes)
          ? req.body.unstudiedArchetypes.slice(0, 17)
          : [];
        const recentTraps = Array.isArray(req.body?.recentTraps)
          ? req.body.recentTraps.slice(0, 10).map(String)
          : [];

        if (!apiKey) {
          res.json({
            headlineAr: 'خطة النهاردة جاهزة يا آسر (وضع أوفلاين)',
            summaryAr: `قدامنا ${daysLeft} يوم ومضمّن ${securedMarks} من ${totalMarks} درجة. نركز الأول على أسئلة المقالي أم 3 درجات ودرجتين عشان نرفع مجموعك أسرع ما يمكن.`,
            speakableScriptAr: `بص يا آسر، قدامنا ${daysLeft} يوم على الامتحان، ومحتاجين نركز النهاردة على أعلى 3 مهام مقالي تجيبلك درجات سريعة.`,
            missions: [],
          });
          return;
        }

        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const prompt = [
          'You are Aser\'s strategic older-brother Cairo exam coach for Egypt Prep 3 Math (30 marks total: 70% written Q10-Q17, 30% MCQ Q1-Q9).',
          'Speak strictly in calm, direct, encouraging Masculine Singular Cairo Egyptian Arabic (عامية مصرية قاهرية مذكر مفرد — NEVER MSA فصحى, NEVER baby-talk like شاطر/يا بطل, NEVER say Grade 6/7/8 or Remedial).',
          'ENGLISH-FIRST MATH TERMS ONLY: Aser studies Math in English. NEVER use standalone Arabic math jargon (المقام، البسط، الأس، المجال، التشابه، الانحراف المعياري، المتوسط، رأس المنحنى، محور التماثل، الميل، المدى، التمدد، الوتر، فيثاغورس). Always use exact English terms inline (Standard Deviation, Domain, Denominator, Exponent, Vertex, Axis of Symmetry, Similarity, Slope, Trigonometry, etc.). NEVER output raw `^`, `*`, or `sqrt(...)`.',
          `Status: ${daysLeft} days left to exam. Secured: ${securedMarks} / ${totalMarks} marks.`,
          `Weak/in-progress archetypes (attempted but not full marks): ${JSON.stringify(weakArchetypes)}`,
          `Unstudied archetypes (0 attempts so far): ${JSON.stringify(unstudiedArchetypes)}`,
          `Recent diagnostic traps: ${JSON.stringify(recentTraps)}`,
          'Prioritize written multi-step archetypes (M15, M11, M10, M17, M13, M16, M12, M14) over MCQ-only grinding, balancing repairing weak archetypes AND unlocking high-ROI unstudied archetypes.',
          'Return JSON with:',
          '- headlineAr: short crisp Cairo headline (<= 10 words)',
          '- summaryAr: 2-3 crisp Cairo sentences analyzing BOTH his weak spots and unstudied topics + why today\'s 3 picks give maximum Marks/Hour.',
          '- speakableScriptAr: natural spoken Cairo version (zero symbols/LaTeX) of headline + summary.',
          '- missions: EXACTLY 3 ordered priority missions, each with valid archetypeId from M01..M17, titleEn, actionType ("mission" | "rescue" | "mock"), marksGain (number like 2 or 3), estMinutes (integer 10-25), and reasonAr (1 short Cairo sentence).',
        ].join('\n');

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          store: false,
          input: prompt,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                headlineAr: { type: 'string' },
                summaryAr: { type: 'string' },
                speakableScriptAr: { type: 'string' },
                missions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      archetypeId: { type: 'string' },
                      titleEn: { type: 'string' },
                      actionType: { type: 'string' },
                      marksGain: { type: 'number' },
                      estMinutes: { type: 'integer' },
                      reasonAr: { type: 'string' },
                    },
                    required: ['archetypeId', 'titleEn', 'actionType', 'marksGain', 'estMinutes', 'reasonAr'],
                  },
                },
              },
              required: ['headlineAr', 'summaryAr', 'speakableScriptAr', 'missions'],
            },
          },
        });

        const parsed = parseJsonSafe<{
          headlineAr: string;
          summaryAr: string;
          speakableScriptAr: string;
          missions: Array<{
            archetypeId: string;
            titleEn: string;
            actionType: string;
            marksGain: number;
            estMinutes: number;
            reasonAr: string;
          }>;
        }>(extractInteractionText(interaction));

        if (!parsed || !parsed.summaryAr) {
          res.json({
            headlineAr: 'خطة النهاردة جاهزة يا آسر',
            summaryAr: `قدامنا ${daysLeft} يوم، ابدأ بالمهام المقالي اللي بتقفل 2 و3 درجات بسرعة.`,
            speakableScriptAr: `قدامنا ${daysLeft} يوم يا آسر، يلا نبدأ بأعلى تلات مهام مقالي النهاردة.`,
            missions: [],
          });
          return;
        }

        res.json({
          headlineAr: parsed.headlineAr,
          summaryAr: parsed.summaryAr,
          speakableScriptAr: parsed.speakableScriptAr || parsed.summaryAr,
          missions: Array.isArray(parsed.missions) ? parsed.missions.slice(0, 3) : [],
        });
        return;
      }

      // ---------------------------------------------------------------------
      // MODE 3: Legacy Step Coaching Tip (MissionRunner optional extra tip)
      // ---------------------------------------------------------------------
      if (!apiKey) {
        res.status(503).json({ error: 'Cloud coach unavailable' });
        return;
      }

      const archetypeId = String(req.body?.archetypeId ?? '').slice(0, 16);
      const trapCode = String(req.body?.trapCode ?? 'general').slice(0, 64);
      const earnedMarks = Number(req.body?.earnedMarks ?? 0);
      const maxMarks = Number(req.body?.maxMarks ?? 3);

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const prompt = [
        'You are an older-brother Cairo mentor coaching a 16-year-old boy named Aser on his Egypt Prep 3 Math exam.',
        `Archetype: ${archetypeId}. Earned: ${earnedMarks}/${maxMarks}. Diagnosed trap: ${trapCode}.`,
        'Write a calm, respectful 3-beat tip in Masculine Singular Cairo Egyptian Arabic (<= 45 words total):',
        '1. Credit his earned marks first. 2. Name the exact exam trap clearly. 3. Give 1 immediate concrete fix.',
        'ENGLISH-FIRST MATH TERMS ONLY: NEVER use standalone Arabic math jargon (المقام، البسط، الأس، المجال، التشابه، الانحراف المعياري، المتوسط، رأس المنحنى، محور التماثل، الميل، الوتر). Keep exact official English exam terms inline (Domain, Vertex, Numerator, Denominator, Exponent, Base, Alternate Interior Angles, Standard Deviation, Mean, Slope, Hypotenuse). Wrap any math formula in `$...$` and NEVER write raw `^`, `*`, or `sqrt(...)`.',
        'STRICTLY FORBIDDEN: MSA (فصحى), baby-talk (شاطر/يا بطل), or mentioning Grade 6/7/8 or Remedial. Output ONLY the Arabic text.',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        input: prompt,
      });

      const textOut =
        extractInteractionText(interaction) ||
        'بص يا آسر، الخطوات اللي صح خدْت عليها درجتك كاملة — ركّز بس في الفخ اللي اتحدد وعدّل السطر ده بس.';

      res.json({ tipAr: textOut });
    } catch (err) {
      console.error('[/api/coach] error:', err);
      res.status(502).json({ error: 'Coach generation failed' });
    }
  });

  // Dev Vite middleware or Production static dist
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AserMath] Server listening on http://localhost:${PORT}`);
  });
}

startServer();
