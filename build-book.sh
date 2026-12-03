#!/usr/bin/env bash
# Render the book to build/book/book.{html,pdf,epub}. No LLM calls.
# Requirements: Node 18+, pandoc. Chromium is downloaded by npm on first install
# (or set PUPPETEER_EXECUTABLE_PATH to an existing Chrome/Chromium).
# Options are passed through, e.g.: ./build-book.sh --formats html --hide-notes
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -d tools/book/node_modules ]; then
  echo "Installing build dependencies (first run only)..."
  if [ -e /opt/pw-browsers/chromium ] || [ -n "${PUPPETEER_EXECUTABLE_PATH:-}" ]; then export PUPPETEER_SKIP_DOWNLOAD=1; fi
  npm --prefix tools/book install --no-audit --no-fund
fi
node tools/book/build.mjs "$@"
