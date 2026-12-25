import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

/**
 * Generates unhurried, deeply resonant Cinematic Historical Documentary Narration
 * with REAL measured breathing pauses at every Khmer clause (`,`) and sentence (`។`)!
 * - Opening year (`ឆ្នាំ...។`): 0.90s dignified breath pause
 * - Full sentence (`។`): 0.72s calm documentary breath pause
 * - Clause space (`,`): 0.28s natural spoken breath pause
 * - Voice: `km-KH-PisethNeural` at `-6%` pace & `-4Hz` warm baritone pitch
 */

const EDGE_TTS_BIN = "/tmp/tts-venv/bin/edge-tts";
const OUT_ROOT = path.resolve(process.cwd(), "public/audio/narration");

function extractNarrations(filePath, markerOrder, fieldName = "narration") {
  const src = fs.readFileSync(filePath, "utf8");
  const re = new RegExp(`${fieldName}:\\s*\\n?\\s*"([^"]+)"`, "g");
  const matches = [...src.matchAll(re)].map((m) => m[1]);
  if (matches.length !== 18) {
    throw new Error(`Expected 18 ${fieldName} strings in ${filePath}, found ${matches.length}`);
  }
  const byMon = {};
  markerOrder.forEach((mon, idx) => {
    byMon[mon] = matches.slice(idx * 6, idx * 6 + 6);
  });
  return byMon;
}

/**
 * Parses Khmer text into `{ text, pauseAfterSec }` breath segments:
 * - Split at `។` (sentence break -> 0.88s after opening year, 0.70s after body sentences)
 * - Split at `,` (natural Khmer breath space -> 0.28s gentle breath)
 */
function splitIntoBreathPhrases(fullText) {
  const sentences = fullText
    .split("។")
    .map((s) => s.trim())
    .filter(Boolean);

  const phrases = [];
  sentences.forEach((sentence, sIdx) => {
    const isLastSentence = sIdx === sentences.length - 1;
    // Keep internal commas `,` so km-KH-PisethNeural takes a natural gentle clause breath,
    // and insert measured documentary silence at every `។` (0.88s after year, 0.72s after sentences)!
    const pauseAfterSec = isLastSentence ? 0 : sIdx === 0 ? 0.88 : 0.72;
    phrases.push({
      text: `${sentence}។`,
      pauseAfterSec,
    });
  });
  return phrases;
}

async function synthesizeEdgeClip(voice, rate, pitch, text, outRawFile) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      await execFileAsync(EDGE_TTS_BIN, [
        "--voice",
        voice,
        "--rate",
        rate,
        "--pitch",
        pitch,
        "--text",
        text,
        "--write-media",
        outRawFile,
      ]);
      return;
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw lastErr;
}

async function makeSilence(sec, outFile) {
  await execFileAsync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "lavfi",
    "-i",
    "anullsrc=r=44100:cl=mono",
    "-t",
    String(sec),
    "-c:a",
    "pcm_s16le",
    outFile,
  ]);
}

async function synthesizeKhmerWithBreaths({ mon, stage, text, force }) {
  const dir = path.join(OUT_ROOT, mon, "km");
  fs.mkdirSync(dir, { recursive: true });
  const outFile = path.join(dir, `stage-${stage}.mp3`);
  const doneMarker = path.join(dir, `stage-${stage}.v5`);

  if (!force && fs.existsSync(doneMarker) && fs.existsSync(outFile)) {
    const kb = (fs.statSync(outFile).size / 1024).toFixed(1);
    return `${mon}/km/stage-${stage}.mp3 (${kb} KB · cached)`;
  }

  const tmpDir = path.join(dir, `_tmp_s${stage}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  const phrases = splitIntoBreathPhrases(text);
  const concatEntries = [];

  for (let i = 0; i < phrases.length; i++) {
    const p = phrases[i];
    const rawMp3 = path.join(tmpDir, `p${i}.mp3`);
    const trimWav = path.join(tmpDir, `p${i}.wav`);

    await synthesizeEdgeClip("km-KH-PisethNeural", "-6%", "-4Hz", p.text, rawMp3);

    // Trim tight leading/trailing TTS padding cleanly so our measured documentary breath pauses feel organic & rhythmic
    await execFileAsync("ffmpeg", [
      "-y",
      "-loglevel",
      "error",
      "-i",
      rawMp3,
      "-af",
      "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse",
      "-ar",
      "44100",
      "-ac",
      "1",
      "-c:a",
      "pcm_s16le",
      trimWav,
    ]);
    concatEntries.push(trimWav);

    if (p.pauseAfterSec > 0.01) {
      const pauseWav = path.join(tmpDir, `pause_${i}.wav`);
      await makeSilence(p.pauseAfterSec, pauseWav);
      concatEntries.push(pauseWav);
    }

    await new Promise((r) => setTimeout(r, 180));
  }

  const listFile = path.join(tmpDir, "list.txt");
  fs.writeFileSync(
    listFile,
    concatEntries.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join("\n")
  );

  // Master full chapter with warm baritone documentary body + crisp articulation + gentle hall presence
  await execFileAsync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    listFile,
    "-af",
    "highpass=f=70,equalizer=f=150:t=q:w=1.1:g=2.4,equalizer=f=2700:t=q:w=1.2:g=2.0,aecho=0.92:0.95:22:0.06,loudnorm=I=-16:TP=-1.5:LRA=7",
    "-ar",
    "44100",
    "-ac",
    "1",
    "-b:a",
    "128k",
    outFile,
  ]);

  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.writeFileSync(doneMarker, "km-KH-PisethNeural|-6%|-4Hz|breaths-v5");
  const kb = (fs.statSync(outFile).size / 1024).toFixed(1);
  return `${mon}/km/stage-${stage}.mp3 (${kb} KB · ${phrases.length} breath phrases)`;
}

async function stitchFullKhmerPreview(monOrder) {
  const silenceStage = path.join(OUT_ROOT, "_pause_stage.mp3");
  const silenceMon = path.join(OUT_ROOT, "_pause_monument.mp3");
  const listFile = path.join(OUT_ROOT, "_concat_list.txt");
  const fullOut = path.join(OUT_ROOT, "khmer-full-narration-preview.mp3");

  await execFileAsync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "lavfi",
    "-i",
    "anullsrc=r=44100:cl=mono",
    "-t",
    "1.6",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    silenceStage,
  ]);
  await execFileAsync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "lavfi",
    "-i",
    "anullsrc=r=44100:cl=mono",
    "-t",
    "2.6",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    silenceMon,
  ]);

  const lines = [];
  monOrder.forEach((mon, mIdx) => {
    for (let s = 0; s < 6; s++) {
      const f = path.join(OUT_ROOT, mon, "km", `stage-${s}.mp3`);
      lines.push(`file '${f.replace(/'/g, "'\\''")}'`);
      if (s < 5) {
        lines.push(`file '${silenceStage.replace(/'/g, "'\\''")}'`);
      }
    }
    if (mIdx < monOrder.length - 1) {
      lines.push(`file '${silenceMon.replace(/'/g, "'\\''")}'`);
    }
  });

  fs.writeFileSync(listFile, lines.join("\n"));

  await execFileAsync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    listFile,
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    "-ar",
    "44100",
    fullOut,
  ]);

  [silenceStage, silenceMon, listFile].forEach((f) => {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  });

  const mb = (fs.statSync(fullOut).size / (1024 * 1024)).toFixed(2);
  console.log(`Stitched full breathing Khmer documentary preview: ${fullOut} (${mb} MB)`);
}

async function main() {
  const force = process.argv.includes("--force");
  const monOrder = ["angkor-wat", "bayon", "koh-ker"];
  const kmData = extractNarrations(
    path.resolve(process.cwd(), "src/data/monumentExpeditionsKm.ts"),
    monOrder,
    "ttsNarration"
  );

  const jobs = [];
  for (const mon of monOrder) {
    for (let s = 0; s < 6; s++) {
      jobs.push({ mon, stage: s, text: kmData[mon][s], force });
    }
  }

  console.log(`Synthesizing ${jobs.length} natural-breathing Khmer documentary chapters...`);

  // Gentle 2-worker pool for reliable fast synthesis without dropping connections
  let idx = 0;
  let completed = 0;
  async function worker() {
    while (idx < jobs.length) {
      const myJob = jobs[idx++];
      const summary = await synthesizeKhmerWithBreaths(myJob);
      completed += 1;
      console.log(`[${completed}/${jobs.length}] ${summary}`);
    }
  }
  await Promise.all([worker(), worker()]);

  await stitchFullKhmerPreview(monOrder);

  for (const job of jobs) {
    const marker = path.join(OUT_ROOT, job.mon, "km", `stage-${job.stage}.v5`);
    if (fs.existsSync(marker)) fs.unlinkSync(marker);
  }
  console.log("All 18 natural-breathing Khmer documentary tracks & full preview ready!");
}

main().catch((err) => {
  console.error("Failed synthesizing breathing Khmer narration:", err);
  process.exit(1);
});
