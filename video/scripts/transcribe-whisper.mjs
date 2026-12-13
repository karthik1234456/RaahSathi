import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  downloadWhisperModel,
  installWhisperCpp,
  toCaptions,
  transcribe,
} from '@remotion/install-whisper-cpp';

const ROOT = path.resolve(import.meta.dirname, '..');
const WHISPER_PATH = path.join(ROOT, 'whisper-cpp');
const WHISPER_VERSION = '1.5.5';
const MODEL = 'base.en';
const COMPOSITOR_DIR = path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc');
const FFMPEG = fs.existsSync(path.join(COMPOSITOR_DIR, 'ffmpeg.exe'))
  ? path.join(COMPOSITOR_DIR, 'ffmpeg.exe')
  : 'ffmpeg';

const VOICE_WAV = path.join(ROOT, 'public', 'audio', 'voiceover-only.wav');
const VOICE_16K = path.join(ROOT, 'assets', 'audio', 'voiceover-16k.wav');
const TIMELINE_JSON = path.join(ROOT, 'src', 'generated', 'timeline.json');
const OUT_CAPTIONS = path.join(ROOT, 'src', 'generated', 'captions.json');
const OUT_AUDIT = path.join(ROOT, 'src', 'generated', 'caption-audit.json');

const EXPECTED_SCRIPT =
  'Blind people walk the same streets every day. ' +
  'Then, overnight, a pit appears. ' +
  'RaahSathi learns your route, stays silent about what you know, and warns only about what changed. ' +
  'New object ahead, left, three steps. ' +
  'Offline, on your phone. RaahSathi.';

function normWords(text) {
  return (text.toLowerCase().match(/[a-z0-9']+/g) || []);
}

async function main() {
  if (!fs.existsSync(VOICE_WAV)) {
    throw new Error(`Missing ${VOICE_WAV}. Run npm run mix-audio first.`);
  }

  fs.mkdirSync(path.dirname(VOICE_16K), { recursive: true });
  execFileSync(
    FFMPEG,
    ['-y', '-i', VOICE_WAV, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', VOICE_16K],
    { stdio: 'inherit' },
  );

  await installWhisperCpp({
    to: WHISPER_PATH,
    version: WHISPER_VERSION,
  });

  await downloadWhisperModel({
    model: MODEL,
    folder: WHISPER_PATH,
  });

  const whisperOutput = await transcribe({
    inputPath: VOICE_16K,
    whisperPath: WHISPER_PATH,
    whisperCppVersion: WHISPER_VERSION,
    model: MODEL,
    tokenLevelTimestamps: true,
    splitOnWord: true,
    language: 'en',
  });

  const { captions } = toCaptions({ whisperCppOutput: whisperOutput });
  const rawText = captions.map((c) => c.text).join('').trim();

  // Merge subword tokens and fix phonetic spelling of proper noun "RaahSathi" while keeping exact Whisper timestamps
  const merged = [];
  for (const cap of captions) {
    const startsWithSpace = cap.text.startsWith(' ');
    if (merged.length === 0 || startsWithSpace) {
      merged.push({ ...cap });
    } else {
      const prev = merged[merged.length - 1];
      prev.text += cap.text;
      prev.endMs = Math.max(prev.endMs, cap.endMs);
    }
  }

  // Normalize first token leading space, clamp tokens to their real audioCue bounds (prevents Whisper's silence-padding leak across scenes), and clean "Rasaati" -> "RaahSathi"
  const timeline = fs.existsSync(TIMELINE_JSON) ? JSON.parse(fs.readFileSync(TIMELINE_JSON, 'utf8')) : null;
  const cues = timeline
    ? Object.values(timeline.audioCues).map((c) => ({
        startMs: Math.round(c.startSec * 1000),
        endMs: Math.round(c.endSec * 1000),
      }))
    : [];

  if (merged.length > 0) {
    merged[0].text = merged[0].text.trimStart();
  }
  for (const item of merged) {
    item.text = item.text.replace(/\b(Rasaati|Rahsathi|Rasathi|Raahsathi)\b/gi, 'RaahSathi');
    if (cues.length) {
      const anchor = item.timestampMs ?? Math.round((item.startMs + item.endMs) / 2);
      let cue = cues.find((c) => anchor >= c.startMs - 80 && anchor <= c.endMs + 120);
      if (!cue) {
        cue = cues.reduce((best, c) => {
          const dist = Math.min(Math.abs(anchor - c.startMs), Math.abs(anchor - c.endMs));
          const bestDist = Math.min(Math.abs(anchor - best.startMs), Math.abs(anchor - best.endMs));
          return dist < bestDist ? c : best;
        }, cues[0]);
      }
      item.startMs = Math.max(item.startMs, cue.startMs - 20);
      item.endMs = Math.min(item.endMs, cue.endMs + 40);
    }
    if (item.endMs < item.startMs + 90) {
      item.endMs = item.startMs + 90;
    }
  }
  fs.rmSync(path.join(ROOT, 'tmp.json'), { force: true });

  const expectedWords = normWords(EXPECTED_SCRIPT);
  const recognizedWords = normWords(rawText);
  const missing = expectedWords.filter((w) => !recognizedWords.includes(w));
  const extra = recognizedWords.filter((w) => !expectedWords.includes(w));

  fs.mkdirSync(path.dirname(OUT_CAPTIONS), { recursive: true });
  fs.writeFileSync(OUT_CAPTIONS, JSON.stringify(merged, null, 2));
  fs.writeFileSync(
    OUT_AUDIT,
    JSON.stringify(
      {
        engine: `whisper.cpp-${WHISPER_VERSION}:${MODEL}`,
        expectedScript: EXPECTED_SCRIPT,
        whisperRawText: rawText,
        wordCountExpected: expectedWords.length,
        wordCountRecognized: recognizedWords.length,
        mergedCaptionTokens: merged.length,
        expectedMissingInWhisper: missing,
        extraInWhisper: extra,
      },
      null,
      2,
    ),
  );

  console.log('\n=== Whisper.cpp Caption Check ===');
  console.log('Expected :', EXPECTED_SCRIPT);
  console.log('Whisper  :', rawText);
  console.log(`Word tokens: ${merged.length}`);
  console.log('Missing expected words:', missing.length ? missing.join(', ') : 'none');
  console.log('Extra whisper words   :', extra.length ? extra.join(', ') : 'none');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
