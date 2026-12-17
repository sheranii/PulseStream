# Streaming
Publisher sends UTF-8 JSON strings to events.v1 keyed by account. The broker preserves partition order. A hot account can dominate one partition. Three group members can work simultaneously. More replicas of the app share the same group. A new group starts at the earliest retained offset. Use a new topic version for incompatible schema changes.
```mermaid
sequenceDiagram
 Client->>Events: POST facts
 Events->>Publisher: validated batch
 Publisher->>Redis: charge account quota
 Publisher->>Kafka: keyed sends
 Kafka-->>Publisher: acknowledgments
 Publisher-->>Events: all sends confirmed
 Events-->>Client: 202 IDs
 Kafka->>Worker: poll record
 alt stored or duplicate
 Worker->>Postgres: insert if absent
 Worker->>Kafka: commit offset after success
 else retries exhausted
 Worker->>Recovery: listener failure
 Recovery->>Kafka: publish to events.v1.DLT
 Kafka-->>Recovery: acknowledge dead letter
 end
```
## Reliability
Producer idempotence covers retries within a producer session. Client retries require the same account and UUID. The first committed row wins even when the second payload differs. A crash between SQL commit and offset commit causes replay. This gives at-least-once processing with an idempotent effect, without distributed transactions.

Recovery retries retryable exceptions three times one second apart, blocking the listener thread and any partitions assigned to it. Some non-retryable failures go directly to recovery. Exhausted records go to events.v1.DLT on the same partition. The recoverer explicitly selects this destination. Successful recovery lets the container progress without a SQL row. Replays can duplicate dead letters. Failed DLT publication propagates to the container. Inspect exception headers privately, repair the underlying cause, then replay reviewed JSON with the original key and ID to events.v1. Validate the stored row before closing the incident. Monitor retention and back up quarantined data. Never blindly replay malformed records.

## Console replay
The simulator generates client UUIDs in a secure browser context. Repeated sends reuse the draft until New IDs or Reset sample is selected. Even an accepted duplicate consumes ingestion quota. Compare returned IDs against history after processing.
