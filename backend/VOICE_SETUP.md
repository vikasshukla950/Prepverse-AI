# Interviewer voice

The interview room uses Piper to synthesize an AI-generated English voice on the
backend. Audio is generated locally and played in the browser. Browser speech
synthesis is used as a fallback if the model or backend voice is unavailable.
Microphone recordings are transcribed locally using faster-whisper.

After installing requirements, download the voice from the backend directory.

```powershell
python -m piper_tts.download_voices --download-dir voices en_US-lessac-medium
python -c "from faster_whisper import WhisperModel; WhisperModel('tiny.en', device='cpu', compute_type='int8', download_root='voices/whisper')"
```

The Piper model is approximately 63 MB. The Whisper cache and Piper model are
excluded from Git. Keep the downloaded `onnx` and `onnx.json` files together
in `backend/voices`.

Piper is distributed under GPL terms. Review the voice model's
[model card](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/en/en_US/lessac/medium/MODEL_CARD)
and its linked dataset terms before distributing or deploying commercially.

The first spoken question can take longer while the model loads. The room
displays its voice state and offers Replay if audio playback is blocked.
