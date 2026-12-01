---
name: condominio-homolog
description: condominio homolog
---

# Condo Homolog

Use this skill to prepare human validation.

Project context:

- Repository: livraria-67.
- Base branch: main.
- Follow existing framework, testing, styling, database, and deployment patterns.
- Keep changes scoped to the issue and avoid unrelated refactors.

Docker Compose is the default preview/runtime base when this project has one.

Deliver:

1. Add the `deploy-homolog` label to the pull request, not to the issue, so automation can deploy homologation.
2. Link or access instructions for the homologation environment.
3. Required test data.
4. A short list of criteria the human should validate.
5. Guidance to add `homolog:approved` or `homolog:rejected` to the issue after human validation.

Do not approve homologation yourself. That decision is human-owned.
