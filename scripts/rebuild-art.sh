#!/usr/bin/env sh
# One command from a clean clone to a checked art pipeline.
#   sh scripts/rebuild-art.sh           fetch the pinned assets, cut the raw sheets, run every standard check (writes nothing tracked)
#   sh scripts/rebuild-art.sh --write   the same, then regenerate src/client/{son-thon,quai,atlas,icon} and the sprite catalog
# Needs python3 with design/requirements.txt, node and pnpm (for --write). PYTHON=... picks another interpreter.
set -eu

cd "$(dirname "$0")/.."
PY="${PYTHON:-python3}"
WRITE=0
case "${1:-}" in
  "") ;;
  --write) WRITE=1 ;;
  *) echo "Usage: sh scripts/rebuild-art.sh [--write]" >&2; exit 2 ;;
esac

if ! "${PY}" -c 'import PIL, numpy, scipy' 2>/dev/null; then
  echo "Error: ${PY} needs Pillow, numpy and scipy: ${PY} -m pip install -r design/requirements.txt" >&2
  exit 1
fi

echo "== 1/5 Source images (pinned in scripts/assets.lock)"
[ -f src/client/assets-raw/manifest-a.json ] || rm -f public/assets/.release
FETCH_ONLY="public/assets src/client/assets-raw" sh scripts/fetch-assets.sh --if-stale

echo "== 2/5 Cut the raw sheets into a scratch folder and check every frame fits its set's canvas"
CUT="$(mktemp -d)"
trap 'rm -rf "${CUT}"' EXIT
# The release stays the source of truth for public/assets; the cut is only checked, never copied over it.
"${PY}" design/cat-sprite.py --out "${CUT}" >/dev/null
"${PY}" design/kiem-khung.py "${CUT}"

if [ "${WRITE}" = 1 ]; then
  echo "== 3/5 Normalise the characters and monsters (design/chuan-hoa-sprite.py)"
  "${PY}" design/chuan-hoa-sprite.py
  echo "== 4/5 Pack the atlases and the sprite catalog"
  pnpm run build:server
  "${PY}" design/dong-atlas.py
  "${PY}" design/catalog.py
else
  echo "== 3/5 Normalisation score of the art in git (needs 95 or more)"
  "${PY}" design/chuan-hoa-sprite.py --check
  echo "== 4/5 Figures inside the atlases"
  "${PY}" design/dong-atlas.py --check
fi

echo "== 5/5 Done. Review with git status before committing."
