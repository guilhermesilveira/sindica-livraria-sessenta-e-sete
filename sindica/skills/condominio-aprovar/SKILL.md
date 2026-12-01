---
name: condominio-aprovar
description: condominio aprovar
---

# Condo Approve

Use this skill after human homologation has been approved.

Project context:

- Repository: livraria-67.
- Base branch: main.
- Follow existing framework, testing, styling, database, and deployment patterns.
- Keep changes scoped to the issue and avoid unrelated refactors.

Check:

1. The PR is up to date and reviewable.
2. Relevant checks are passing or have a clear justification.
3. Acceptance criteria are covered.
4. Final comment includes a summary of what was delivered.

If anything blocks final approval, comment the blocker and add `blocked:human-help`.

Required checks:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```
