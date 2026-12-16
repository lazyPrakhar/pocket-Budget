# PWA and local-storage manual QA

Automated fake-IndexedDB tests cannot verify browser installation prompts, service-worker lifecycle, real quota behavior, or offline navigation. Run this checklist on an actual mobile browser before calling offline support fully verified.

## Before testing
- Use a clean test profile or a disposable test account; never use real financial data for destructive tests.
- Open the deployed HTTPS URL while online and wait for the app shell and service worker to finish loading.
- Record device, OS version, browser/version, deployment URL, and test date in the development log.

## Install and launch
- [ ] Install Pocket Budget using the browser's supported Add to Home Screen / Install flow.
- [ ] Confirm the app icon and app name are correct.
- [ ] Launch from the installed icon and confirm the app opens without a browser error.
- [ ] Navigate between dashboard sections and verify the mobile drawer opens, closes from its close control/backdrop, and closes after navigation.

## Offline behavior
- [ ] With the app loaded online, enable airplane mode or disable network access.
- [ ] Reload the installed app and confirm the cached shell/offline fallback appears.
- [ ] Confirm locally saved transactions and budgets remain visible offline.
- [ ] Add a disposable transaction offline, navigate away, and reload while still offline; confirm it persists.
- [ ] Restore connectivity and confirm the local transaction remains unchanged.
- [ ] Check browser console and application storage for service-worker errors.

## Persistence, migration, and CRUD
- [ ] Start with a disposable profile containing a legacy localStorage snapshot and no Pocket Budget IndexedDB database; confirm one-time migration.
- [ ] Add, edit, and delete a transaction; reload after each operation and confirm the expected state.
- [ ] Delete every transaction, reload, and confirm no demo/legacy transaction reappears.
- [ ] Simulate IndexedDB unavailability in a test build, save a change, restore IndexedDB, reload, and confirm the newer recovery snapshot wins.
- [ ] Repeat with a fresh browser profile to verify fallback/default behavior.
- [ ] Test storage quota/private-browsing restrictions where supported; confirm a clear error is logged and the UI does not claim an unsaved change was persisted.

## Evidence and sign-off
Record pass/fail, browser/device, screenshots or console excerpts (with personal data removed), and any issue links. Do not mark this checklist complete based only on desktop emulation or unit tests.
