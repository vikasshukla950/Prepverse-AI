# Interviewer voice

The interview room uses Piper to synthesize an AI-generated Indian English voice on the
backend. Audio is generated locally and played in the browser. Browser speech
synthesis is used as a fallback if the model or backend voice is unavailable.
Microphone recordings are transcribed locally using faster-whisper.

After installing requirements, download the voice from the backend directory.

```powershell
python scripts/download_indian_voice.py
python -c "from faster_whisper import WhisperModel; WhisperModel('tiny.en', device='cpu', compute_type='int8', download_root='voices/whisper')"
```

The Indian English Piper model is approximately 64 MB. The Whisper cache and Piper model are
excluded from Git. Keep the downloaded `onnx` and `onnx.json` files together
in `backend/voices`.

Piper is distributed under GPL terms. The
[Indian English model](https://huggingface.co/navgurukul-ai-labs/text-to-speech-en-IN-piper)
is listed as AGPL-3.0. Review its terms before distributing or deploying commercially.

The first spoken question can take longer while the model loads. The room
displays its voice state and offers Replay if audio playback is blocked.
