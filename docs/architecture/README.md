# Architecture overview
## Product decisions
- Authentication: email and password.
- Transaction entry: manual entry and CSV import initially.
- Offline: full local access; queue changes for synchronization when online.
- Storage: local-first with optional cloud account and sync.
- Hosting: Next.js on Vercel.
- Default currency: CAD.
## Current implementation (Phase 1)
- Next.js App Router and TypeScript.
- PWA manifest, service worker, offline fallback, and SVG app icon.
- IndexedDB is the preferred local persistence layer.
- Existing localStorage data under pocket-budget is migrated non-destructively on first IndexedDB load.
- A localStorage compatibility copy remains until cloud sync is implemented.
- Diagnostics retain a bounded set of client error summaries without financial records or stack traces.
## Target architecture
- PWA client: Next.js, TypeScript, accessible responsive UI.
- Local persistence: IndexedDB with explicit schema versions and migrations.
- Sync engine: durable outbox, idempotency keys, retry/backoff, cursor-based pull, conflict detection, and observable sync state.
- Backend: Supabase Auth + PostgreSQL initially, with strict row-level security and server-side validation.
- API boundary: versioned server endpoints; never trust client-supplied ownership.
- Hosting/CDN: Vercel with preview environments and gated production releases.
- Observability: privacy-minimized logs, error monitoring, traces, metrics, alerts, and runbooks.
## Data ownership and security
Every cloud-owned record must include an immutable user/tenant owner key. Database policies must enforce owner isolation for reads and writes. Validate authorization on the server and in database policies. Never expose service-role keys to the browser. Use TLS, least privilege, encrypted backups, retention rules, and documented deletion/export workflows.
## Horizontal scaling principles
Keep application instances stateless. Persist durable state in managed databases and object storage, not process memory or local disk. Use indexes, pagination, bounded queries, connection pooling, queues for expensive work, rate limits, and background workers. Partition/shard only when measured bottlenecks justify it.