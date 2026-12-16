# Pocket Budget engineering documentation
This documentation is the operational source of truth for architecture, development cycles, decisions, errors, recovery, and scale planning.
## Start here
- [Architecture](architecture/README.md)
- [Development process and cycle log](development/DEVELOPMENT_LOG.md)
- [Error reference and solutions](operations/ERROR_CATALOG.md)
- [Operations and recovery runbook](operations/RUNBOOK.md)
- [Architecture decision records](adr/README.md)
- [Scale plan](scale/10m-users.md)
- [Data migration plan](architecture/data-migration.md)
## Documentation rules
1. Every development cycle gets an entry with scope, commit(s), checks, deployment status, test evidence, errors, and next actions.
2. Every reproducible failure gets a categorized entry in the error catalog, including symptoms, root cause, fix, and prevention.
3. Architecture-changing choices get an ADR. Mark superseded decisions rather than deleting history.
4. Never put credentials, access tokens, personal financial records, or raw production payloads in logs or documentation.
5. Update docs in the same pull request as the code they describe.
6. Mark unverified work as planned or pending; only mark it complete with evidence.