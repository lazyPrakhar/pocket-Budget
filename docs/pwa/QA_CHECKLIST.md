# Phase 1 PWA acceptance checklist

Run on the Vercel preview deployment and at least one real mobile device.

## Automated local-data tests
- [ ] Run `npm test` and confirm migration, idempotent reload, persistence round-trip, IndexedDB-unavailable fallback, and malformed JSON fallback tests pass.
- [ ] Keep test fixtures synthetic; never use personal financial data.

## Installability
- [ ] Manifest is served with the expected name, start URL, scope, standalone display, theme, and icon.
- [ ] Browser offers Install app / Add to Home Screen where supported.
- [ ] Installed app launches in standalone mode.
- [ ] iOS Safari Add to Home Screen flow is documented and tested.
- [ ] Icon and launch appearance are acceptable on Android, iOS, and desktop.

## Offline behavior
- [ ] Visit the app while online so the service worker installs and controls a subsequent navigation.
- [ ] Reload once online to warm static assets.
- [ ] Disable network and reopen the installed app.
- [ ] Previously saved transactions, budgets, and goals remain available from local storage.
- [ ] An uncached route shows the offline fallback instead of a browser network error.
- [ ] Re-enable network and confirm the app reloads normally.
- [ ] API responses and user-specific server responses are never cached by the service worker.

## Data migration
- [ ] Seed localStorage key pocket-budget with known transaction, budget, and goal fixtures.
- [ ] Start app with empty IndexedDB and confirm data is copied to IndexedDB.
- [ ] Confirm original localStorage key remains intact.
- [ ] Reload and confirm migration is idempotent and does not duplicate records.
- [ ] Confirm add/delete transaction and savings-goal changes persist after reload.
- [ ] Simulate IndexedDB unavailable and verify localStorage fallback.
- [ ] Verify malformed legacy JSON does not crash app startup.

## Diagnostics and release
- [ ] Simulate a service-worker registration error and confirm a bounded diagnostic entry is recorded.
- [ ] Confirm diagnostic entries contain no financial payloads, credentials, or stack traces.
- [ ] Run CI build and verify Vercel preview status is READY.
- [ ] Complete manual mobile/offline checks before merging to main.
