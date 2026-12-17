# Streaming
Publisher sends UTF-8 JSON strings to events.v1 keyed by account. The broker preserves partition order. A hot account can dominate one partition. Three group members can work simultaneously. More replicas of the app share the same group. A new group starts at the earliest retained offset. Use a new topic version for incompatible schema changes.
```mermaid
sequenceDiagram
 Client->>Events: POST facts
 Events->>Kafka: keyed sends
 Kafka-->>Events: acknowledgments
 Events-->>Client: 202 IDs
 Kafka->>Worker: poll record
 Worker->>Postgres: insert if absent
 Worker->>Kafka: commit offset after success
```
## Reliability
Producer idempotence covers retries within a producer session. Client retries require the same account and UUID. The first committed row wins even when the second payload differs. A crash between SQL commit and offset commit causes replay. This gives at-least-once processing with an idempotent effect, without distributed transactions.

Recovery retries retryable exceptions three times one second apart, blocking the affected partition. Exhausted records go to events.v1.DLT on the same partition. Failed DLT publication propagates to the container. Inspect exception headers privately, repair the underlying cause, then replay reviewed JSON with the original key and ID to events.v1. Validate the stored row before closing the incident. Monitor retention and back up quarantined data. Never blindly replay malformed records.
