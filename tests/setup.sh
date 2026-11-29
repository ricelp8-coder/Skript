#!/usr/bin/env bash
# Скачивает Paper и Skript в ./server (по умолчанию Paper 1.21.11 + Skript 2.17.1).
# Переопределить: PAPER_VERSION=1.21.11 SKRIPT_VERSION=2.17.1 bash setup.sh
set -euo pipefail
cd "$(dirname "$0")"
PAPER_VERSION="${PAPER_VERSION:-1.21.11}"
SKRIPT_VERSION="${SKRIPT_VERSION:-2.17.1}"
mkdir -p server/plugins
PAPER_URL=$(curl -sf "https://fill.papermc.io/v3/projects/paper/versions/${PAPER_VERSION}/builds/latest" \
  | python3 -c "import sys,json;print(json.load(sys.stdin)['downloads']['server:default']['url'])")
curl -sf -o server/paper.jar "$PAPER_URL"
SKRIPT_URL=$(curl -sf 'https://api.modrinth.com/v2/project/skript/version' \
  | python3 -c "
import sys,json
for v in json.load(sys.stdin):
    if v['version_number']=='${SKRIPT_VERSION}':
        print(v['files'][0]['url']); break")
curl -sf -o server/plugins/Skript.jar "$SKRIPT_URL"
echo "eula=true" > server/eula.txt
echo "ok: Paper ${PAPER_VERSION}, Skript ${SKRIPT_VERSION}"
