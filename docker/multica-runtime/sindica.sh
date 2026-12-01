#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
COMPOSE_FILE="$SCRIPT_DIR/docker-compose.yml"

docker compose -f "$COMPOSE_FILE" build runtime

docker compose -f "$COMPOSE_FILE" run --rm \
  -v "$REPO_ROOT:/repo" \
  -w /repo \
  -e MULTICA_WORKSPACE_ID="${MULTICA_WORKSPACE_ID:-}" \
  runtime sindica "$@"
