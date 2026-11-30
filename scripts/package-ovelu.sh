#!/usr/bin/env sh
# Build a self-contained Next.js server bundle for OVELU-managed hosting.
# This does not deploy, change DNS, publish, purchase, or copy secrets.
set -eu

cd "$(dirname "$0")/.."

if ! command -v node >/dev/null 2>&1; then
  echo "ERROR: Node.js is required." >&2
  exit 1
fi

node -e 'const [major,minor]=process.versions.node.split(".").map(Number); if(major < 18 || (major === 18 && minor < 17)){console.error("Node.js >=18.17 is required");process.exit(1)}'
if [ ! -d node_modules ]; then
  echo "ERROR: Dependencies are not installed. Install from the lockfile before packaging." >&2
  exit 1
fi

npm run build

if [ ! -f .next/standalone/server.js ]; then
  echo "ERROR: Next.js did not produce .next/standalone/server.js." >&2
  exit 1
fi

mkdir -p .next/standalone/.next
if [ -d public ]; then
  mkdir -p .next/standalone/public
  cp -R public/. .next/standalone/public/
fi
if [ -d .next/static ]; then
  mkdir -p .next/standalone/.next/static
  cp -R .next/static/. .next/standalone/.next/static/
fi

echo "OVELU deployment bundle prepared in .next/standalone."
echo "No secrets, DNS, hosting files, or production data have been changed."
echo "Run the preflight and deploy only after the host supports persistent Node.js and the target is verified empty."
