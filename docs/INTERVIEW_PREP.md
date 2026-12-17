# Interview guide
Start with the acknowledgment boundary, then describe the crash window and how the key closes it.

| Question | Answer and code location |
|---|---|
| Why Java 21 and Spring Boot? | Records express immutable envelopes with less boilerplate. Pulse starts the embedded HTTP server and dependency injection. A smaller framework could start faster but requires more wiring. |
| What does Maven contribute? | pom.xml inherits Boot dependency management and packages an executable JAR. Gradle offers richer scripting at the cost of another DSL. |
| Why PostgreSQL over a document store? | V1 enforces ownership, uniqueness and typed timestamps alongside flexible JSONB. A document store could ease some schema changes. |
| Why JPA and JDBC? | Accounts uses generated repository methods for simple lookups. Store uses PostgreSQL conflict handling in one round trip. The SQL is vendor-specific. |
| Why Flyway? | Ordered migrations under db/migration make schema changes reviewable. Hibernate validation catches mapping drift without automatically rewriting tables. |
| How do you isolate users? | Security verifies signature, issuer and time claims. Events and Reports derive owner from the signed subject. Session cookies would simplify revocation but require CSRF handling. |
| What if the response is lost? | Retry the same UUID. A generated ID only helps if the caller receives it. Batches lack atomicity. |
| Why Kafka? | Publisher waits for a replicated-log protocol acknowledgment and Worker can replay retained events. A direct SQL insert would have lower operational cost. This demo has one replica. |
| Why no exactly-once claim? | SQL and offsets commit independently. Recovery handles retries and quarantine. Store guarantees one row per owner and ID. |
| What limits parallelism? | Three partitions permit three active consumers per group. Per-account keys preserve order but skew load. |
| How do you protect analytics? | Reports caches counts in Redis for ten seconds. Quota uses atomic Lua increments on writes. Local counters would diverge across replicas. |
| How is the API explored? | Springdoc derives OpenAPI from controller signatures. ApiDocs registers bearer auth for Swagger UI. Generated schemas still need examples for nuanced retry semantics. |
| How would you diagnose latency? | Check Actuator probes and Micrometer request timings, inspect Prometheus rates in Grafana, then correlate ECS logs. Add broker lag alerts before production. |
| Why Docker Compose? | Dockerfile separates compilation and runtime. compose.yaml defines local service discovery and health dependencies. Kubernetes adds scheduling and failover at higher complexity. |
| Why layered tests? | JUnit runs assertions, Mockito substitutes dependencies, and Testcontainers exercises real infrastructure. CI in .github/workflows/ci.yml trades startup cost for fidelity. |
