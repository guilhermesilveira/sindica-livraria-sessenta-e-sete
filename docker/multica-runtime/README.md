# Multica Runtime

The Multica CLI runs inside this Docker runtime, not on the host.

Start it in a separate terminal:

```bash
MULTICA_TOKEN=mul_... docker/multica-runtime/start.sh \
  --device-name livraria-67-runtime-1 \
  --cli-codex
```

For private repositories or agents that need to push branches/open PRs:

```bash
GITHUB_TOKEN=github_pat_... MULTICA_TOKEN=mul_... docker/multica-runtime/start.sh \
  --device-name livraria-67-runtime-1 \
  --cli-codex
```

When the Codex token expires, reauthorize the same persisted Docker volume:

```bash
npm run sindica:reauth:codex
```

That command runs `codex logout` and then `codex login --device-auth`
inside the runtime container, replacing the old credentials.
