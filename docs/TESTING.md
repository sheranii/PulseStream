# Verification
Run `mvn clean verify` with Java 21. JUnit and Mockito cover hashing and token decoding, web authorization and liveness, nested constraints, IDs, JSON round trip, partition alignment and paging bounds. The Boot test replaces persistence collaborators and disables broker startup.

With Docker running, use `mvn "-Dintegration=true" clean verify`. PipelineTest starts three containers and uses MockMvc to check signup, login, duplicate delivery, counts and tenant isolation. It waits for the last same-key record before checking totals. It also checks filtered reads, positive Redis key lifetimes, quota rejection, and a malformed Kafka record reaching the matching DLT partition. GitHub Actions enables the suite, starts Compose, polls health and runs the PowerShell demo on the runner. Check Surefire XML for skips.

## Docker acceptance checklist
1. Run the integration command above. Confirm both PipelineTest methods execute without skips. This suite uses MockMvc and real dependencies.
2. Run scripts/start.ps1 from the repository root. Check docker compose ps, then run scripts/demo.ps1. This exercises HTTP and the packaged app. Expect one view, one click and a filtered row matching the submitted ID.
3. Use a disposable account to repeat a single ID, check duplicate registration (409), incorrect login (401), and history after an app restart. Confirm actual PostgreSQL indexes and inspect EXPLAIN ANALYZE on representative data.
4. On disposable infrastructure stop Redis and confirm ingestion returns 503 while authenticated analytics still reads SQL. Stop the broker and check that an unconfirmed send never yields 202. Restore services, replay a known ID and verify one row. Verify Prometheus target health and Grafana time series. The restart, failure drills, query plans and visual checks are manual.
