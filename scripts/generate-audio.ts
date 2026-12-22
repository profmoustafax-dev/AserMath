import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, Modality, ThinkingLevel } from '@google/genai';
import { ARCHETYPES } from '../src/data/archetypes';
import { PREREQ_NODES } from '../src/data/prereqs';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY ?? '';
const OUT_DIR = path.resolve(process.cwd(), 'public/subjects/math-prep3/audio');

const NARRATOR_SYSTEM = `You are a calm 24-year-old male Cairo engineering student mentoring your 16-year-old brother Aser in natural Masri (hard Egyptian ج, glottal ق, crisp English Math terms).
Read ONLY the exact text inside <read>...</read> verbatim in a calm, respectful older-brother tone. Do NOT add greetings, commentary, or extra words.`;

interface ClipJob {
  clipId: string;
  voiceName: 'Orus' | 'Charon';
  text: string;
}

const JOBS: ClipJob[] = [
  // Core 60s Written Archetype Briefings (Orus — firm tactical coaching)
  { clipId: 'brief_M15', voiceName: 'Orus', text: ARCHETYPES.M15.briefingSpeechAr },
  { clipId: 'brief_M11', voiceName: 'Orus', text: ARCHETYPES.M11.briefingSpeechAr },
  { clipId: 'brief_M10', voiceName: 'Orus', text: ARCHETYPES.M10.briefingSpeechAr },
  { clipId: 'brief_M17', voiceName: 'Orus', text: ARCHETYPES.M17.briefingSpeechAr },
  { clipId: 'brief_M13', voiceName: 'Orus', text: ARCHETYPES.M13.briefingSpeechAr },
  { clipId: 'brief_M16', voiceName: 'Orus', text: ARCHETYPES.M16.briefingSpeechAr },
  { clipId: 'brief_M12', voiceName: 'Orus', text: ARCHETYPES.M12.briefingSpeechAr },
  { clipId: 'brief_M14', voiceName: 'Orus', text: ARCHETYPES.M14.briefingSpeechAr },
  // Core 90s Tool Unlock Rescues (Charon — measured calm repair)
  { clipId: 'rescue_N1', voiceName: 'Charon', text: PREREQ_NODES.N1.speechAr },
  { clipId: 'rescue_D2', voiceName: 'Charon', text: PREREQ_NODES.D2.speechAr },
  { clipId: 'rescue_G2', voiceName: 'Charon', text: PREREQ_NODES.G2.speechAr },
  { clipId: 'rescue_F3', voiceName: 'Charon', text: PREREQ_NODES.F3.speechAr },
  { clipId: 'rescue_N5', voiceName: 'Charon', text: PREREQ_NODES.N5.speechAr },
  { clipId: 'rescue_E1', voiceName: 'Charon', text: PREREQ_NODES.E1.speechAr },
];

function chunkText(text: string, maxChars = 220): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return [clean];
  const sentences = clean.split(/(?<=[.!?؟،])\s+/);
  const chunks: string[] = [];
  let cur = '';
  for (const s of sentences) {
    if ((cur + ' ' + s).trim().length <= maxChars) {
      cur = (cur + ' ' + s).trim();
    } else {
      if (cur) chunks.push(cur);
      cur = s;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

async function synthChunk(
  liveAi: GoogleGenAI,
  text: string,
  voiceName: 'Orus' | 'Charon'
): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const parts: Buffer[] = [];
    let done = false;
    let activeSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    const timer = setTimeout(() => {
      if (!done) {
        finish(new Error('Chunk timeout'));
      }
    }, 30000);

    const finish = (err?: Error) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try {
        activeSession?.close();
      } catch {
        // ignore close errors
      }
      if (err) reject(err);
      else resolve(Buffer.concat(parts));
    };

    liveAi.live
      .connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction: { parts: [{ text: NARRATOR_SYSTEM }] },
        },
        callbacks: {
          onopen: () => {},
          onmessage: (msg) => {
            for (const p of msg.serverContent?.modelTurn?.parts ?? []) {
              if (p.inlineData?.data) {
                parts.push(Buffer.from(p.inlineData.data, 'base64'));
              }
            }
            if (msg.serverContent?.turnComplete) finish();
          },
          onerror: (e) => finish(new Error(e?.message ?? 'Socket error')),
          onclose: () => {
            if (!done) {
              if (parts.length > 0) finish();
              else finish(new Error('Closed empty'));
            }
          },
        },
      })
      .then((session) => {
        activeSession = session;
        if (done) {
          try {
            session.close();
          } catch {
            // ignore
          }
          return;
        }
        session.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: `<read>${text}</read>` }] }],
          turnComplete: true,
        });
      })
      .catch((err: unknown) => finish(err instanceof Error ? err : new Error(String(err))));
  });
}

async function main() {
  if (!GEMINI_API_KEY) {
    console.error('Missing GEMINI_API_KEY; skipping static audio generation.');
    process.exit(1);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const liveAi = new GoogleGenAI({
    apiKey: GEMINI_API_KEY,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const breathGap = Buffer.alloc(9600, 0); // 200ms at 24kHz 16-bit mono
  let generated = 0;
  let skipped = 0;

  async function runJob(job: ClipJob) {
    const outPath = path.join(OUT_DIR, `${job.clipId}.m4a`);
    // LOCK B: Never overwrite already-verified .m4a files!
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2048) {
      console.log(`[SKIP] ${job.clipId}.m4a already exists`);
      skipped++;
      return;
    }

    const chunks = chunkText(job.text, 160);
    const pcmBuffers: Buffer[] = [];
    let ok = true;

    for (let i = 0; i < chunks.length; i++) {
      try {
        const pcm = await synthChunk(liveAi, chunks[i], job.voiceName);
        if (pcm.length < 4800) {
          throw new Error(`PCM too short: ${pcm.length}`);
        }
        pcmBuffers.push(pcm);
        if (i < chunks.length - 1) pcmBuffers.push(breathGap);
      } catch (err) {
        console.error(`[FAIL] ${job.clipId} chunk ${i}:`, err);
        ok = false;
        break;
      }
    }

    if (!ok) return;

    const rawPath = path.join(OUT_DIR, `${job.clipId}.pcm`);
    fs.writeFileSync(rawPath, Buffer.concat(pcmBuffers));
    try {
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-f',
          's16le',
          '-ar',
          '24000',
          '-ac',
          '1',
          '-i',
          rawPath,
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
          outPath,
        ],
        { stdio: 'pipe' }
      );
      const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
      console.log(`[OK]   ${job.clipId}.m4a (${job.voiceName}, ${sizeKb} KB)`);
      generated++;
    } finally {
      if (fs.existsSync(rawPath)) fs.unlinkSync(rawPath);
    }
  }

  const queue = [...JOBS];
  const workers = Array.from({ length: 3 }, async () => {
    while (queue.length > 0) {
      const next = queue.shift();
      if (next) await runJob(next);
    }
  });
  await Promise.all(workers);

  console.log(`Audio batch done: ${generated} generated, ${skipped} skipped.`);
}

void main();
