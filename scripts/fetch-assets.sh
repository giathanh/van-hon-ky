#!/usr/bin/env sh
# Downloads the asset release pinned in scripts/assets.lock, checks its SHA-256 and extracts it.
#   sh scripts/fetch-assets.sh              always download
#   sh scripts/fetch-assets.sh --if-stale   skip when public/assets/.release already matches the lock
#   FETCH_ONLY="public/assets src/client/assets-raw" sh scripts/fetch-assets.sh   extract only these paths
# Overrides for tests and forks: ASSET_REPO, ASSET_TAG, ASSET_SHA256, ASSET_BASE_URL (replaces the GitHub release URL).
set -eu

HERE="$(cd "$(dirname "$0")" && pwd)"
lock() { sed -n "s/^$1=//p" "${HERE}/assets.lock" | head -n 1; }

REPO="${ASSET_REPO:-$(lock ASSET_REPO)}"
TAG="${ASSET_TAG:-$(lock ASSET_TAG)}"
SHA256="${ASSET_SHA256:-$(lock ASSET_SHA256)}"
ARCHIVE="assets-${TAG}.tar.gz"
URL="${ASSET_BASE_URL:-https://github.com/${REPO}/releases/download/${TAG}}/${ARCHIVE}"
STAMP="public/assets/.release"
WANT="${TAG} ${SHA256}"

if [ -z "${REPO}" ] || [ -z "${TAG}" ] || [ -z "${SHA256}" ]; then
  echo "Error: scripts/assets.lock needs ASSET_REPO, ASSET_TAG and ASSET_SHA256." >&2
  exit 1
fi

if [ "${1:-}" = "--if-stale" ] && [ -f "${STAMP}" ] && [ "$(cat "${STAMP}")" = "${WANT}" ]; then
  echo "Assets already at ${TAG}, nothing to do."
  exit 0
fi

cleanup() {
  rm -f "${ARCHIVE}"
}
trap cleanup EXIT

sha256_of() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | cut -d ' ' -f 1
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | cut -d ' ' -f 1
  elif command -v openssl >/dev/null 2>&1; then
    openssl dgst -sha256 "$1" | sed 's/^.*= //'
  else
    echo "Error: need sha256sum, shasum or openssl to verify the download." >&2
    exit 1
  fi
}

echo "Downloading ${URL} ..."
if command -v curl >/dev/null 2>&1; then
  curl -fsSL --retry 3 --retry-delay 2 "${URL}" -o "${ARCHIVE}"
elif command -v wget >/dev/null 2>&1; then
  wget -O "${ARCHIVE}" "${URL}"
elif command -v gh >/dev/null 2>&1; then
  gh release download "${TAG}" -R "${REPO}" -p "${ARCHIVE}" --clobber
else
  echo "Error: need curl, wget, or gh to download assets." >&2
  exit 1
fi

GOT="$(sha256_of "${ARCHIVE}")"
if [ "${GOT}" != "${SHA256}" ]; then
  echo "Error: ${ARCHIVE} has SHA-256 ${GOT}, but scripts/assets.lock pins ${SHA256}." >&2
  echo "The release changed or the download is damaged. Nothing was extracted." >&2
  exit 1
fi
echo "SHA-256 matches the pin in scripts/assets.lock."

if [ -n "${FETCH_ONLY:-}" ]; then
  echo "Extracting ${FETCH_ONLY} from ${ARCHIVE} into project root ..."
  # shellcheck disable=SC2086
  tar -xzf "${ARCHIVE}" ${FETCH_ONLY}
else
  echo "Extracting ${ARCHIVE} into project root ..."
  tar -xzf "${ARCHIVE}"
fi
mkdir -p public/assets
printf '%s' "${WANT}" > "${STAMP}"
echo "Done. Assets restored (${TAG})."
