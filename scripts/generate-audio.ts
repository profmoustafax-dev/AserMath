import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, Modality, ThinkingLevel } from '@google/genai';
import { ARCHETYPES } from '../src/data/archetypes';
import { PREREQ_NODES } from '../src/data/prereqs';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY ?? '';
const OUT_DIR = path.resolve(process.cwd(), 'public/subjects/math-prep3/audio');

const FORCE_REGEN = process.argv.includes('--force');

const NARRATOR_SYSTEM = `You are a sharp, energetic 24-year-old male Cairo engineering tutor mentoring your 16-year-old brother Aser in natural Cairo Masri (hard Egyptian ج, glottal ق).
Pronounce EVERY English math term (like Denominator, Numerator, Domain, Exponent, Standard Deviation, Mean, Vertex, Axis of Symmetry, Alternate Interior Angles, Vertically Opposite Angles, Hypotenuse, Scale Factor, Slope, Parallel, Perpendicular, Reciprocal, Factor) in crisp, natural English seamlessly inside your Cairo Arabic sentences.
Speak at a brisk, lively, confident teaching pace like a great private math tutor walking through a whiteboard — clear, engaging, never slow or sleepy.
Read ONLY the exact text inside <read>...</read> verbatim. Do NOT add greetings, commentary, or extra words.`;

interface ClipJob {
  clipId: string;
  voiceName: 'Orus' | 'Charon';
  text: string;
}

const JOBS: ClipJob[] = [
  // All 17 Blueprint Archetype Visual Walkthroughs (Orus — brisk private Cairo math tutor)
  { clipId: 'brief_M15', voiceName: 'Orus', text: ARCHETYPES.M15.briefingSpeechAr },
  { clipId: 'brief_M11', voiceName: 'Orus', text: ARCHETYPES.M11.briefingSpeechAr },
  { clipId: 'brief_M10', voiceName: 'Orus', text: ARCHETYPES.M10.briefingSpeechAr },
  { clipId: 'brief_M17', voiceName: 'Orus', text: ARCHETYPES.M17.briefingSpeechAr },
  { clipId: 'brief_M13', voiceName: 'Orus', text: ARCHETYPES.M13.briefingSpeechAr },
  { clipId: 'brief_M16', voiceName: 'Orus', text: ARCHETYPES.M16.briefingSpeechAr },
  { clipId: 'brief_M12', voiceName: 'Orus', text: ARCHETYPES.M12.briefingSpeechAr },
  { clipId: 'brief_M14', voiceName: 'Orus', text: ARCHETYPES.M14.briefingSpeechAr },
  { clipId: 'brief_M01', voiceName: 'Orus', text: ARCHETYPES.M01.briefingSpeechAr },
  { clipId: 'brief_M02', voiceName: 'Orus', text: ARCHETYPES.M02.briefingSpeechAr },
  { clipId: 'brief_M03', voiceName: 'Orus', text: ARCHETYPES.M03.briefingSpeechAr },
  { clipId: 'brief_M04', voiceName: 'Orus', text: ARCHETYPES.M04.briefingSpeechAr },
  { clipId: 'brief_M05', voiceName: 'Orus', text: ARCHETYPES.M05.briefingSpeechAr },
  { clipId: 'brief_M06', voiceName: 'Orus', text: ARCHETYPES.M06.briefingSpeechAr },
  { clipId: 'brief_M07', voiceName: 'Orus', text: ARCHETYPES.M07.briefingSpeechAr },
  { clipId: 'brief_M08', voiceName: 'Orus', text: ARCHETYPES.M08.briefingSpeechAr },
  { clipId: 'brief_M09', voiceName: 'Orus', text: ARCHETYPES.M09.briefingSpeechAr },
  // All 18 Tool Unlock Rescues (Charon — clear, focused step-by-step repair)
  { clipId: 'rescue_N1', voiceName: 'Charon', text: PREREQ_NODES.N1.speechAr },
  { clipId: 'rescue_N2', voiceName: 'Charon', text: PREREQ_NODES.N2.speechAr },
  { clipId: 'rescue_N3', voiceName: 'Charon', text: PREREQ_NODES.N3.speechAr },
  { clipId: 'rescue_N4', voiceName: 'Charon', text: PREREQ_NODES.N4.speechAr },
  { clipId: 'rescue_N5', voiceName: 'Charon', text: PREREQ_NODES.N5.speechAr },
  { clipId: 'rescue_E1', voiceName: 'Charon', text: PREREQ_NODES.E1.speechAr },
  { clipId: 'rescue_F1', voiceName: 'Charon', text: PREREQ_NODES.F1.speechAr },
  { clipId: 'rescue_F2', voiceName: 'Charon', text: PREREQ_NODES.F2.speechAr },
  { clipId: 'rescue_F3', voiceName: 'Charon', text: PREREQ_NODES.F3.speechAr },
  { clipId: 'rescue_R1', voiceName: 'Charon', text: PREREQ_NODES.R1.speechAr },
  { clipId: 'rescue_D1', voiceName: 'Charon', text: PREREQ_NODES.D1.speechAr },
  { clipId: 'rescue_D2', voiceName: 'Charon', text: PREREQ_NODES.D2.speechAr },
  { clipId: 'rescue_G1', voiceName: 'Charon', text: PREREQ_NODES.G1.speechAr },
  { clipId: 'rescue_G2', voiceName: 'Charon', text: PREREQ_NODES.G2.speechAr },
  { clipId: 'rescue_G3', voiceName: 'Charon', text: PREREQ_NODES.G3.speechAr },
  { clipId: 'rescue_G4', voiceName: 'Charon', text: PREREQ_NODES.G4.speechAr },
  { clipId: 'rescue_S1', voiceName: 'Charon', text: PREREQ_NODES.S1.speechAr },
  { clipId: 'rescue_S2', voiceName: 'Charon', text: PREREQ_NODES.S2.speechAr },
];

function splitSpeechChunks(text: string, maxChars = 150): string[] {
  const clean = text.replace(/\s+/g, ' ').trim().slice(0, 3500);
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
          onclose: (ev) => {
            if (!done) {
              if (parts.length > 0) finish();
              else {
                const code = (ev as { code?: number } | undefined)?.code ?? 'unknown';
                const reason = (ev as { reason?: string } | undefined)?.reason ?? '';
                finish(new Error(`Closed empty (code=${code}${reason ? `, reason=${reason}` : ''})`));
              }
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
  const trailingSilence = Buffer.alloc(Math.round(24000 * 2 * 0.45), 0); // 450ms trailing silence before AAC framing
  let generated = 0;
  let skipped = 0;

  async function runJob(job: ClipJob) {
    const outPath = path.join(OUT_DIR, `${job.clipId}.m4a`);
    // Preserve already-verified .m4a files unless --force is explicitly passed for script upgrades
    if (!FORCE_REGEN && fs.existsSync(outPath) && fs.statSync(outPath).size > 2048) {
      console.log(`[SKIP] ${job.clipId}.m4a already exists`);
      skipped++;
      return;
    }

    const chunks = splitSpeechChunks(job.text, 150);
    const pcmBuffers: Buffer[] = [];
    let ok = true;

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const minExpectedBytes = Math.max(12000, Math.round(chunk.length * 1050));
      let bestPcm: Buffer | null = null;
      let lastErr: unknown = null;

      // Initial attempt + up to 4 retries with backoff; always keep longest/complete PCM attempt
      for (let attempt = 0; attempt <= 4; attempt++) {
        try {
          const pcm = await synthChunk(liveAi, chunk, job.voiceName);
          if (!bestPcm || pcm.length > bestPcm.length) {
            bestPcm = pcm;
          }
          if (pcm.length >= minExpectedBytes) {
            break;
          }
          lastErr = new Error(
            `PCM below completeness threshold (${pcm.length} < ${minExpectedBytes} for ${chunk.length} chars)`
          );
        } catch (err) {
          lastErr = err;
        }
        if (attempt < 4) {
          await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        }
      }

      if (!bestPcm || bestPcm.length < 4800) {
        console.error(`[FAIL] ${job.clipId} chunk ${i}:`, lastErr);
        ok = false;
        break;
      }
      if (bestPcm.length < minExpectedBytes) {
        console.warn(
          `[WARN] ${job.clipId} chunk ${i} kept longest attempt (${bestPcm.length}B vs ${minExpectedBytes}B target)`
        );
      }
      pcmBuffers.push(bestPcm);
      if (i < chunks.length - 1) {
        pcmBuffers.push(breathGap);
        await new Promise((r) => setTimeout(r, 350));
      }
    }

    if (!ok) return;

    // Append 450ms trailing silence after final chunk so AAC framing and 1.15x playback never clip the last word
    pcmBuffers.push(trailingSilence);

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

  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlySet = onlyArg
    ? new Set(onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean))
    : null;
  const queue = onlySet ? JOBS.filter((j) => onlySet.has(j.clipId)) : [...JOBS];
  // Sequential 1-worker loop avoids Gemini Live WebSocket concurrency drops
  for (let idx = 0; idx < queue.length; idx++) {
    await runJob(queue[idx]);
    if (idx < queue.length - 1) {
      await new Promise((r) => setTimeout(r, 600));
    }
  }

  console.log(`Audio batch done: ${generated} generated, ${skipped} skipped.`);
}

void main();
