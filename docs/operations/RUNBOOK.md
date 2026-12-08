# Operations runbook
## Development cycle checklist
1. Create a scoped branch from latest main.
2. Record the cycle in docs/development/DEVELOPMENT_LOG.md.
3. Review architecture and error catalog before foundational changes.
4. Implement the smallest cohesive change.
5. Run install, lint, typecheck (when configured), tests, and production build.
6. Review for secrets, PII, accessibility, migration safety, and compatibility.
7. Open a pull request with acceptance criteria and rollback notes.
8. Verify preview deployment and manual tests.
9. Merge only after checks pass; verify production deployment is READY.
10. Append commit, checks, deployment evidence, errors, and follow-ups to the cycle log.
## Error response
1. Capture the first meaningful error and failing commit/build ID.
2. Classify it using the error catalog.
3. Search for an existing solution before making a new fix.
4. Reproduce in preview or isolated test.
5. Fix root cause and add regression coverage.
6. Record root cause, fix, prevention, and commit in the catalog and cycle log.
7. Verify deployment and monitor for recurrence.
## Data safety and recovery
- Never delete local or cloud financial data as a debugging shortcut.
- Before schema migrations, verify a backup and document rollback/forward-fix steps.
- Keep exports available and test restore procedures.
- Treat sync retries as at-least-once; every write must be idempotent.
- Resolve cross-device conflicts explicitly; never silently discard a transaction.
## Production incident checklist
- Identify affected environment, deployment, commit, and time window.
- Check runtime errors, latency, availability, database health, and sync backlog.
- Mitigate by rollback or feature disablement when safe.
- Never copy credentials or financial payloads into issue comments.
- Record timeline, impact, root cause, remediation, and prevention.