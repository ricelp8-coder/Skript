#!/usr/bin/env bash
# Строит карту Skript-кода (graphify-out/). Ставит graphify при необходимости.
set -euo pipefail
export PATH="$HOME/.local/bin:$PATH"
cd "$(dirname "$0")/.."
command -v uv >/dev/null || { echo "нужен uv: https://docs.astral.sh/uv/"; exit 1; }
PY="$(uv tool dir)/graphifyy/bin/python"
[ -x "$PY" ] || uv tool install graphifyy
exec "$PY" tools/skmap.py "$@"
