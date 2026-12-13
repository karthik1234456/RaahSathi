import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const SEGMENTS_DIR = path.join(ROOT, 'assets', 'audio', 'segments');
const COMPOSITOR_DIR = path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc');
const FFPROBE = fs.existsSync(path.join(COMPOSITOR_DIR, 'ffprobe.exe'))
  ? path.join(COMPOSITOR_DIR, 'ffprobe.exe')
  : 'ffprobe';

const SEGMENTS = [
  { id: 'narrator_1', role: 'narrator', text: 'Blind people walk the same streets every day.' },
  { id: 'narrator_2', role: 'narrator', text: 'Then, overnight, a pit appears.' },
  {
    id: 'narrator_3',
    role: 'narrator',
    text: 'RaahSathi learns your route, stays silent about what you know, and warns only about what changed.',
  },
  { id: 'assistant_alert', role: 'assistant', text: 'New object ahead, left, three steps.' },
  { id: 'narrator_4', role: 'narrator', text: 'Offline, on your phone. RaahSathi.' },
];

fs.mkdirSync(SEGMENTS_DIR, { recursive: true });

function probeDuration(filePath) {
  const out = execFileSync(
    FFPROBE,
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' },
  ).trim();
  return Number.parseFloat(out);
}

async function selectElevenLabsVoices(apiKey) {
  const res = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': apiKey },
  });
  if (!res.ok) {
    throw new Error(`ElevenLabs voices API failed: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  const voices = data.voices || [];

  const scoreVoice = (v, preferAssistant = false) => {
    const meta = `${v.name} ${v.description || ''} ${JSON.stringify(v.labels || {})}`.toLowerCase();
    let score = 0;
    if (meta.includes('indian')) score += 10;
    if (meta.includes('calm') || meta.includes('warm') || meta.includes('gentle')) score += 5;
    if (meta.includes('narration') || meta.includes('conversational')) score += 3;
    if (preferAssistant && (meta.includes('assistant') || meta.includes('female') || meta.includes('soft'))) score += 4;
    if (v.category === 'premade' || v.category === 'professional') score += 2;
    return score;
  };

  const sortedNarrator = [...voices].sort((a, b) => scoreVoice(b, false) - scoreVoice(a, false));
  const narrator = sortedNarrator[0];
  const sortedAssistant = [...voices]
    .filter((v) => v.voice_id !== narrator?.voice_id)
    .sort((a, b) => scoreVoice(b, true) - scoreVoice(a, true));
  const assistant = sortedAssistant[0] || narrator;

  if (!narrator) throw new Error('No stock voices returned by ElevenLabs API');
  return { narrator, assistant };
}

async function generateWithElevenLabs(apiKey) {
  const { narrator, assistant } = await selectElevenLabsVoices(apiKey);
  const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';
  const manifest = [];

  for (const seg of SEGMENTS) {
    const voice = seg.role === 'narrator' ? narrator : assistant;
    const voiceId =
      seg.role === 'narrator'
        ? process.env.ELEVENLABS_NARRATOR_VOICE_ID || voice.voice_id
        : process.env.ELEVENLABS_ASSISTANT_VOICE_ID || voice.voice_id;

    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text: seg.text,
        model_id: modelId,
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.8,
          style: 0.25,
          use_speaker_boost: true,
        },
      }),
    });
    if (!res.ok) {
      throw new Error(`ElevenLabs TTS failed for ${seg.id}: ${res.status} ${await res.text()}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    const file = `${seg.id}.mp3`;
    fs.writeFileSync(path.join(SEGMENTS_DIR, file), buf);
    manifest.push({
      ...seg,
      file,
      voice: voice.name,
      voiceId,
      engine: `elevenlabs:${modelId}`,
    });
  }

  fs.writeFileSync(path.join(SEGMENTS_DIR, 'segments.json'), JSON.stringify(manifest, null, 2));
}

async function main() {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  const forceDefault = process.argv.includes('--default-voice');

  if (apiKey && apiKey !== 'your_elevenlabs_api_key_here' && !forceDefault) {
    console.log('Using ElevenLabs API for voiceover generation...');
    await generateWithElevenLabs(apiKey);
  } else {
    console.log('ELEVENLABS_API_KEY not configured (or --default-voice passed); using free default voice...');
    const venvPython = path.join(ROOT, '.venv', 'Scripts', 'python.exe');
    const pythonCmd = fs.existsSync(venvPython) ? venvPython : 'py';
    const args = fs.existsSync(venvPython)
      ? [path.join(ROOT, 'scripts', 'default_tts.py'), SEGMENTS_DIR]
      : ['-3', path.join(ROOT, 'scripts', 'default_tts.py'), SEGMENTS_DIR];
    execFileSync(pythonCmd, args, { stdio: 'inherit' });
  }

  const manifestPath = path.join(SEGMENTS_DIR, 'segments.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const enriched = manifest.map((entry) => {
    const durationSec = probeDuration(path.join(SEGMENTS_DIR, entry.file));
    return { ...entry, durationSec: Number(durationSec.toFixed(3)) };
  });
  fs.writeFileSync(manifestPath, JSON.stringify(enriched, null, 2));

  console.log('\nMeasured voiceover segment durations:');
  let speechSum = 0;
  for (const item of enriched) {
    speechSum += item.durationSec;
    console.log(`- ${item.id} (${item.voice}): ${item.durationSec.toFixed(3)}s`);
  }
  console.log(`Total spoken speech duration (before pauses/SFX): ${speechSum.toFixed(3)}s`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
