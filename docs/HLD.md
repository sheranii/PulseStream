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

## Full-stack request paths

```mermaid
flowchart LR
 Browser[React console] --> Gateway[Nginx]
 Gateway -->|API and aggregate health| Spring
 Spring --> Redis
 Spring --> Kafka
 Kafka --> Worker
 Worker --> PostgreSQL
 Spring --> PostgreSQL
 Monitoring[Prometheus] --> Spring
 Grafana --> Monitoring
```

The gateway serves compiled static assets. The API and listener share one Java process. Monitoring stays outside the browser proxy.
