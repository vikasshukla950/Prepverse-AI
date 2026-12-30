import io
import threading
from functools import lru_cache
from pathlib import Path

MODEL_CACHE = Path(__file__).resolve().parents[2] / "voices" / "whisper"
_lock = threading.Lock()


@lru_cache(maxsize=1)
def _model():
    from faster_whisper import WhisperModel
    return WhisperModel("tiny.en", device="cpu", compute_type="int8",
                        download_root=str(MODEL_CACHE), local_files_only=True)


def transcribe_answer(audio: bytes) -> str:
    with _lock:
        segments, _ = _model().transcribe(
            io.BytesIO(audio), language="en", vad_filter=True, beam_size=3
        )
        return " ".join(segment.text.strip() for segment in segments).strip()
