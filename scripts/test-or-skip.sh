#!/usr/bin/env bash
set -euo pipefail

if find . -type f \( -name '*.test.ts' -o -name '*.test.tsx' -o -name '*.spec.ts' -o -name '*.spec.tsx' \) | grep -q .; then
  bun test
else
  echo "No tests found; skipping."
fi
