import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const SEGMENTS_DIR = path.join(ROOT, 'assets', 'audio', 'segments');
const AUDIO_OUT_DIR = path.join(ROOT, 'public', 'audio');
const GENERATED_DIR = path.join(ROOT, 'src', 'generated');
const COMPOSITOR_DIR = path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc');
const FFMPEG = fs.existsSync(path.join(COMPOSITOR_DIR, 'ffmpeg.exe'))
  ? path.join(COMPOSITOR_DIR, 'ffmpeg.exe')
  : 'ffmpeg';
const FFPROBE = fs.existsSync(path.join(COMPOSITOR_DIR, 'ffprobe.exe'))
  ? path.join(COMPOSITOR_DIR, 'ffprobe.exe')
  : 'ffprobe';

const FPS = 30;
const SAMPLE_RATE = 48000;
const TARGET_DURATION_SEC = 18.0;
const MAX_DURATION_SEC = 18.5;

fs.mkdirSync(AUDIO_OUT_DIR, { recursive: true });
fs.mkdirSync(GENERATED_DIR, { recursive: true });

function runFfmpeg(args) {
  execFileSync(FFMPEG, ['-y', ...args], { stdio: 'inherit' });
}

function probeDuration(filePath) {
  const out = execFileSync(
    FFPROBE,
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' },
  ).trim();
  return Number.parseFloat(out);
}

function writeMonoWav(filePath, samples, sampleRate = SAMPLE_RATE) {
  const dataBytes = samples.length * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < samples.length; i++) {
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i]))), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

function readPcmSamples(wavPath) {
  const buf = fs.readFileSync(wavPath);
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === 'data') {
      const start = offset + 8;
      const count = Math.floor(Math.min(size, buf.length - start) / 2);
      const out = new Int16Array(count);
      for (let i = 0; i < count; i++) {
        out[i] = buf.readInt16LE(start + i * 2);
      }
      return out;
    }
    offset += 8 + size;
  }
  throw new Error(`No data chunk in WAV: ${wavPath}`);
}

function decodeAndTrimSilence(inputPath, outputPath) {
  const rawWav = `${outputPath}.raw.wav`;
  runFfmpeg(['-i', inputPath, '-ac', '1', '-ar', String(SAMPLE_RATE), '-c:a', 'pcm_s16le', rawWav]);
  const samples = readPcmSamples(rawWav);
  fs.rmSync(rawWav, { force: true });

  const threshold = 260;
  const padSamples = Math.round(0.03 * SAMPLE_RATE);
  let start = 0;
  while (start < samples.length && Math.abs(samples[start]) < threshold) start++;
  let end = samples.length - 1;
  while (end > start && Math.abs(samples[end]) < threshold) end--;

  start = Math.max(0, start - padSamples);
  end = Math.min(samples.length - 1, end + padSamples);

  const sliced = samples.slice(start, end + 1);
  // Tighten internal silent pauses (> 180 ms below threshold) down to 90 ms without altering speech speed
  const maxSilentRun = Math.round(0.18 * SAMPLE_RATE);
  const keepSilentRun = Math.round(0.09 * SAMPLE_RATE);
  const compressed = [];
  let silentCount = 0;
  for (let i = 0; i < sliced.length; i++) {
    const s = sliced[i];
    if (Math.abs(s) < threshold) {
      silentCount++;
      if (silentCount <= keepSilentRun) {
        compressed.push(s);
      }
    } else {
      if (silentCount > maxSilentRun) {
        // Already kept initial keepSilentRun; add a tiny tail before next word
        const tailPad = Math.min(240, silentCount - keepSilentRun);
        for (let k = tailPad; k >= 1; k--) {
          compressed.push(sliced[i - k]);
        }
      } else if (silentCount > keepSilentRun) {
        for (let k = silentCount - keepSilentRun; k >= 1; k--) {
          compressed.push(sliced[i - k]);
        }
      }
      silentCount = 0;
      compressed.push(s);
    }
  }

  const fadeSamples = Math.min(Math.round(0.01 * SAMPLE_RATE), Math.floor(compressed.length / 4));
  const out = compressed;
  for (let i = 0; i < fadeSamples; i++) {
    const g = i / fadeSamples;
    out[i] *= g;
    out[out.length - 1 - i] *= g;
  }
  writeMonoWav(outputPath, out, SAMPLE_RATE);
  return out.length / SAMPLE_RATE;
}

function generateSynthesizedTones(sfxDir) {
  fs.mkdirSync(sfxDir, { recursive: true });

  // Soft two-note chime ping for calm info alert (synthesized oscillator + decay, zero copyrighted audio)
  const pingDur = 0.34;
  const pingSamples = new Array(Math.round(pingDur * SAMPLE_RATE)).fill(0);
  for (let i = 0; i < pingSamples.length; i++) {
    const t = i / SAMPLE_RATE;
    const attack1 = Math.min(1, t / 0.008);
    const n1 = attack1 * 0.28 * Math.sin(2 * Math.PI * 784 * t) * Math.exp(-10 * t);
    let n2 = 0;
    if (t >= 0.07) {
      const t2 = t - 0.07;
      const attack2 = Math.min(1, t2 / 0.008);
      n2 = attack2 * 0.22 * Math.sin(2 * Math.PI * 1174.66 * t2) * Math.exp(-11 * t2);
    }
    pingSamples[i] = (n1 + n2) * 32767;
  }
  const pingPath = path.join(sfxDir, 'soft_ping.wav');
  writeMonoWav(pingPath, pingSamples, SAMPLE_RATE);

  // Sharper double beep for STOP alert
  const beepDur = 0.28;
  const beepSamples = new Array(Math.round(beepDur * SAMPLE_RATE)).fill(0);
  const pulse = (t, start, len) => {
    if (t < start || t >= start + len) return 0;
    const lt = t - start;
    const env = Math.min(1, lt / 0.005) * Math.min(1, (len - lt) / 0.008);
    return env * (0.42 * Math.sin(2 * Math.PI * 1320 * lt) + 0.14 * Math.sin(2 * Math.PI * 1980 * lt));
  };
  for (let i = 0; i < beepSamples.length; i++) {
    const t = i / SAMPLE_RATE;
    beepSamples[i] = (pulse(t, 0.0, 0.095) + pulse(t, 0.145, 0.095)) * 32767;
  }
  const doubleBeepPath = path.join(sfxDir, 'double_beep.wav');
  writeMonoWav(doubleBeepPath, beepSamples, SAMPLE_RATE);

  return { pingPath, doubleBeepPath };
}

function main() {
  const manifestPath = path.join(SEGMENTS_DIR, 'segments.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing ${manifestPath}. Run generate-voiceover first.`);
  }
  const rawSegments = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const trimmedDir = path.join(SEGMENTS_DIR, 'trimmed');
  fs.mkdirSync(trimmedDir, { recursive: true });

  const segs = {};
  for (const item of rawSegments) {
    const rawFile = path.join(SEGMENTS_DIR, item.file);
    const wavFile = path.join(trimmedDir, `${item.id}.wav`);
    const trimmedDur = decodeAndTrimSilence(rawFile, wavFile);
    segs[item.id] = { ...item, wavFile, trimmedDurationSec: Number(trimmedDur.toFixed(3)) };
    console.log(`Trimmed ${item.id}: ${item.durationSec}s -> ${trimmedDur.toFixed(3)}s`);
  }

  const { pingPath, doubleBeepPath } = generateSynthesizedTones(path.join(ROOT, 'assets', 'audio', 'sfx'));

  let leadIn = 0.22;
  let gap12 = 0.28;
  let gap23 = 0.24;
  let gap34 = 0.22;
  let pingLead = 0.24;
  let gapAfterAlert = 0.18;
  let doubleBeepBlock = 0.80;
  let gapEndHold = 0.55;

  const speechTotal =
    segs.narrator_1.trimmedDurationSec +
    segs.narrator_2.trimmedDurationSec +
    segs.narrator_3.trimmedDurationSec +
    segs.assistant_alert.trimmedDurationSec +
    segs.narrator_4.trimmedDurationSec;

  const minGaps = {
    leadIn: 0.08,
    gap12: 0.10,
    gap23: 0.10,
    gap34: 0.10,
    pingLead: 0.16,
    gapAfterAlert: 0.10,
    doubleBeepBlock: 0.82,
    gapEndHold: 0.28,
  };

  const nominalGapTotal = leadIn + gap12 + gap23 + gap34 + pingLead + gapAfterAlert + doubleBeepBlock + gapEndHold;
  const totalNominal = speechTotal + nominalGapTotal;

  if (totalNominal > TARGET_DURATION_SEC) {
    const budget = Math.max(
      Object.values(minGaps).reduce((a, b) => a + b, 0),
      TARGET_DURATION_SEC - speechTotal,
    );
    const minSum = Object.values(minGaps).reduce((a, b) => a + b, 0);
    const nominalFlex = nominalGapTotal - minSum;
    const availFlex = Math.max(0, budget - minSum);
    const scale = nominalFlex > 0 ? Math.min(1, availFlex / nominalFlex) : 0;

    leadIn = minGaps.leadIn + (leadIn - minGaps.leadIn) * scale;
    gap12 = minGaps.gap12 + (gap12 - minGaps.gap12) * scale;
    gap23 = minGaps.gap23 + (gap23 - minGaps.gap23) * scale;
    gap34 = minGaps.gap34 + (gap34 - minGaps.gap34) * scale;
    pingLead = minGaps.pingLead + (pingLead - minGaps.pingLead) * scale;
    gapAfterAlert = minGaps.gapAfterAlert + (gapAfterAlert - minGaps.gapAfterAlert) * scale;
    doubleBeepBlock = minGaps.doubleBeepBlock + (doubleBeepBlock - minGaps.doubleBeepBlock) * scale;
    gapEndHold = minGaps.gapEndHold + (gapEndHold - minGaps.gapEndHold) * scale;
  } else {
    const extra = TARGET_DURATION_SEC - totalNominal;
    gap12 += extra * 0.15;
    gap23 += extra * 0.15;
    gap34 += extra * 0.15;
    doubleBeepBlock += extra * 0.25;
    gapEndHold += extra * 0.30;
  }

  const s1Start = 0;
  const n1Start = leadIn;
  const n1End = n1Start + segs.narrator_1.trimmedDurationSec;

  const s2Start = n1End + gap12 * 0.5;
  const n2Start = n1End + gap12;
  const n2End = n2Start + segs.narrator_2.trimmedDurationSec;

  const s3Start = n2End + gap23 * 0.5;
  const n3Start = n2End + gap23;
  const n3End = n3Start + segs.narrator_3.trimmedDurationSec;

  const s4Start = n3End + gap34 * 0.5;
  const pingStart = n3End + gap34;
  const alertStart = pingStart + pingLead;
  const alertEnd = alertStart + segs.assistant_alert.trimmedDurationSec;
  const stopPulseStart = alertEnd + gapAfterAlert;
  const doubleBeepStart = stopPulseStart;

  const s5Start = stopPulseStart + doubleBeepBlock;
  const n4Start = s5Start + 0.12;
  const n4End = n4Start + segs.narrator_4.trimmedDurationSec;

  const finalSec = Math.max(TARGET_DURATION_SEC, Number((n4End + gapEndHold).toFixed(3)));
  const totalFrames = Math.round(finalSec * FPS);
  const actualDurationSec = Number((totalFrames / FPS).toFixed(3));

  if (actualDurationSec > MAX_DURATION_SEC) {
    console.warn(`Warning: Timeline duration ${actualDurationSec}s exceeds ${MAX_DURATION_SEC}s.`);
  }

  // Mix 1: Voiceover only (clean speech track for Whisper word timestamps)
  const voiceOnlyPath = path.join(AUDIO_OUT_DIR, 'voiceover-only.wav');
  const voiceInputs = [
    segs.narrator_1.wavFile,
    segs.narrator_2.wavFile,
    segs.narrator_3.wavFile,
    segs.assistant_alert.wavFile,
    segs.narrator_4.wavFile,
  ];
  const voiceDelaysMs = [n1Start, n2Start, n3Start, alertStart, n4Start].map((s) => Math.round(s * 1000));
  const voiceFilterParts = voiceDelaysMs.map((ms, i) => `[${i}:a]adelay=${ms}|${ms}[v${i}]`);
  const voiceMixLabels = voiceDelaysMs.map((_, i) => `[v${i}]`).join('');

  runFfmpeg([
    ...voiceInputs.flatMap((f) => ['-i', f]),
    '-filter_complex',
    `${voiceFilterParts.join(';')};${voiceMixLabels}amix=inputs=5:duration=longest:normalize=0,apad=whole_dur=${actualDurationSec}[aout]`,
    '-map',
    '[aout]',
    '-ac',
    '2',
    '-ar',
    String(SAMPLE_RATE),
    '-t',
    String(actualDurationSec),
    '-c:a',
    'pcm_s16le',
    voiceOnlyPath,
  ]);

  // Mix 2: Final audio mix (Voiceover + soft ping + double beep) using ffmpeg
  const finalAudioPath = path.join(AUDIO_OUT_DIR, 'final-mix.wav');
  const pingMs = Math.round(pingStart * 1000);
  const beepMs = Math.round(doubleBeepStart * 1000);

  runFfmpeg([
    '-i',
    voiceOnlyPath,
    '-i',
    pingPath,
    '-i',
    doubleBeepPath,
    '-filter_complex',
    `[0:a]volume=1.0[vo];[1:a]adelay=${pingMs}|${pingMs},volume=0.85[p];[2:a]adelay=${beepMs}|${beepMs},volume=0.95[b];[vo][p][b]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[mix]`,
    '-map',
    '[mix]',
    '-ac',
    '2',
    '-ar',
    String(SAMPLE_RATE),
    '-t',
    String(actualDurationSec),
    '-c:a',
    'pcm_s16le',
    finalAudioPath,
  ]);

  const toFrame = (sec) => Math.round(sec * FPS);

  const timeline = {
    fps: FPS,
    totalDurationSec: actualDurationSec,
    totalFrames,
    speechDurationSec: Number(speechTotal.toFixed(3)),
    scenes: {
      scene1: {
        startSec: Number(s1Start.toFixed(3)),
        endSec: Number(s2Start.toFixed(3)),
        startFrame: toFrame(s1Start),
        endFrame: toFrame(s2Start),
      },
      scene2: {
        startSec: Number(s2Start.toFixed(3)),
        endSec: Number(s3Start.toFixed(3)),
        startFrame: toFrame(s2Start),
        endFrame: toFrame(s3Start),
      },
      scene3: {
        startSec: Number(s3Start.toFixed(3)),
        endSec: Number(s4Start.toFixed(3)),
        startFrame: toFrame(s3Start),
        endFrame: toFrame(s4Start),
      },
      scene4: {
        startSec: Number(s4Start.toFixed(3)),
        endSec: Number(s5Start.toFixed(3)),
        startFrame: toFrame(s4Start),
        endFrame: toFrame(s5Start),
        pingSec: Number(pingStart.toFixed(3)),
        pingFrame: toFrame(pingStart),
        alertVoiceStartSec: Number(alertStart.toFixed(3)),
        alertVoiceStartFrame: toFrame(alertStart),
        alertVoiceEndSec: Number(alertEnd.toFixed(3)),
        stopPulseSec: Number(stopPulseStart.toFixed(3)),
        stopPulseFrame: toFrame(stopPulseStart),
      },
      scene5: {
        startSec: Number(s5Start.toFixed(3)),
        endSec: actualDurationSec,
        startFrame: toFrame(s5Start),
        endFrame: totalFrames,
      },
    },
    audioCues: {
      narrator_1: { startSec: Number(n1Start.toFixed(3)), endSec: Number(n1End.toFixed(3)), voice: segs.narrator_1.voice, engine: segs.narrator_1.engine },
      narrator_2: { startSec: Number(n2Start.toFixed(3)), endSec: Number(n2End.toFixed(3)), voice: segs.narrator_2.voice, engine: segs.narrator_2.engine },
      narrator_3: { startSec: Number(n3Start.toFixed(3)), endSec: Number(n3End.toFixed(3)), voice: segs.narrator_3.voice, engine: segs.narrator_3.engine },
      assistant_alert: { startSec: Number(alertStart.toFixed(3)), endSec: Number(alertEnd.toFixed(3)), voice: segs.assistant_alert.voice, engine: segs.assistant_alert.engine },
      narrator_4: { startSec: Number(n4Start.toFixed(3)), endSec: Number(n4End.toFixed(3)), voice: segs.narrator_4.voice, engine: segs.narrator_4.engine },
    },
  };

  fs.writeFileSync(path.join(GENERATED_DIR, 'timeline.json'), JSON.stringify(timeline, null, 2));
  console.log('\nTimeline & audio mix written:');
  console.log(`- Total video duration: ${actualDurationSec}s (${totalFrames} frames @ ${FPS} fps)`);
  console.log(`- Trimmed speech total: ${speechTotal.toFixed(3)}s`);
  console.log(`- Scene timings: S1=${timeline.scenes.scene1.startSec}s-${timeline.scenes.scene1.endSec}s, S2=${timeline.scenes.scene2.startSec}s-${timeline.scenes.scene2.endSec}s, S3=${timeline.scenes.scene3.startSec}s-${timeline.scenes.scene3.endSec}s, S4=${timeline.scenes.scene4.startSec}s-${timeline.scenes.scene4.endSec}s (STOP @ ${timeline.scenes.scene4.stopPulseSec}s), S5=${timeline.scenes.scene5.startSec}s-${timeline.scenes.scene5.endSec}s`);
  console.log(`- Probe final-mix duration: ${probeDuration(finalAudioPath).toFixed(3)}s`);
}

main();
