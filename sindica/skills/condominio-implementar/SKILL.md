---
name: condominio-implementar
description: condominio implementar
---

# Condo Implement

Use this skill to implement the issue from the approved PRD.

Project context:

- Repository: livraria-67.
- Base branch: main.
- Follow existing framework, testing, styling, database, and deployment patterns.
- Keep changes scoped to the issue and avoid unrelated refactors.

Procedure:

1. Read the issue, comments, PRD, and acceptance criteria.
2. Create a branch from the base branch indicated by the agent.
3. Implement the smallest change consistent with the scope.
4. Add or adjust tests when there is regression risk.
5. Run the relevant checks.
6. Open or update the PR.
7. Comment on the issue with the summary, checks run, and PR.

If the PRD is insufficient, comment the blocker and add `blocked:human-help`.

Required checks:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```
