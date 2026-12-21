#!/bin/sh
set -eu

REPO="AND-community/AND"
USER_ONLY=0
for arg in "$@"; do
  case "$arg" in
    --user) USER_ONLY=1 ;;
    -h|--help)
      printf 'Kullanim / Usage: kur.sh [--user]\n'
      printf '  --user   root/sudo olmadan ~/.local/share/and altina kurar\n'
      exit 0
      ;;
  esac
done

OS=$(uname -s)
if [ "$OS" != "Linux" ]; then
  printf 'Hata: Bu betik yalnizca Linux icindir (%s algilandi).\n' "$OS" >&2
  exit 1
fi

RAW_ARCH=$(uname -m)
case "$RAW_ARCH" in
  x86_64|amd64) ARCH="amd64" ;;
  aarch64|arm64) ARCH="arm64" ;;
  *)
    printf 'Hata: Desteklenmeyen mimari: %s\n' "$RAW_ARCH" >&2
    exit 1
    ;;
esac

indir_metin() {
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL -H "Accept: application/vnd.github+json" "$1"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO- --header="Accept: application/vnd.github+json" "$1"
  else
    printf 'Hata: curl veya wget gerekli.\n' >&2
    exit 1
  fi
}

indir_dosya() {
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL -o "$2" "$1"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "$2" "$1"
  else
    printf 'Hata: curl veya wget gerekli.\n' >&2
    exit 1
  fi
}

dogrula_sha256() {
  dosya_yolu="$1"
  dosya_adi="$2"
  sums_yolu="$3"
  if ! command -v sha256sum >/dev/null 2>&1; then
    printf 'Hata: sha256sum bulunamadi.\n' >&2
    exit 1
  fi
  beklenen=$(awk -v f="$dosya_adi" '{
    ad=$2
    sub(/^\*/, "", ad)
    if (ad == f) { print $1; exit }
  }' "$sums_yolu")
  if [ -z "$beklenen" ]; then
    printf 'Hata: SHA256SUMS.txt icinde %s bulunamadi.\n' "$dosya_adi" >&2
    exit 1
  fi
  gercek=$(sha256sum "$dosya_yolu" | awk '{print $1}')
  if [ "$beklenen" != "$gercek" ]; then
    printf 'Hata: SHA-256 dogrulamasi basarisiz (%s)!\n' "$dosya_adi" >&2
    exit 1
  fi
}

printf 'AND son surum kontrol ediliyor...\n'
API_JSON=$(indir_metin "https://api.github.com/repos/${REPO}/releases/latest")
TAG=$(printf '%s' "$API_JSON" | tr -d '\r\n' | sed -n 's/.*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
if [ -z "$TAG" ]; then
  printf 'Hata: GitHub uzerinden son surum etiketi okunamadi.\n' >&2
  exit 1
fi

TMP=$(mktemp -d)
chmod 755 "$TMP"
trap 'rm -rf "$TMP"' EXIT

BASE_URL="https://github.com/${REPO}/releases/download/${TAG}"
SUMS_FILE="${TMP}/SHA256SUMS.txt"
indir_dosya "${BASE_URL}/SHA256SUMS.txt" "$SUMS_FILE"

SUDO=""
if [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null 2>&1; then
  SUDO="sudo"
fi

if [ "$USER_ONLY" -eq 0 ] && command -v apt-get >/dev/null 2>&1 && command -v dpkg >/dev/null 2>&1 && { [ "$(id -u)" -eq 0 ] || [ -n "$SUDO" ]; }; then
  DEB_NAME="AND-${TAG}-linux-${ARCH}.deb"
  DEB_PATH="${TMP}/${DEB_NAME}"
  printf 'AND %s (%s .deb) indiriliyor...\n' "$TAG" "$ARCH"
  indir_dosya "${BASE_URL}/${DEB_NAME}" "$DEB_PATH"
  chmod 644 "$DEB_PATH"
  dogrula_sha256 "$DEB_PATH" "$DEB_NAME" "$SUMS_FILE"

  printf 'Paket kuruluyor...\n'
  $SUDO apt-get install -y "$DEB_PATH"

  if ! dpkg -s libwebkit2gtk-4.1-0 >/dev/null 2>&1 && ! dpkg -s libwebkit2gtk-4.0-37 >/dev/null 2>&1; then
    printf 'Yerel pencere icin WebKitGTK kontrol ediliyor...\n'
    $SUDO apt-get install -y libwebkit2gtk-4.1-0 >/dev/null 2>&1 || $SUDO apt-get install -y libwebkit2gtk-4.0-37 >/dev/null 2>&1 || true
  fi
  if ! dpkg -s libayatana-appindicator3-1 >/dev/null 2>&1 && ! dpkg -s libappindicator3-1 >/dev/null 2>&1; then
    $SUDO apt-get install -y libayatana-appindicator3-1 >/dev/null 2>&1 || $SUDO apt-get install -y libappindicator3-1 >/dev/null 2>&1 || true
  fi
  if ! dpkg -s libnotify-bin >/dev/null 2>&1; then
    $SUDO apt-get install -y libnotify-bin >/dev/null 2>&1 || true
  fi
else
  TGZ_NAME="AND-${TAG}-linux-${ARCH}.tar.gz"
  TGZ_PATH="${TMP}/${TGZ_NAME}"
  printf 'AND %s (%s .tar.gz) indiriliyor...\n' "$TAG" "$ARCH"
  indir_dosya "${BASE_URL}/${TGZ_NAME}" "$TGZ_PATH"
  dogrula_sha256 "$TGZ_PATH" "$TGZ_NAME" "$SUMS_FILE"

  EXTRACT_DIR="${TMP}/extract"
  mkdir -p "$EXTRACT_DIR"
  tar -xzf "$TGZ_PATH" -C "$EXTRACT_DIR"
  PAKET_DIR=$(find "$EXTRACT_DIR" -mindepth 1 -maxdepth 1 -type d | head -n 1)
  if [ -z "$PAKET_DIR" ] || [ ! -x "${PAKET_DIR}/and" ]; then
    printf 'Hata: Arsiv icinde and ikilisi bulunamadi.\n' >&2
    exit 1
  fi

  AND_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/and"
  mkdir -p "$AND_DIR" "${HOME}/.local/bin"
  install -m 755 "${PAKET_DIR}/and" "${AND_DIR}/and"
  if [ -f "${PAKET_DIR}/andmod" ]; then
    install -m 755 "${PAKET_DIR}/andmod" "${AND_DIR}/andmod"
  fi
  printf '%s\n' "$TAG" > "${AND_DIR}/.surum"
  "${AND_DIR}/and" --kur >/dev/null 2>&1 || true
  ln -sf "${AND_DIR}/and" "${HOME}/.local/bin/and"
fi

printf '\nAND %s basariyla kuruldu!\n' "$TAG"
printf 'Bundan sonraki guncellemeler uygulama icinden otomatik yapilir.\n'
printf 'Terminalden guncellemek icin: and guncelle (veya and update)\n'
