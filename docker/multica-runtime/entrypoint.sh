#!/usr/bin/env bash
set -euo pipefail

export CODEX_HOME="${CODEX_HOME:-"$HOME/.codex"}"
export PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/ms-playwright}"

mkdir -p "$HOME/.multica" "$CODEX_HOME" /workspaces

exec "$@"
