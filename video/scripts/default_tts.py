import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path


SEGMENTS = [
    {
        "id": "narrator_1",
        "role": "narrator",
        "text": "Blind people walk the same streets every day.",
    },
    {
        "id": "narrator_2",
        "role": "narrator",
        "text": "Then, overnight, a pit appears.",
    },
    {
        "id": "narrator_3",
        "role": "narrator",
        "text": "RaahSathi learns your route, stays silent about what you know, and warns only about what changed.",
    },
    {
        "id": "assistant_alert",
        "role": "assistant",
        "text": "New object ahead, left, three steps.",
    },
    {
        "id": "narrator_4",
        "role": "narrator",
        "text": "Offline, on your phone. RaahSathi.",
    },
]

# Calm Indian-accented neural voices via Edge TTS (free default mode when no ElevenLabs API key is provided)
NARRATOR_VOICE = "en-IN-NeerjaNeural"
ASSISTANT_VOICE = "en-IN-PrabhatNeural"


async def generate_with_edge_tts(out_dir: Path) -> list[dict]:
    import edge_tts

    results = []
    for seg in SEGMENTS:
        voice = NARRATOR_VOICE if seg["role"] == "narrator" else ASSISTANT_VOICE
        rate = "+0%"
        mp3_path = out_dir / f"{seg['id']}.mp3"
        communicate = edge_tts.Communicate(seg["text"], voice=voice, rate=rate)
        await communicate.save(str(mp3_path))
        results.append({**seg, "file": mp3_path.name, "voice": voice, "engine": "edge-tts"})
    return results


def generate_with_windows_sapi(out_dir: Path) -> list[dict]:
    results = []
    for seg in SEGMENTS:
        voice = "Microsoft David Desktop" if seg["role"] == "narrator" else "Microsoft Zira Desktop"
        wav_path = out_dir / f"{seg['id']}.wav"
        escaped_text = seg["text"].replace("'", "''")
        ps_cmd = (
            "Add-Type -AssemblyName System.Speech; "
            "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
            f"$s.SelectVoice('{voice}'); "
            "$s.Rate = 0; "
            f"$s.SetOutputToWaveFile('{str(wav_path)}'); "
            f"$s.Speak('{escaped_text}'); "
            "$s.Dispose();"
        )
        subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], check=True)
        results.append({**seg, "file": wav_path.name, "voice": voice, "engine": "windows-sapi"})
    return results


def main() -> None:
    out_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("assets/audio/segments")
    out_dir.mkdir(parents=True, exist_ok=True)
    mode = os.environ.get("DEFAULT_TTS_ENGINE", "auto").lower()

    if mode == "sapi":
        results = generate_with_windows_sapi(out_dir)
    else:
        try:
            results = asyncio.run(generate_with_edge_tts(out_dir))
        except Exception as exc:
            print(f"edge-tts failed ({exc}); falling back to Windows System.Speech default voice.", file=sys.stderr)
            results = generate_with_windows_sapi(out_dir)

    manifest_path = out_dir / "segments.json"
    manifest_path.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"Generated {len(results)} segments using {results[0]['engine']} -> {manifest_path}")


if __name__ == "__main__":
    main()
