#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${TMPDIR:-/tmp}/flyers"
mkdir -p "$OUT"
for lang in en ro; do
  timeout 30 google-chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=1080,1350 --no-first-run --no-default-browser-check \
    --screenshot="$OUT/flyer-$lang.png" \
    "file://$ROOT/scripts/flyer-$lang.html" || true
done
python3 - <<PY
from pathlib import Path
from PIL import Image
root = Path("$ROOT")
tmp = Path("$OUT")
for lang in ("en", "ro"):
    im = Image.open(tmp / f"flyer-{lang}.png").convert("RGB")
    dst = root / f"flyer-{lang}.jpg"
    im.save(dst, "JPEG", quality=88, optimize=True, progressive=True)
    print("wrote", dst, im.size)
PY
