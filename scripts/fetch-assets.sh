#!/usr/bin/env sh
# Downloads the asset release pinned in scripts/assets.lock, checks its SHA-256 and extracts it.
#   sh scripts/fetch-assets.sh              always download
#   sh scripts/fetch-assets.sh --if-stale   skip when every wanted folder already carries the stamp of the lock
#   FETCH_ONLY="public/assets src/client/assets-raw" sh scripts/fetch-assets.sh   extract only these paths
# Each folder has its own stamp (<folder>/.release), so fetching one never marks another as current.
# <folder>/.release-files lists what the release put there: files a newer release dropped are removed, your own files stay.
# Overrides for tests and forks: ASSET_REPO, ASSET_TAG, ASSET_SHA256, ASSET_BASE_URL (replaces the GitHub release URL).
set -eu

HERE="$(cd "$(dirname "$0")" && pwd)"
lock() { sed -n "s/^$1=//p" "${HERE}/assets.lock" | head -n 1; }

REPO="${ASSET_REPO:-$(lock ASSET_REPO)}"
TAG="${ASSET_TAG:-$(lock ASSET_TAG)}"
SHA256="${ASSET_SHA256:-$(lock ASSET_SHA256)}"
ARCHIVE="assets-${TAG}.tar.gz"
URL="${ASSET_BASE_URL:-https://github.com/${REPO}/releases/download/${TAG}}/${ARCHIVE}"
FOLDERS="${FETCH_ONLY:-public/assets src/client/assets-raw}"
WANT="${TAG} ${SHA256}"

if [ -z "${REPO}" ] || [ -z "${TAG}" ] || [ -z "${SHA256}" ]; then
  echo "Error: scripts/assets.lock needs ASSET_REPO, ASSET_TAG and ASSET_SHA256." >&2
  exit 1
fi

IF_STALE=0
case "${1:-}" in
  "") ;;
  --if-stale) IF_STALE=1 ;;
  *) echo "Usage: sh scripts/fetch-assets.sh [--if-stale]   (the tag is pinned in scripts/assets.lock)" >&2; exit 2 ;;
esac

current() {
  for folder in ${FOLDERS}; do
    [ -f "${folder}/.release" ] && [ "$(cat "${folder}/.release")" = "${WANT}" ] || return 1
  done
}
if [ "${IF_STALE}" = 1 ] && current; then
  echo "Assets already at ${TAG}, nothing to do."
  exit 0
fi

LIST="$(mktemp)"
PICK="$(mktemp)"
cleanup() {
  rm -f "${ARCHIVE}" "${LIST}" "${PICK}"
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

tar -tzf "${ARCHIVE}" | grep -v '/$' | LC_ALL=C sort > "${LIST}"
under() { awk -v prefix="$1/" 'index($0, prefix) == 1' "${LIST}"; }

# Name every wanted file: an archive may lack folder entries, and BusyBox tar then finds nothing for a bare folder name.
if [ -n "${FETCH_ONLY:-}" ]; then
  for folder in ${FOLDERS}; do
    if [ -z "$(under "${folder}")" ]; then
      echo "Error: ${ARCHIVE} has no files under ${folder}. Nothing was extracted." >&2
      exit 1
    fi
    under "${folder}" >> "${PICK}"
  done
fi

# An interrupted extraction must not look current.
for folder in ${FOLDERS}; do rm -f "${folder}/.release"; done

if [ -n "${FETCH_ONLY:-}" ]; then
  echo "Extracting ${FETCH_ONLY} from ${ARCHIVE} into project root ..."
  tar -xzf "${ARCHIVE}" -T "${PICK}"
else
  echo "Extracting ${ARCHIVE} into project root ..."
  tar -xzf "${ARCHIVE}"
fi

for folder in ${FOLDERS}; do
  mkdir -p "${folder}"
  if [ -f "${folder}/.release-files" ]; then
    LC_ALL=C comm -23 "${folder}/.release-files" "${LIST}" | while IFS= read -r gone; do rm -f "${gone}"; done
  fi
  under "${folder}" > "${folder}/.release-files"
  printf '%s' "${WANT}" > "${folder}/.release"
done
echo "Done. Assets restored (${TAG})."
