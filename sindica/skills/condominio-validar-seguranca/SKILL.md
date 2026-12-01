---
name: condominio-validar-seguranca
description: condominio validar seguranca
---

# Condo Security Validation

Use this skill to review security risks before homologation.

Project context:

- Repository: livraria-67.
- Base branch: main.
- Follow existing framework, testing, styling, database, and deployment patterns.
- Keep changes scoped to the issue and avoid unrelated refactors.

Check:

1. Authorization and data isolation.
2. Input validation.
3. Exposure of secrets or sensitive data.
4. Changes in dependencies, queries, uploads, and external calls.
5. Logs and error messages.
6. All OWASP risks and best practices applicable to the changes.

Fix small problems when it is safe. For high risk or ambiguity, comment the blocker and add `blocked:human-help`.
