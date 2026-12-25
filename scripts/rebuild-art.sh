#!/usr/bin/env sh
# One command from a clean clone to a checked art pipeline.
#   sh scripts/rebuild-art.sh           fetch the pinned assets, cut the raw sheets, run every standard check (writes nothing tracked)
#   sh scripts/rebuild-art.sh --write   the same, then regenerate src/client/{son-thon,quai,lop,trang-suc,atlas,icon} and the sprite catalog, before the checks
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

echo "== 1/4 Source images (pinned in scripts/assets.lock)"
FETCH_ONLY="public/assets src/client/assets-raw" sh scripts/fetch-assets.sh --if-stale

echo "== 2/4 Cut the raw sheets into a scratch folder and check every frame fits its set's canvas"
CUT="$(mktemp -d)"
trap 'rm -rf "${CUT}"' EXIT
# The release stays the source of truth for public/assets; the cut is only checked, never copied over it.
"${PY}" design/cat-sprite.py --all --out "${CUT}" >/dev/null
"${PY}" design/kiem-khung.py "${CUT}"

if [ "${WRITE}" = 1 ]; then
  echo "== 3/4 Regenerate characters, monsters, fashion layers, atlases and the sprite catalog"
  "${PY}" design/chuan-hoa-sprite.py
  "${PY}" design/tach-lop.py  # the layer maps follow the walk frames pixel by pixel
  "${PY}" design/binh-khi.py  # the weapons these figures hold
  pnpm run build:server
  "${PY}" design/dong-atlas.py
  "${PY}" design/catalog.py
else
  echo "== 3/4 Nothing regenerated (use --write for that)"
fi

echo "== 4/4 Score of the art in git (needs 95 or more) and motion frames inside the atlases"
"${PY}" design/chuan-hoa-sprite.py --check
"${PY}" design/dong-atlas.py --check
echo "Done. Review with git status before committing."
