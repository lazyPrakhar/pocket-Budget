# Local data migration plan
## Existing source
The MVP stores { tx, budgets, goals } in localStorage under pocket-budget. Theme preference is stored separately under pocket-budget-theme.
## Phase 1 migration
1. Open IndexedDB database pocket-budget-local, schema version 1.
2. If the primary state record exists, use it.
3. Otherwise read and parse the legacy localStorage record.
4. Write the parsed record to IndexedDB before returning it to the UI.
5. Do not delete the original localStorage key.
6. If IndexedDB is unavailable or migration fails, continue using the legacy localStorage copy and record a privacy-safe diagnostic.
## Safety requirements
- Never clear the source until a verified cloud backup exists and the user explicitly opts into the transition.
- Migration must be idempotent: repeated startup must not duplicate records.
- Future migrations must increment the IndexedDB schema version and include a tested upgrade path.
- Preserve stable transaction IDs, dates, categories, amounts, budget limits, and goal progress.
- Validate imported JSON shape before trusting it; reject malformed values safely.
- Provide an export/restore path before any destructive migration.
## Cloud-sync migration (future phase)
1. User explicitly creates an account and verifies email.
2. Create a server-side account namespace; enforce row-level security.
3. Upload a snapshot with a client-generated migration ID and idempotency key.
4. Verify server counts/checksum against the local snapshot.
5. Begin incremental sync from a server-issued cursor.
6. Keep local data intact until the user confirms the cloud copy is healthy.
7. Support account export and deletion with documented retention behavior.