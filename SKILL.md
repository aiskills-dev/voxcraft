---
name: voxcraft
description: Multi-voice AI neural TTS and dialogue-parsing skill. Use when converting scripts, stories, chapters, or Markdown/TXT texts into multi-character spoken audio or MP3s using per-character neural voices (edge-tts) or the browser Web Speech interface.
---

# voxcraft — Multi-Voice AI Voice Synthesis Skill

`voxcraft` parses long-form prose or dialogue scripts into structured speaker turns (`narrator` + named characters) and synthesizes audio with distinct neural voices per character.

## When to use

- Turning chapters, scripts, dialogues, or Markdown/TXT stories into multi-voice spoken audio or MP3 files.
- Extracting speaker-attributed dialogue turns from Portuguese (`pt-BR` / `pt-PT`) or English text via `server/parser.py`.

## Inputs

- A text file (`.txt`, `.md`), pasted chapter, or URL supported by the local Flask backend (`server/server.py`).
- Optional per-character voice mapping and emotion/pacing adjustments.

## Workflow

1. **Install backend dependencies** (Python 3.10+ and `ffmpeg` on `PATH`):
   ```bash
   pip install -r server/requirements.txt
   ```
2. **Parse dialogue turns** using `server/parser.py` (handles quotation marks, em-dashes, and speech attribution verbs such as *"disse"*, *"perguntou"*, *"gritou"*). Ambiguous lines are flagged as `???` for human review.
3. **Synthesize neural audio**:
   - **Web UI + Neural MP3**: run `python server/server.py` and open `http://localhost:8000`.
   - **Zero-install browser mode**: open `index.html` directly to preview with system voices (no external network call).

## Outputs

- Structured speaker-segmented dialogue script.
- Synthesized multi-voice MP3 (neural voices via `edge-tts` + `ffmpeg` stitching) or interactive browser playback.

## Privacy & Limits

- Browser playback stays local.
- Neural MP3 generation sends text segments to Microsoft's `edge-tts` service; never pass secrets or private credentials in scripts.
