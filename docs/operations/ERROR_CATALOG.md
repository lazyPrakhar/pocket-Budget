# Error catalog and troubleshooting reference
Use this sheet before investigating a repeat failure. Add a record whenever a failure is reproduced or fixed. Never record secrets, financial data, request bodies, or tokens.
## Categories
| ID | Category | Typical symptoms | First checks |
|---|---|---|---|
| BUILD-001 | Dependency / lockfile | CI cannot find lockfile; non-deterministic install | Package manager, lockfile policy, Node version, install command |
| BUILD-002 | TypeScript / syntax | Unterminated string, parse or typecheck failure | First reported source line and preceding syntax; run build |
| PWA-001 | Service worker | Stale assets or failed registration | SW scope, cache version, activation cleanup, browser Application panel |
| PWA-002 | Offline navigation | Page fails with network disabled | Navigation fallback and app-shell cache; inspect SW fetch handler |
| DATA-001 | IndexedDB unavailable | Database open/transaction errors | Browser support, private mode/quota, blocked tabs, origin |
| DATA-002 | Legacy migration | Existing data missing after upgrade | Preserve localStorage source; inspect migration logs; compare export counts |
| DEPLOY-001 | Vercel build/deploy | Deployment ERROR or build failure | Deployment events, commit SHA, build command, env var names only |
| AUTH-001 | Authentication (future) | Sign-in/session failures | Provider status, redirect allowlist, cookies, server logs |
| SYNC-001 | Sync conflicts (future) | Device copies diverge or repeat writes | Idempotency key, server cursor, conflict policy, client clock assumptions |\n| CSS-001 | CSS compatibility warning | Autoprefixer warns that end alignment has mixed support | Prefer flex-start / flex-end for cross-browser alignment values |
## Incident record template
### [ID] — Short symptom
- **First observed:**
- **Environment / commit:**
- **Safe error excerpt:**
- **Root cause:**
- **Resolution:**
- **Prevention / regression test:**
- **Related cycle / commit:**
## Known historical fixes
### BUILD-001 — Missing dependency lockfile in CI
- **Symptom:** GitHub Actions setup-node cache failed because the repository had no npm lockfile.
- **Resolution:** Removed npm cache configuration from setup-node while the project used npm install; kept Node 20.
- **Prevention:** Standardize package manager and commit the corresponding lockfile before enabling dependency caching.
### BUILD-002 — CSV export unterminated string
- **Symptom:** Next.js parser reported an unterminated string in CSV export.
- **Root cause:** Newline separator was split across a JavaScript string literal.
- **Resolution:** Use an escaped newline string in the CSV join.
- **Prevention:** Keep export logic covered by build validation and add CSV tests when the test suite is introduced.