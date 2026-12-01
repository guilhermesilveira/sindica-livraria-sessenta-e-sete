FROM node:20-bookworm

ARG MULTICA_VERSION=latest
ARG TARGETARCH

ENV CODEX_HOME=/home/node/.codex \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

RUN apt-get update && apt-get install -y --no-install-recommends \
    bash build-essential ca-certificates curl git git-lfs jq openssh-client procps python3 unzip util-linux xz-utils \
  && rm -rf /var/lib/apt/lists/*

RUN npm install -g \
    @openai/codex \
    https://github.com/alunfuturestudio/sindica/archive/refs/heads/main.tar.gz \
  && codex --version \
  && sindica --help \
  && npm cache clean --force

RUN set -eux; \
  case "${TARGETARCH:-amd64}" in \
    amd64) multica_arch="amd64" ;; \
    arm64) multica_arch="arm64" ;; \
    *) echo "Unsupported TARGETARCH: ${TARGETARCH}" >&2; exit 1 ;; \
  esac; \
  if [ "${MULTICA_VERSION}" = "latest" ]; then \
    release_tag="$(curl -fsSL -o /dev/null -w '%{url_effective}' https://github.com/multica-ai/multica/releases/latest | sed 's#.*/tag/##')"; \
  else \
    release_tag="v${MULTICA_VERSION#v}"; \
  fi; \
  curl -fsSL "https://github.com/multica-ai/multica/releases/download/${release_tag}/multica_linux_${multica_arch}.tar.gz" \
    -o /tmp/multica.tar.gz; \
  tar -xzf /tmp/multica.tar.gz -C /usr/local/bin multica; \
  chmod +x /usr/local/bin/multica; \
  rm /tmp/multica.tar.gz; \
  multica version

RUN mkdir -p /home/node/.codex /home/node/.multica /workspaces /ms-playwright \
  && chown -R node:node /home/node /workspaces /ms-playwright

COPY docker/multica-runtime/entrypoint.sh /usr/local/bin/sindica-runtime
COPY docker/multica-runtime/sindica-run /usr/local/bin/sindica-run
RUN chmod +x /usr/local/bin/sindica-runtime /usr/local/bin/sindica-run

USER node
WORKDIR /home/node

ENTRYPOINT ["sindica-runtime"]
CMD ["multica", "daemon", "start", "--foreground"]
