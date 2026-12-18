# Verification

## Public deployment acceptance · pending

No external HTTPS test has run. From outside the hosting network, verify the certificate and console, confirm the same-origin health route and a protected API returning 401 without credentials, and check that metrics, dashboards and direct infrastructure ports are inaccessible. On an authorized disposable test account run the existing Chromium suite with PULSE_URL set to the HTTPS origin. Confirm account isolation separately. Record the tested commit, URLs, UTC timestamp and results before publishing links.

GitHub Actions on GitHub-hosted Ubuntu runners (`ubuntu-latest`) is the official integration testing environment. The [Verify workflow](../.github/workflows/ci.yml) runs on pushes and pull requests with Temurin 21. The README badge reflects the complete workflow on `main`.

## Full-stack verification

[Run 50135197813](https://github.com/sheranii/PulseStream/actions/runs/50135197813) passed the complete browser journey after the query authorization fix and explicit registration checks. [Run 50136206312](https://github.com/sheranii/PulseStream/actions/runs/50136206312) at `33c232c` also checks phone navigation and refreshes history inside the simulator.

| Stage | Verified result |
|---|---|
| npm audit | No known vulnerabilities reported for the lockfile at run time |
| Vitest | 8 passed |
| TypeScript and Vite | Production build passed |
| Maven | 15 passed including two Testcontainers tests, zero skips |
| Docker Compose | Gateway and packaged backend started, HTTP demo passed |
| Chromium | One end-to-end scenario passed, six screenshots archived |

The scenario includes one deliberate incorrect password and an accelerated browser clock. It verifies client expiry behavior. Signed token validation is covered separately in Java. See [CI design](CI.md).

## Backend baseline before the console

| Commit and run | Maven suite | Compose and HTTP smoke test | Workflow |
|---|---|---|---|
| [a5bc111](https://github.com/sheranii/PulseStream/actions/runs/50124301650) | 15 passed, 0 skipped | Kafka exited during startup before HTTP checks | Failed |
| [7891de2](https://github.com/sheranii/PulseStream/actions/runs/50128019225) | 15 passed, 0 skipped, 0 failures or errors | Stack started, health and demo assertions passed | Passed |

The initial failure log identified the broker exit without a root-cause trace. Commit `7891de2` mounts the broker volume at `/var/lib/kafka/data`, the directory prepared for the non-root user in the [Apache Kafka 3.9.1 image](https://github.com/apache/kafka/blob/3.9.1/docker/jvm/Dockerfile#L66-L85). The workflow also reports container status and broker logs on failure.

## Backend verification stages

1. **Maven** compiles the application, runs JUnit and Mockito tests, and packages the executable JAR. The default suite covers authentication, request validation, event serialization, recovery routing, cache fallback, quota boundaries, pagination, health, OpenAPI and metrics.
2. **Testcontainers** runs within Maven when `integration=true`. [PipelineTest](../src/test/java/io/pulse/PipelineTest.java) uses MockMvc with PostgreSQL, Redis and Kafka. One test checks registration, login, duplicate delivery, filtered history, counts, account isolation, Redis key lifetimes and quota rejection. The other sends malformed JSON and checks its key, value and partition on the dead-letter topic.
3. **Compose** validates configuration, builds the application image and starts the stack. The runner polls Actuator health and invokes [demo.ps1](../scripts/demo.ps1) over HTTP. The demo checks counts and a filtered event ID after submitting a duplicate.

## Reproduction

Use JDK 21 and Maven 3.9. The second command requires a Docker engine.

```sh
mvn clean verify
mvn "-Dintegration=true" clean verify
```

The first command excludes the two container tests. For the full suite, confirm both PipelineTest methods ran in the Maven summary or `target/surefire-reports`. To reproduce the packaged HTTP check, follow [deployment](DEPLOYMENT.md) and run `./scripts/demo.ps1` in PowerShell.

## Additional checks before production

- Measure query plans and latency with representative event volumes. Validate offset recovery across restarts and failed dead-letter publication.
- Exercise Redis and broker outages on disposable infrastructure. Verify the SQL fallback, ingestion failure responses and duplicate-safe replay.
- Check Prometheus scrape targets and Grafana panels. An HTTP health response alone cannot establish dashboard correctness or consumer progress.
- Review [security controls](SECURITY.md) and the [single-node deployment limits](SYSTEM_DESIGN.md).

## Browser verification
See the [pipeline](CI.md). From frontend run `npm ci`, `npm test` and `npm run build`. With Compose running, install Chromium via `npx playwright install chromium` and run `npm run e2e`. The browser test creates a disposable account and checks the redirect, invalid login, successful login, JSON validation, single and batch submission, duplicate-safe history, exact filtering, counts, aggregate health, theme, mobile overflow and session expiry. PULSE_URL optionally points to an authorized test deployment. Do not run against production data.

## Development history

See [AI-assisted development attribution and commit mapping](AUTHORSHIP.md) for the original revisions referenced by historical verification records.
