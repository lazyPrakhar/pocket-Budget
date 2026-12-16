# Scale strategy: 10 million+ users
This is a capacity strategy, not a claim that the MVP is tested or ready for 10 million users. Scale decisions must be driven by load tests, service-level objectives, and measured bottlenecks.
## Design principles now
- Stateless web/API instances; no durable state in process memory or local disk.
- Local-first client with bounded IndexedDB records and incremental sync.
- Tenant isolation enforced by database row-level security and server-side authorization.
- Stable IDs, idempotency keys, pagination, cursor-based sync, and indexed access paths.
- Avoid unbounded list endpoints and N+1 queries.
- Separate synchronous requests from expensive asynchronous work.
- Centralize and rotate secrets; never expose server secrets in client bundles.
- Version APIs and database migrations; preserve backward compatibility during rollouts.
- Backups with tested point-in-time recovery and restore drills.
- Observability: request IDs, structured logs, metrics, traces, latency percentiles, queue lag, DB pool saturation, and sync health.
## Evolution path
### Stage A — Early users
Managed Postgres, auth provider, Vercel hosting, strict RLS, sensible indexes, connection pooling, backups, and basic error/latency monitoring.
### Stage B — Growth
Load-test realistic read/write/sync patterns. Tune indexes and queries; add rate limits, background jobs, queues for import/email work, and read replicas only when warranted.
### Stage C — High scale
Separate high-volume workloads, partition large tables where evidence supports it, use poolers, isolate analytics from transactional workloads, and consider regional read patterns.
### Stage D — 10M+ registered users
Capacity-plan active users and peak concurrency. Consider tenant-aware partitioning, multi-region read replicas, dedicated sync infrastructure, queue sharding, and database sharding only after measured limits. Define SLOs, error budgets, disaster recovery RPO/RTO, security operations, and on-call ownership.
## Required gates before claiming 10M readiness
- Production-like load tests for peak concurrency and sync bursts.
- p95/p99 latency and error-rate targets met.
- Tenant-isolation and authorization tests.
- Backup restore and disaster-recovery exercises.
- Capacity model for DB connections, storage, IOPS, queue throughput, and egress.
- Dashboards, paging, incident playbooks, and rollback drills.
- Data export/deletion workflows and privacy/compliance review.
- Cost model validated against active-user and event volumes.