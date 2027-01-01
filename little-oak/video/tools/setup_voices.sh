#!/bin/bash
# One-time setup of the series voice engine (Qwen3-TTS voice cloning, run locally on the CPU) and the word aligner
# the songs use. Safe to re-run: it skips whatever is already there.
#   bash tools/setup_voices.sh            # venv at /home/user/venv-qwen, models at /home/user/tts-models
# lib/tts.py finds them through LO_QWEN_PY and LO_QWEN_MODEL (defaults match this script).
set -e
VENV=${LO_QWEN_VENV:-/home/user/venv-qwen}
MODELS=${LO_TTS_MODELS:-/home/user/tts-models}
[ -x "$VENV/bin/python" ] || python3 -m venv "$VENV"
"$VENV/bin/python" -c "import qwen_tts" 2>/dev/null || "$VENV/bin/pip" install -q qwen-tts soundfile numpy scipy
mkdir -p "$MODELS"
"$VENV/bin/python" - "$MODELS" <<'EOF'
import sys, os
from huggingface_hub import snapshot_download
root = sys.argv[1]
for repo, pats in [("Qwen/Qwen3-TTS-12Hz-0.6B-Base", None),        # speaks every line from a character's reference take
                   ("Qwen/Qwen3-TTS-12Hz-1.7B-Base", None),        # the same, larger (LO_QWEN_MODEL to use it)
                   ("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", None), # designs a new character's reference take from a description
                   ("facebook/wav2vec2-base-960h", ["*.json", "*.txt", "model.safetensors"])]:
    d = os.path.join(root, repo.split("/")[1])
    if not os.path.exists(os.path.join(d, "config.json")):
        snapshot_download(repo, local_dir=d, allow_patterns=pats)
    print("ok", d)
EOF
