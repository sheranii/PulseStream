# PulseStream technical audit

Audited on 2026-12-17 from baseline `29e2fa1`. Scope includes the application, tests, V1 migration, Maven and Docker builds, Compose, CI, monitoring, scripts, documentation and all 11 baseline commits. This is a local code review and test report. Docker and remote CI have not been verified.

## Findings and changes

| Priority | Evidence | Resolution |
|---|---|---|
| High | The installed spring-kafka 3.3.15 recoverer uses a `-dlt` suffix (checked with javap). Recovery provisioned `.DLT`, and Compose disables automatic topic creation. The original test checked only partition counts and the declared name. | `988f80c` selects the provisioned topic and original partition explicitly. A mocked failed send verifies routing, preservation of key and value, and exception propagation. Live broker behavior remains pending. |
| High | The old size checks ran after JSON binding. Large HTTP bodies could be materialized before field or batch validation. | `d419523` caps MVC bodies before conversion, including streams without Content-Length. Authentication gets 8 KiB and event endpoints 2 MiB. This deliberately buffers up to the cap per concurrent request. The independent 16 KiB encoded fact limit remains. |
| Medium | JWT validation did not explicitly require expiry and a canonical UUID subject. Controllers assumed a valid UUID. Registration accepted whitespace-only passwords. | `d419523` requires both claims, rejects blank passwords and permits internal ERROR dispatch so security does not replace the original error status. Existing all-whitespace passwords would require an administrative reset. This check does not imply unsigned tokens were accepted. |
| Medium | PostgreSQL [jsonb rejects NUL](https://www.postgresql.org/docs/16/datatype-json.html). Such events could receive 202 before the database rejected them. | `d419523` checks nested JSON strings and keys before quota or publication. Other database errors are still asynchronous. |
| Medium | CI built an image but did not start the deployment. The demo printed filtered results without checking the ID. | CI now starts the stack and runs the demo. The demo asserts filtered history. Docker tests cover malformed record routing, quota rejection and cache keys. |
| Low | The LLD linked Reports to Store. The sequence diagram skipped publication and quota handling. The API description implied every rejected batch consumed quota. | Updated the class, component and sequence diagrams and HTTP contract. Removed unnecessary Redis repository scanning. |

## Persistence review

V1 is the only migration and was left unchanged. Flyway manages schema creation. Hibernate validation covers the mapped Account entity. Events use JDBC, so Hibernate does not validate that table. The account UUID primary key, unique lowercase email, non-null hash and event owner foreign key match the code. Default foreign key behavior prevents deleting an account with events. Kind is constrained to 1–64 allowed characters. Both timestamps are required. JSONB must be an object. The API checks client time, while the database has no corresponding time-range constraint.

The composite (owner,id) primary key scopes uniqueness per account and supports the insert conflict target. The timeline and by_kind indexes match equality predicates and descending timestamp/ID order. Reports uses bound parameters. The optional filter adds a fixed SQL fragment. Grouping all historical rows per owner still costs work on cache misses. Offset pages may shift across writes. No live migrations, query plans, concurrency measurements or backup restoration were performed.

## Delivery and recovery

Publisher encodes the entire validated batch before quota, keys by authenticated owner, and waits for all send futures. A 202 confirms Kafka acknowledgment only. Producer idempotence and acks=all do not make batches atomic. A 503 can follow partial publication. Reuse client UUIDs on retry. Compose has one broker and replication factor one.

Worker uses group pulse-store-v1, three listener threads, record acknowledgment, disabled auto-commit and earliest reset when no usable offset exists. SQL and offset commits are separate. Reprocessing after an insert is safe for the same owner and ID. The first committed payload wins silently. Retryable failures have three one-second retries before recovery. A prolonged database outage can send otherwise valid records to the DLT. Recovery can advance past a record without persisting it. DLT replay requires manual review and can duplicate deliveries. No exactly-once or lossless delivery claim is justified. See [Spring Kafka error handling](https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html).

## Security and operational limits

- Security uses stateless bearer authentication, PBKDF2 password hashes and HS256 with an externally supplied 32-byte key. See [Spring Security JWT validation](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html). Ownership comes from the authenticated subject. There are no administrative roles or token revocation. A valid token is not checked against the account table on each read.
- Registration conflict reveals email existence. Public authentication has no throttling and unknown-account login skips password hashing. Ingestion quotas do not protect authentication or reads. Require edge controls before exposure. Health, metrics and Swagger are public on the loopback-bound app port.
- Counts use an owner-specific ten-second cache with SQL fallback. Redis Lua increments attempted batch size atomically and sets expiry on first increment. More than 600 in the window rejects the request. Redis errors fail ingestion closed. Fixed windows permit boundary bursts. Redis resets can reset quotas.
- Local Compose uses the database bootstrap user for the application. Separate runtime and migration privileges before deployment. Kafka and Redis rely on private network trust. Worker trusts the envelope owner. Restrict broker writers, protect DLT headers and review framework error logging for sensitive data. Do not use real personal data in this demo.
- The single JVM couples worker and HTTP capacity. A health response alone does not verify consumer progress. No retention policy specific to this application, lag alerts, load tests or failover evidence. No dependency advisory or image vulnerability scan was performed.

## Verification evidence

- Windows, Corretto 21.0.13 and Maven 3.9.11 using cached dependencies. Final `mvn -o clean verify` produced the executable JAR. Surefire discovered 15 tests, 13 passed, 2 skipped, zero failures and zero errors. The focused RecoveryTest run also passed both tests. Its simulated failed send intentionally logs an exception.
- Local tests exercised token issuance and rejection, blank credentials, oversized auth requests, liveness, correlation IDs, OpenAPI, metrics, anonymous rejection, nested validation, ID preservation, fact size and NUL rejection, serialization, recovery routing, pagination bounds, cache hit/fallback and quota decisions. Mocked Redis and Kafka tests cannot verify Lua execution, network behavior or broker offsets.
- `3650ff2` prepares two opt-in PipelineTest methods. Both compiled and were skipped because the integration flag was off. Neither Docker CLI nor the Windows Docker engine pipe was available. No remote was configured. GitHub Actions, Compose startup, image builds, actual migrations, broker delivery, retries, DLT publication, quota expiry, cache isolation, live HTTP and dashboard rendering remain unverified.
- PowerShell parser accepted both scripts. The demo passed against simulated HTTP responses. Python parsed Compose, workflow, monitoring YAML and the four-panel dashboard JSON. Syntax checks do not validate Compose semantics, GitHub Actions execution, PromQL or Mermaid rendering. Compared diagram relationships against code and configuration manually.
- Reviewed reachable Git names and patches for credential files, private keys, common access-token formats, long encoded values and secret assignments. No apparent live credential was found. Matches included test-only zero key material and dummy passwords, environment placeholders and generated values. The root .env is ignored. Pattern checks cannot prove absence of every secret or cover unreachable objects and external clones.

## Next verification gate

Follow [TESTING.md](TESTING.md) with Docker. Require both integration methods to execute, then check the packaged HTTP path and monitoring. Exercise restart, replay, Redis outage, broker outage and failed DLT delivery before relying on recovery. The historical phase results in [PROGRESS.md](PROGRESS.md) describe the earlier checkout.
