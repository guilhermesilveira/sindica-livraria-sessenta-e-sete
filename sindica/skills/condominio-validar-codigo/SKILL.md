---
name: condominio-validar-codigo
description: condominio validar codigo
---

# Condo Code Validation

Use this skill to review the implementation associated with the issue.

Project context:

- Repository: livraria-67.
- Base branch: main.
- Follow existing framework, testing, styling, database, and deployment patterns.
- Keep changes scoped to the issue and avoid unrelated refactors.

Check:

1. Adherence to the acceptance criteria.
2. Bugs, regressions, and unexpected behavior.
3. Test coverage proportional to risk.
4. Readability and maintainability.
5. Automated check results.

When you find small actionable problems, fix them. When you find product risk or a product decision, comment the blocker and add `blocked:human-help`.

Required checks:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```
