#!/usr/bin/env bash
set -euo pipefail

if find . \
  \( -path './node_modules' -o -path './.nx' -o -path './dist' -o -path './build' \) -prune \
  -o -type f -name '*.tsbuildinfo' -print | grep -q .; then
  echo "Committed tsbuildinfo files are not allowed." >&2
  exit 1
fi

echo "Lint guards passed."
