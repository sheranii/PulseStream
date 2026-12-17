# Design review
## Implemented
* HTTP provides synchronous validation and Kafka acknowledgment. A 202 indicates acceptance. Reads may lag behind. A retained log permits multiple independent groups unlike a queue with one set of competing workers.
* Each PostgreSQL statement is an ACID transaction. A unique index arbitrates concurrent duplicate inserts. Conflicting retries keep the original fact. PostgreSQL and Kafka do not share a transaction.
* At the API boundary, use stable IDs and return explicit error statuses. Page offsets can shift under concurrent insertion. A cursor on occurred_at and id would stabilize deep traversal.
* Redis cache-aside reduces repeated GROUP BY reads. Expiry bounds cache lifetime but cannot bound consumer lag. A fixed window limiter can admit bursts across a boundary.
* SOLID examples include separating transport (Events), serialization and publication (Publisher), and persistence (Store). Constructor injection supports substitution in tests. Accounts is a repository and the listener is an event-driven consumer.
```mermaid
flowchart LR
 Security --> Events
 Events --> Publisher
 Publisher --> Quota
 Publisher --> Broker
 Broker --> Worker
 Worker --> Store
 Worker -. errors .-> Recovery
 Security --> Reports
 Reports --> Redis
 Quota --> Redis
 Reports --> PostgreSQL
 Store --> PostgreSQL
 Recovery --> Broker
```
## Future scaling
Vertical scaling adds CPU or memory to a node. Horizontal scaling adds stateless instances behind a load balancer with readiness probes. Split workers when HTTP and consumer load diverge. Add partitions with a key migration plan to preserve ordering. Read replicas can reduce query load at the cost of staler reads. Preaggregate high-volume counts using a transaction tied to successful insertion.

CAP applies during network partitions. For a future replicated Kafka cluster require a leader and sufficient in-sync replicas, sacrificing write availability when quorum is lost. Here the single broker and database are single points of failure. Target three brokers, replication factor three and minimum two in-sync replicas. Test failover, point-in-time recovery, retention budgets and Redis outages before publishing availability commitments.

## Browser and gateway
The UI treats a 202 as an acknowledgment and leaves reconciliation to explicit reads. Account ownership never comes from browser filter parameters. Separate read hooks cancel stale requests. Client-generated IDs survive replay within a draft. A reload discards drafts and credentials. Stateless static gateways can be replicated behind a load balancer, but their per-IP throttles are instance-local. The Redis ingestion quota is shared. A future distributed edge limiter would handle multiple ingress instances.
