# RaahSathi — 18-Second Concept Video (Remotion)

> **Concept Animation:** Built strictly as an accessible flat-vector concept animation for Round 1 idea submission (no fake detection boxes, no accuracy numbers, no real footage or brands, and an always-visible `"Concept animation"` corner label).

---

## Outputs

- **Landscape (16:9):** `out/raahsathi.mp4` (`1920x1080`, `30 fps`, `H.264`, `~18.1s`)
- **Vertical (9:16):** `out/raahsathi-vertical.mp4` (`1080x1920`, `30 fps`, `H.264`, `~18.1s`)

---

## Voiceover & Audio Modes

### Option A: ElevenLabs Stock Voices (Recommended when API key is available)
1. Copy `.env.example` to `.env` inside `/video` (`.env` is ignored by both `/video/.gitignore` and the repository root `.gitignore`):
   ```powershell
   Copy-Item .env.example .env
   ```
2. Add your API key to `video/.env`:
   ```env
   ELEVENLABS_API_KEY=your_key_here
   ```
   Optional overrides in `.env`: `ELEVENLABS_MODEL_ID` (defaults to `eleven_multilingual_v2`), `ELEVENLABS_NARRATOR_VOICE_ID`, `ELEVENLABS_ASSISTANT_VOICE_ID`.
3. Run `npm run voiceover` — it automatically picks warm Indian-accented stock narrator + calmer assistant voices with `stability: 0.45`, `similarity_boost: 0.8`, `style: 0.25`.

### Option B: Default Free Voice Mode (No API Key)
If `ELEVENLABS_API_KEY` is not set (or `--default-voice` is passed), `scripts/generate-voiceover.mjs` invokes `scripts/default_tts.py` using free `edge-tts` Indian-accented voices (`en-IN-NeerjaNeural` narrator + `en-IN-PrabhatNeural` assistant) inside `.venv`, with automatic offline fallback to Windows `System.Speech`.

### Sound Design
- No stock or copyrighted music.
- Synthesized tones (`soft_ping.wav` for info cue, `double_beep.wav` for `"STOP"` alert) are generated mathematically and mixed with the voiceover using `ffmpeg` (bundled via Remotion's `@remotion/compositor-win32-x64-msvc` or system `ffmpeg`).

---

## Run Commands

Run all commands from inside the `video/` directory:

```powershell
cd d:\projects\RaahSathi\raahsathi\video
```

### 1. Install Dependencies
```powershell
npm install
```
*(Optional Python `.venv` for `edge-tts` default voice mode if not using ElevenLabs):*
```powershell
uv venv --python 3.12 .venv
uv pip install --python .venv\Scripts\python.exe edge-tts
```

### 2. Generate Voiceover & Measure Durations
```powershell
npm run voiceover
```
*(Or force default voice even if `.env` exists: `node scripts/generate-voiceover.mjs --default-voice`)*

### 3. Synthesize Alert Tones, Fit Timeline & Mix Audio (`ffmpeg`)
```powershell
npm run mix-audio
```
This trims silence, fits pauses to real measured speech durations (keeping total duration `<= 18.5s` without changing speech speed), synthesizes the ping and double-beep tones, mixes `public/audio/final-mix.wav` + `public/audio/voiceover-only.wav`, and outputs scene frame timings to `src/generated/timeline.json`.

### 4. Transcribe Voiceover with Whisper (`whisper.cpp`)
```powershell
npm run transcribe
```
Downloads/runs `whisper.cpp` (`base.en`) via `@remotion/install-whisper-cpp`, extracts word-level timestamps into `src/generated/captions.json` for `@remotion/captions`, and audits recognized words against the script in `src/generated/caption-audit.json`.

### 5. Preview or Render MP4s
- **Interactive Remotion Studio:**
  ```powershell
  npm run studio
  ```
- **Render 1920x1080 Landscape MP4 (`out/raahsathi.mp4`):**
  ```powershell
  npm run build
  ```
- **Render 1080x1920 Vertical MP4 (`out/raahsathi-vertical.mp4`):**
  ```powershell
  npm run build:vertical
  ```

---

## Project Structure

- `src/Root.tsx` — Remotion compositions (`RaahSathiLandscape`, `RaahSathiVertical`)
- `src/ConceptVideo.tsx` — Timeline sequencing, mixed audio track, captions, and `"Concept animation"` label
- `src/scenes/` — Five vector scenes (`Scene1SameStreets` through `Scene5EndCard`)
- `src/components/` — `CornerLabel`, `WordCaptions` (`@remotion/captions`), and flat vector SVG icons
- `scripts/` — Voiceover generation (`generate-voiceover.mjs`, `default_tts.py`), tone synthesis & `ffmpeg` mixing (`build-timeline-and-audio.mjs`), and Whisper alignment (`transcribe-whisper.mjs`)
