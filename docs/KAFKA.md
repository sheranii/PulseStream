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
