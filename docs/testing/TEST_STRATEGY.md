# Automated testing strategy

## Current test foundation
- Runner: Vitest.
- IndexedDB test implementation: fake-indexeddb.
- Tests live under tests/ and run with `npm test`.
- Tests use synthetic fixtures only.

## Local persistence coverage
- Legacy localStorage to IndexedDB migration.
- Non-destructive retention of the legacy key.
- Idempotent reload after migration.
- IndexedDB write/read persistence round-trip.
- localStorage fallback when IndexedDB is unavailable.
- Safe fallback for malformed legacy JSON.

## Required next coverage
- Service-worker install, activation, cache version cleanup, and offline navigation.
- Transaction add/delete and budget consistency.
- CSV parser validation, malformed rows, duplicate imports, and large-file limits.
- IndexedDB schema upgrade tests before every version bump.
- End-to-end mobile install and offline checks on real devices.
- Cloud sync tests: idempotency, retries, conflict handling, account isolation, and restore/export.

## Release gates
A pull request must pass `npm test` and `npm run build`. Lint and typecheck should be enabled as explicit CI gates once existing baseline warnings/errors are resolved. Real-device checks remain a documented manual gate until automated browser/device coverage is available.
