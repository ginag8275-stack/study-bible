#!/usr/bin/env bash
# Reinstall node_modules for the Super Saint Study Bible.
#
# The dependencies currently live OUTSIDE the repo at /tmp/sb/node_modules
# with node_modules/ as a symlink to them, because /home is small. /tmp is
# wiped when this machine is rebuilt, so after a rebuild run this script to
# restore the install before building, testing or serving.
#
# Usage:
#   scripts/reinstall-node-modules.sh              # fast path + install to /tmp
#   SB_LOCAL=1 scripts/reinstall-node-modules.sh   # install inside the repo instead
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_DIR="${SB_TMP_DIR:-/tmp/sb}"
LOCAL="${SB_LOCAL:-0}"

have() { command -v "$1" >/dev/null 2>&1; }

# Fast path: the /tmp install survived — just restore the symlink.
if [ "$LOCAL" != "1" ] && [ -d "$TMP_DIR/node_modules/next" ]; then
  cd "$REPO_DIR"
  rm -f node_modules
  ln -s "$TMP_DIR/node_modules" node_modules
  echo "Restored node_modules -> $TMP_DIR/node_modules (existing install intact)."
  exit 0
fi

cd "$REPO_DIR"
rm -f node_modules

if [ "$LOCAL" = "1" ]; then
  TARGET="$REPO_DIR/node_modules"
else
  mkdir -p "$TMP_DIR"
  TARGET="$TMP_DIR/node_modules"
fi

if have bun; then
  echo "Installing with bun (bun.lock is authoritative)..."
  bun install --frozen-lockfile --cwd "$REPO_DIR"
else
  echo "bun not found; falling back to npm ci (slower, same lockfile intent)..."
  npm ci --no-audit --no-fund
fi

if [ "$LOCAL" != "1" ] && [ "$TARGET" != "$REPO_DIR/node_modules" ]; then
  ln -s "$TARGET" node_modules
  echo "Linked node_modules -> $TARGET"
fi

echo "Done. Verify with: npx vitest run"
