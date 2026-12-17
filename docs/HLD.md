# Architecture
```mermaid
flowchart LR
 Client --> API
 API --> Redis
 API --> Kafka
 Kafka --> Worker
 Worker --> PostgreSQL
 API --> PostgreSQL
 Prometheus --> API
 Grafana --> Prometheus
```
API and worker share one JVM. This simplifies local operation but couples scaling and failure domains.
