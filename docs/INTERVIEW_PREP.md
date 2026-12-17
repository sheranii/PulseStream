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

## Frontend and delivery

| Interview question | Answer |
|---|---|
| Why use React with TypeScript? | The shared response model keeps field names consistent across tables and analytics. UI state still models loading, errors and empty data separately. |
| What does Vite do in production? | It builds route chunks. Nginx serves those assets and handles browser navigation fallback for React Router. |
| Why Tailwind, Lucide and a small CSS layer? | Utilities align layouts, icons communicate actions, and shared color tokens keep both themes consistent without a full component framework. |
| Why use Axios interceptors? | One place supplies bearer authentication and clears expired sessions. The server remains responsible for authorization. |
| Why keep the JWT in memory? | It limits persistence after closing or reloading the page. XSS remains a risk while signed in. |
| Why can the dashboard disagree with history? | Kafka processing is asynchronous and Redis caches counts separately. Response time is not an offset or freshness guarantee. |
| How do you avoid misleading Recharts output? | Label sample bounds, aggregate in UTC, omit invented days and use the account summary for total counts. |
| How do you test replay? | The Playwright workflow sends the same UUID twice and follows it with a batch. It checks persisted history and totals after processing. |
| Why use both Vitest and Playwright? | Testing Library and Vitest give fast DOM and pure function feedback. Chromium tests validate the complete user journey through Nginx, Spring and the data services. |
| What separates CI from deployment? | Ubuntu runs use disposable infrastructure. A public release also requires persistent infrastructure, TLS, least privilege and an authorized release target. |
