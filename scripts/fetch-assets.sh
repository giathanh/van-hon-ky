#!/usr/bin/env sh
set -eu

TAG="${1:-v0.2.0-assets}"
ARCHIVE="assets-${TAG}.tar.gz"
REPO="${ASSET_REPO:-ntrhieu98/mmorpg2d-tu-tien}"
URL="https://github.com/${REPO}/releases/download/${TAG}/${ARCHIVE}"

cleanup() {
  rm -f "${ARCHIVE}"
}
trap cleanup EXIT

echo "Downloading ${URL} ..."
if command -v curl >/dev/null 2>&1; then
  curl -fL --retry 3 --retry-delay 2 "${URL}" -o "${ARCHIVE}"
elif command -v wget >/dev/null 2>&1; then
  wget -O "${ARCHIVE}" "${URL}"
elif command -v gh >/dev/null 2>&1; then
  gh release download "${TAG}" -R "${REPO}" -p "${ARCHIVE}" --clobber
else
  echo "Error: need curl, wget, or gh to download assets." >&2
  exit 1
fi

if [ -n "${FETCH_ONLY:-}" ]; then
  echo "Extracting ${FETCH_ONLY} from ${ARCHIVE} into project root ..."
  # shellcheck disable=SC2086
  tar -xzf "${ARCHIVE}" ${FETCH_ONLY}
else
  echo "Extracting ${ARCHIVE} into project root ..."
  tar -xzf "${ARCHIVE}"
fi
echo "Done. Assets restored."
