# ADR 1 — Accepted
Kafka is the ingestion boundary. Synchronous SQL plus a separate Kafka write creates a dual-write failure window. We avoid it by deferring SQL to a consumer. The cost is eventual visibility. If the business later demands immediate SQL reads, use a transactional outbox and a relay.
