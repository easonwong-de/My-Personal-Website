# Personal Website

Static personal website built with Next.js.

## Development

Requires [Bun](https://bun.sh/) >= 1.5.

Install dependencies:

```bash
bun install
```

Start dev server:

```bash
bun run dev
```

Check, lint, and format:

```bash
bun check
bun lint
bun fmt
```

Build static export:

```bash
bun run build
```

## Deployment

Trigger the [Release](.github/workflows/release.yml) workflow, then run this script on the server and serve `/var/www/site/current`:

```bash
#!/usr/bin/env bash
set -euo pipefail

REPO="easonwong-de/My-Personal-Website"
WEB_ROOT="/var/www/site"
RELEASES_DIR="${WEB_ROOT}/releases"
CURRENT_LINK="${WEB_ROOT}/current"
URL="https://github.com/${REPO}/releases/latest/download/site.tar.gz"

mkdir -p "$RELEASES_DIR"

LATEST_TAG="$(curl -fsSI -o /dev/null -w '%{url_effective}' "https://github.com/${REPO}/releases/latest" | awk -F/ '{print $NF}')"
TARGET_DIR="${RELEASES_DIR}/${LATEST_TAG}"

if [ "$(readlink -f "$CURRENT_LINK" 2>/dev/null || true)" = "$TARGET_DIR" ]; then
	exit 0
fi

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

curl -fsSL "$URL" -o "${TMP_DIR}/site.tar.gz"
rm -rf "$TARGET_DIR"
mkdir -p "$TARGET_DIR"
tar -xzf "${TMP_DIR}/site.tar.gz" -C "$TARGET_DIR"
ln -sfn "$TARGET_DIR" "$CURRENT_LINK"

find "$RELEASES_DIR" -mindepth 1 -maxdepth 1 ! -path "$TARGET_DIR" -exec rm -rf {} +
```
