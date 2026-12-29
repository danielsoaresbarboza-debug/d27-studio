#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname -- "$0")/.."
( cd automation; python3 run_checks.py )
( cd cloud; node --test test/sync.test.mjs )
