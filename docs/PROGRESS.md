# Delivery log

Each implementation hash is recorded in the following commit.

## 1 chore: bootstrap Maven service and container build
Actuator liveness checks JVM health. Non-root container uses a multi-stage build. Database wiring follows.

Changed .dockerignore, .gitignore, Dockerfile, README.md, compose.yaml, docs/PROGRESS.md, docs/phases/1.md, pom.xml, src/main/java/io/pulse/Pulse.java, src/main/resources/application.properties, src/test/java/io/pulse/HealthTest.java

Maven package passed. [INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
Implementation 49de6fc

## 2 feat: define tenant scoped PostgreSQL schema
Flyway versions the schema. Composite keys isolate client identifiers by account. Query plans still need production data.

Changed compose.yaml, docs/DATABASE.md, docs/HLD.md, docs/LLD.md, docs/PROGRESS.md, docs/REQUIREMENTS.md, docs/phases/2.md, pom.xml, src/main/resources/application.properties, src/main/resources/db/migration/V1__schema.sql, src/test/java/io/pulse/HealthTest.java

Maven package passed. [INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
Implementation 9ebec2f

## 3 feat: secure account APIs with short lived bearer tokens
PBKDF2 protects passwords at rest. Signed tokens avoid session state. Login throttling and key rotation remain operational work.

Changed compose.yaml, docs/PROGRESS.md, docs/SECURITY.md, docs/phases/3.md, pom.xml, src/main/java/io/pulse/Auth.java, src/main/java/io/pulse/Errors.java, src/main/java/io/pulse/Security.java, src/test/java/io/pulse/AuthTest.java, src/test/java/io/pulse/HealthTest.java

Maven package passed. [INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
Implementation e08df69

## 4 feat: publish validated single and batch events
The API validates before sending and waits for broker acknowledgments. A failed batch can partially publish. Consumer wiring follows.

Changed docs/API.md, docs/PROGRESS.md, docs/phases/4.md, pom.xml, src/main/java/io/pulse/Events.java, src/main/java/io/pulse/Publisher.java, src/main/resources/application.properties, src/test/java/io/pulse/EventsTest.java

Maven package passed. [INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
Implementation d48d919

## 5 feat: consume partitioned events into PostgreSQL
Kafka groups divide three partitions. JDBC persists facts independently of HTTP threads. Broker failure recovery comes next.

Changed compose.yaml, docs/KAFKA.md, docs/PROGRESS.md, docs/phases/5.md, src/main/java/io/pulse/Store.java, src/main/java/io/pulse/Worker.java, src/main/resources/application.properties, src/test/java/io/pulse/HealthTest.java, src/test/java/io/pulse/WorkerTest.java

Maven package passed. [INFO] Tests run: 5, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
Implementation 4136af7

## 6 feat: retry transient failures and quarantine dead letters
Fixed backoff bounds retries. Conflict-safe inserts provide idempotent storage. Replay requires operator review.

Changed docs/KAFKA.md, docs/PROGRESS.md, docs/phases/6.md, src/main/java/io/pulse/Recovery.java, src/test/java/io/pulse/RecoveryTest.java

Maven package passed. [INFO] Tests run: 6, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
Implementation 46f3b22

## 7 feat: add filtered history cached counts and atomic quotas
Indexed queries bound result size. Cache counts for ten seconds. Redis Lua prevents races between quota checks and expiry. Benchmarking remains open.

Changed compose.yaml, docs/API.md, docs/PROGRESS.md, docs/phases/7.md, pom.xml, src/main/java/io/pulse/Publisher.java, src/main/java/io/pulse/Quota.java, src/main/java/io/pulse/Reports.java, src/main/resources/application.properties, src/test/java/io/pulse/HealthTest.java, src/test/java/io/pulse/ReportsTest.java, src/test/java/io/pulse/WorkerTest.java

Maven package passed. [INFO] Tests run: 7, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
Implementation 8994d7b

## 8 feat: expose correlated logs and provision metrics dashboard
Structured console logs use request IDs. Prometheus scrapes Actuator locally. Dashboard rendering needs Docker.

Changed compose.yaml, docs/PROGRESS.md, docs/SECURITY.md, docs/phases/8.md, ops/dashboards/pulse.json, ops/prometheus.yml, ops/provisioning/dashboards/provider.yml, ops/provisioning/datasources/source.yml, pom.xml, src/main/java/io/pulse/Correlation.java, src/main/java/io/pulse/Security.java, src/main/resources/application.properties, src/test/java/io/pulse/HealthTest.java

Maven package passed. [INFO] Tests run: 7, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
Implementation 7151c84

## 9 test: exercise authenticated pipeline in container CI
Testcontainers isolates PostgreSQL, Redis and Kafka. CI enables integration explicitly. Local Maven runs skip PipelineTest without the integration flag.

Changed .github/workflows/ci.yml, docs/PROGRESS.md, docs/TESTING.md, docs/phases/9.md, pom.xml, src/test/java/io/pulse/PipelineTest.java

Maven package passed. [INFO] Tests run: 8, Failures: 0, Errors: 0, Skipped: 1 Docker verification pending.
Implementation 22dec4c

## 10 docs: deliver demo workflow and verified API reference
The demo resends one UUID to explain idempotency. Clean verification includes API documentation and metrics checks. Docker startup, dashboards and integration remain unverified.

Changed README.md, compose.yaml, docs/API.md, docs/DEPLOYMENT.md, docs/INTERVIEW_PREP.md, docs/PROGRESS.md, docs/SYSTEM_DESIGN.md, docs/decisions/001-storage.md, docs/decisions/002-runtime.md, docs/phases/10.md, scripts/demo.ps1, scripts/start.ps1, src/main/java/io/pulse/ApiDocs.java, src/main/java/io/pulse/Events.java, src/main/java/io/pulse/Publisher.java, src/main/java/io/pulse/Reports.java, src/main/java/io/pulse/Security.java, src/test/java/io/pulse/HealthTest.java, src/test/java/io/pulse/WorkerTest.java

Maven package passed. [INFO] Tests run: 8, Failures: 0, Errors: 0, Skipped: 1 Docker verification pending.
Implementation becf301

## Original phase verification
Java 21 and Maven 3.9.11 clean verify succeeded. Seven tests passed and PipelineTest was skipped. Both PowerShell scripts parsed without errors. YAML and dashboard JSON parsed. No Docker CLI or engine was available. Live database migration, Kafka delivery and recovery, Redis quotas, the demo, image builds and dashboard rendering remain pending. No remote was configured, so GitHub Actions has not run.

## Technical audit

See [PROJECT_AUDIT.md](PROJECT_AUDIT.md) for fixes d419523, 988f80c and 3650ff2. Clean verification passed 13 tests with both Docker methods skipped. Live deployment remains pending.
