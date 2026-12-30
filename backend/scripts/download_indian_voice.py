"""Download the pinned Indian English Piper voice into backend/voices."""
from pathlib import Path
from shutil import copyfile
from huggingface_hub import hf_hub_download

ROOT = Path(__file__).resolve().parents[1] / "voices"
ROOT.mkdir(parents=True, exist_ok=True)
REPO = "navgurukul-ai-labs/text-to-speech-en-IN-piper"
REVISION = "a4ff93ef95684b5dafc3800b99fb78a6b4c30235"
NAME = "en_IN-dataset=spicor-english-base=ljspeech-epochs=1089.onnx"
for suffix in ("", ".json"):
    source = hf_hub_download(REPO, NAME + suffix, revision=REVISION)
    copyfile(source, ROOT / ("en_IN-spicor.onnx" + suffix))
print("Indian English voice is ready.")
