# PulseStream technical audit

Audited on 2026-12-17 from baseline `29e2fa1`. Scope includes the application, tests, V1 migration, Maven and Docker builds, Compose, CI, monitoring, scripts, documentation and all 11 baseline commits. This report separates the original audit from subsequent [GitHub Actions verification](TESTING.md).

## Findings and changes

| Priority | Evidence | Resolution |
|---|---|---|
| High | The installed spring-kafka 3.3.15 recoverer uses a `-dlt` suffix (checked with javap). Recovery provisioned `.DLT`, and Compose disables automatic topic creation. The original test checked only partition counts and the declared name. | `988f80c` selects the provisioned topic and original partition explicitly. A mocked failed send verifies routing, preservation of key and value, and exception propagation. The subsequent Ubuntu suite also exercised malformed-message routing against Kafka. |
| High | The old size checks ran after JSON binding. Large HTTP bodies could be materialized before field or batch validation. | `d419523` caps MVC bodies before conversion, including streams without Content-Length. Authentication gets 8 KiB and event endpoints 2 MiB. This deliberately buffers up to the cap per concurrent request. The independent 16 KiB encoded fact limit remains. |
| Medium | JWT validation did not explicitly require expiry and a canonical UUID subject. Controllers assumed a valid UUID. Registration accepted whitespace-only passwords. | `d419523` requires both claims, rejects blank passwords and permits internal ERROR dispatch so security does not replace the original error status. Existing all-whitespace passwords would require an administrative reset. This check does not imply unsigned tokens were accepted. |
| Medium | PostgreSQL [jsonb rejects NUL](https://www.postgresql.org/docs/16/datatype-json.html). Such events could receive 202 before the database rejected them. | `d419523` checks nested JSON strings and keys before quota or publication. Other database errors are still asynchronous. |
| Medium | CI built an image but did not start the deployment. The demo printed filtered results without checking the ID. | CI now starts the stack and runs the demo. The demo asserts filtered history. Docker tests cover malformed record routing, quota rejection and cache keys. |
| Low | The LLD linked Reports to Store. The sequence diagram skipped publication and quota handling. The API description implied every rejected batch consumed quota. | Updated the class, component and sequence diagrams and HTTP contract. Removed unnecessary Redis repository scanning. |

## Persistence review

V1 is the only migration and was left unchanged. Flyway manages schema creation. Hibernate validation covers the mapped Account entity. Events use JDBC, so Hibernate does not validate that table. The account UUID primary key, unique lowercase email, non-null hash and event owner foreign key match the code. Default foreign key behavior prevents deleting an account with events. Kind is constrained to 1–64 allowed characters. Both timestamps are required. JSONB must be an object. The API checks client time, while the database has no corresponding time-range constraint.

The composite (owner,id) primary key scopes uniqueness per account and supports the insert conflict target. The timeline and by_kind indexes match equality predicates and descending timestamp/ID order. Reports uses bound parameters. The optional filter adds a fixed SQL fragment. Grouping all historical rows per owner still costs work on cache misses. Offset pages may shift across writes. The Ubuntu integration suite starts from an empty PostgreSQL database. Representative query plans, concurrency measurements and backup restoration remain outside its scope.

## Delivery and recovery

Publisher encodes the entire validated batch before quota, keys by authenticated owner, and waits for all send futures. A 202 confirms Kafka acknowledgment only. Producer idempotence and acks=all do not make batches atomic. A 503 can follow partial publication. Reuse client UUIDs on retry. Compose has one broker and replication factor one.

Worker uses group pulse-store-v1, three listener threads, record acknowledgment, disabled auto-commit and earliest reset when no usable offset exists. SQL and offset commits are separate. Reprocessing after an insert is safe for the same owner and ID. The first committed payload wins silently. Retryable failures have three one-second retries before recovery. A prolonged database outage can send otherwise valid records to the DLT. Recovery can advance past a record without persisting it. DLT replay requires manual review and can duplicate deliveries. No exactly-once or lossless delivery claim is justified. See [Spring Kafka error handling](https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html).

## Security and operational limits

- Security uses stateless bearer authentication, PBKDF2 password hashes and HS256 with an externally supplied 32-byte key. See [Spring Security JWT validation](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html). Ownership comes from the authenticated subject. There are no administrative roles or token revocation. A valid token is not checked against the account table on each read.
- Registration conflict reveals email existence. Public authentication has no throttling and unknown-account login skips password hashing. Ingestion quotas do not protect authentication or reads. Require edge controls before exposure. Health, metrics and Swagger are public on the loopback-bound app port.
- Counts use an owner-specific ten-second cache with SQL fallback. Redis Lua increments attempted batch size atomically and sets expiry on first increment. More than 600 in the window rejects the request. Redis errors fail ingestion closed. Fixed windows permit boundary bursts. Redis resets can reset quotas.
- Local Compose uses the database bootstrap user for the application. Separate runtime and migration privileges before deployment. Kafka and Redis rely on private network trust. Worker trusts the envelope owner. Restrict broker writers, protect DLT headers and review framework error logging for sensitive data. Do not use real personal data in this demo.
- The single JVM couples worker and HTTP capacity. A health response alone does not verify consumer progress. No retention policy specific to this application, lag alerts, load tests or failover evidence. No dependency advisory or image vulnerability scan was performed.

## Audit evidence before the first CI run

- Corretto 21.0.13 and Maven 3.9.11. The audit build `mvn -o clean verify` produced the executable JAR. Surefire discovered 15 tests, 13 passed, 2 skipped, zero failures and zero errors. The focused RecoveryTest run also passed both tests. Its simulated failed send intentionally logs an exception.
- The default suite exercised token issuance and rejection, blank credentials, oversized auth requests, liveness, correlation IDs, OpenAPI, metrics, anonymous rejection, nested validation, ID preservation, fact size and NUL rejection, serialization, recovery routing, pagination bounds, cache hit/fallback and quota decisions. Mocked Redis and Kafka tests cannot verify Lua execution, network behavior or broker offsets.
- `3650ff2` added two opt-in PipelineTest methods. The original audit build omitted the integration flag. GitHub Actions subsequently executed both tests on Ubuntu.
- PowerShell parser accepted both scripts. The demo passed against simulated HTTP responses. Python parsed Compose, workflow, monitoring YAML and the four-panel dashboard JSON. Syntax checks do not validate Compose semantics, GitHub Actions execution, PromQL or Mermaid rendering. Compared diagram relationships against code and configuration manually.
- Reviewed reachable Git names and patches for credential files, private keys, common access-token formats, long encoded values and secret assignments. No apparent live credential was found. Matches included test-only zero key material and dummy passwords, environment placeholders and generated values. The root .env is ignored. Pattern checks cannot prove absence of every secret or cover unreachable objects and external clones.

## Follow-up verification

[GitHub Actions results](TESTING.md) record Maven and Compose outcomes independently. Remaining production risks include single-node availability, manual dead-letter replay, lack of load and failover measurements, and the operational controls described above.

## Full-stack extension · 2026-12-18

The console uses the existing account, event and analytics contracts. No Java source, migration, topic, consumer group or cache policy changed. The new Nginx gateway forwards only the API prefix and aggregate health route. Its rate limit is per peer. Loopback access to backend ports bypasses it and must stay private.

[Run 50133512767](https://github.com/sheranii/PulseStream/actions/runs/50133512767) passed the Maven, frontend build and HTTP smoke stages. Playwright caught missing bearer credentials on event reads with query parameters. Commit `ee5a081` corrected the path check and added regression cases for filtered reads and unrelated origins. The targeted session suite passed both tests.

A separate Chrome check against the compiled console visited the overview, guide, login, registration and protected dashboard at 320, 390, 768 and 1366 CSS pixels. All 20 visits fit the viewport horizontally. The protected dashboard redirected to sign-in at every width. This check does not establish screen-reader compatibility or cover every workspace layout.

No public service has been deployed. See [release gates](DEPLOYMENT.md) for network boundaries, credential rotation, database permissions and capacity requirements.

### Verified release candidate

[Run 50136206312](https://github.com/sheranii/PulseStream/actions/runs/50136206312) passed the automated checks in [TESTING.md](TESTING.md). The gateway denied the Prometheus path, authenticated browser reads succeeded, and the repeated UUID produced one stored fact. The console labels sampled time buckets separately from account totals. A single Chromium workflow does not cover all browsers, every failure mode or production throughput. No external deployment, HTTPS or disaster recovery test was performed.

## Development history

See [AI-assisted development attribution and commit mapping](AUTHORSHIP.md) for the original revisions referenced by historical verification records.
