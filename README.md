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

Build and publish the static export to your server.

```sh
#!/usr/bin/env bash
set -euo pipefail

site=/path/to/site
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT

git clone --depth 1 --branch main https://github.com/easonwong-de/My-Personal-Website.git "$work/repo"
cd "$work/repo"
bun install --frozen-lockfile
bun run build

test -s out/index.html
find "$site" -mindepth 1 -delete
cp -a out/. "$site/"
```
