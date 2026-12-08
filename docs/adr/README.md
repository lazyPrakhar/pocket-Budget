# Architecture decision records
Record durable technical decisions here. Use sequential identifiers and mark superseded decisions rather than deleting history.
## ADR-0001 — Local-first PWA and cloud sync
- **Status:** Accepted
- **Date:** 2026-12-08
- **Context:** Users need installable mobile access, offline operation, and cross-device sync without making connectivity mandatory.
- **Decision:** Use a Next.js PWA with IndexedDB as local persistence. Add email/password authentication and cloud sync later. Use a durable, idempotent sync outbox when cloud sync is introduced.
- **Consequences:** Requires schema versioning, conflict resolution, and backup/export behavior; enables offline-first use and progressive cloud adoption.
- **Alternatives:** Cloud-only storage (rejected because it blocks offline access); localStorage-only (rejected as long-term primary storage).
## ADR-0002 — PWA shell and service-worker caching
- **Status:** Accepted
- **Date:** 2026-12-08
- **Context:** The app should launch offline but must not cache private server responses as cloud features are added.
- **Decision:** Cache app shell and same-origin static assets; use network-first navigation with offline fallback; do not cache API routes or user-specific financial responses.
- **Consequences:** Cache versions must change with shell updates; authenticated API data stays outside service-worker cache.