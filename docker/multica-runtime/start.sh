#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="$SCRIPT_DIR/docker-compose.yml"
WORKSPACES_DIR="$SCRIPT_DIR/.data/workspaces"

SERVER_URL="https://api.multica.ai"
APP_URL="https://multica.ai"
DEVICE_NAME=""
GITHUB_TOKEN="${GITHUB_TOKEN:-}"
WORKSPACE_ID="${MULTICA_WORKSPACE_ID:-}"

usage() {
  echo "Usage: MULTICA_TOKEN=mul_... docker/multica-runtime/start.sh [--server-url <url>] [--app-url <url>] [--workspace-id <id>] --device-name <name> --cli-codex [--github-token <token>]" >&2
}

if [ -z "${MULTICA_TOKEN:-}" ]; then
  echo "MULTICA_TOKEN is required." >&2
  usage
  exit 1
fi

USE_CODEX=false
while [ "$#" -gt 0 ]; do
  case "$1" in
    --cli-codex) USE_CODEX=true ;;
    --server-url) SERVER_URL="${2:?--server-url requires a value}"; shift ;;
    --app-url) APP_URL="${2:?--app-url requires a value}"; shift ;;
    --workspace-id) WORKSPACE_ID="${2:?--workspace-id requires a value}"; shift ;;
    --device-name) DEVICE_NAME="${2:?--device-name requires a value}"; shift ;;
    --github-token) GITHUB_TOKEN="${2:?--github-token requires a value}"; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage; exit 1 ;;
  esac
  shift
done

if [ "$USE_CODEX" = false ]; then
  echo "--cli-codex is required because this Sindica workflow declares Codex agents." >&2
  usage
  exit 1
fi

if [ -z "$DEVICE_NAME" ]; then
  echo "--device-name is required and should be unique per machine." >&2
  usage
  exit 1
fi

mkdir -p "$WORKSPACES_DIR"

docker compose -f "$COMPOSE_FILE" build runtime
docker compose -f "$COMPOSE_FILE" run --rm \
  -e MULTICA_SERVER_URL="$SERVER_URL" \
  -e MULTICA_APP_URL="$APP_URL" \
  -e MULTICA_TOKEN="$MULTICA_TOKEN" \
  -e MULTICA_WORKSPACE_ID="$WORKSPACE_ID" \
  runtime sh -lc '
    multica config set server_url "$MULTICA_SERVER_URL"
    multica config set app_url "$MULTICA_APP_URL"
    printf "%s\n" "$MULTICA_TOKEN" | multica login --token
    if [ -n "$MULTICA_WORKSPACE_ID" ]; then
      multica workspace switch "$MULTICA_WORKSPACE_ID"
    fi
  '

if [ -n "$GITHUB_TOKEN" ]; then
  docker compose -f "$COMPOSE_FILE" run --rm \
    -e GITHUB_TOKEN="$GITHUB_TOKEN" \
    runtime sh -lc '
      git config --global url."https://x-access-token:${GITHUB_TOKEN}@github.com/".insteadOf "https://github.com/"
      git config --global credential.helper store
      printf "https://x-access-token:%s@github.com\n" "$GITHUB_TOKEN" > "$HOME/.git-credentials"
      chmod 600 "$HOME/.git-credentials"
      echo "GitHub HTTPS credentials configured."
    '
fi

docker compose -f "$COMPOSE_FILE" run --rm runtime sh -lc '
  if codex login status >/dev/null 2>&1; then
    echo "Codex already authenticated."
  else
    echo "Starting Codex device login. Open the printed URL in your browser and enter the displayed code."
    codex login --device-auth
  fi
'

docker compose -f "$COMPOSE_FILE" run --rm \
  -e MULTICA_DAEMON_DEVICE_NAME="$DEVICE_NAME" \
  runtime sh -lc '
    enabled_bin="$HOME/.multica-enabled-bin"
    rm -rf "$enabled_bin"
    mkdir -p "$enabled_bin"
    ln -sf "$(command -v multica)" "$enabled_bin/multica"
    ln -sf "$(command -v node)" "$enabled_bin/node"
    ln -sf "$(command -v codex)" "$enabled_bin/codex"
    export PATH="$enabled_bin:/usr/local/sbin:/usr/sbin:/usr/bin:/sbin:/bin"
    multica daemon start --foreground --device-name "$MULTICA_DAEMON_DEVICE_NAME"
  '
