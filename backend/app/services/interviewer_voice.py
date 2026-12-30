"""Local neural speech for the interviewer's spoken questions."""
import io
import threading
import wave
from functools import lru_cache
from pathlib import Path

MODEL_PATH = Path(__file__).resolve().parents[2] / "voices" / "en_US-lessac-medium.onnx"
_lock = threading.Lock()


@lru_cache(maxsize=1)
def _voice():
    from piper_tts import PiperVoice
    return PiperVoice.load(MODEL_PATH)


def synthesize_question(text: str) -> bytes:
    from piper_tts import SynthesisConfig
    # Reuse the loaded model and serialize inference across requests.
    with _lock:
        voice = _voice()
        output = io.BytesIO()
        with wave.open(output, "wb") as wav:
            voice.synthesize_wav(
                text, wav,
                syn_config=SynthesisConfig(length_scale=0.94, sentence_silence=0.20),
            )
        return output.getvalue()
