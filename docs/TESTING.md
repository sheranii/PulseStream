# Verification
Run `mvn clean verify` with Java 21. JUnit and Mockito cover hashing and token decoding, web authorization and liveness, nested constraints, IDs, JSON round trip, partition alignment and paging bounds. The Boot test replaces persistence collaborators and disables broker startup.

With Docker running, use `mvn "-Dintegration=true" clean verify`. PipelineTest starts three containers and uses MockMvc to check signup, login, duplicate delivery, counts and tenant isolation. It waits for the last same-key record before checking totals. GitHub Actions requires this suite and builds the image. Check Surefire XML for skips.

Additional drills on disposable infrastructure: stop Redis and confirm ingestion returns 503. Submit malformed JSON directly to Kafka and inspect events.v1.DLT. Restore services, replay a known ID and verify one row. Verify Prometheus target health and Grafana time series. These drills are manual.
