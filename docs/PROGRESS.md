# Implementation history

The table records the original Maven checks at each milestone. Counts are per build. The [Ubuntu CI results](TESTING.md) cover the integrated system.

| Phase | Engineering milestone | Commit | Passed | Skipped |
|---|---|---|---:|---:|
| 1 | [Application and health probes](phases/1.md) | `49de6fc` | 1 | 0 |
| 2 | [Account and event schema](phases/2.md) | `9ebec2f` | 1 | 0 |
| 3 | [Token authentication](phases/3.md) | `e08df69` | 2 | 0 |
| 4 | [Single and batch ingestion](phases/4.md) | `d48d919` | 4 | 0 |
| 5 | [Partitioned consumption](phases/5.md) | `4136af7` | 5 | 0 |
| 6 | [Retries and dead letters](phases/6.md) | `46f3b22` | 6 | 0 |
| 7 | [History, counts and quotas](phases/7.md) | `8994d7b` | 7 | 0 |
| 8 | [Observability](phases/8.md) | `7151c84` | 7 | 0 |
| 9 | [Container integration suite](phases/9.md) | `22dec4c` | 7 | 1 |
| 10 | [API and deployment verification](phases/10.md) | `becf301` | 7 | 1 |

All ten recorded builds had zero failures and errors. The last two excluded the opt-in integration test. Commit `29e2fa1` recorded the original verification scope.

## Audit and integration milestones

- `d419523` strengthened JWT validation and bounded request bodies. `988f80c` aligned the recovery destination with the provisioned dead-letter topic.
- `3650ff2` expanded cache, quota and integration tests. The [audit](PROJECT_AUDIT.md) at `a5bc111` recorded 13 passed and two skipped without the integration flag.
- [Ubuntu run 50124301650](https://github.com/sheranii/PulseStream/actions/runs/50124301650) executed all 15 tests successfully. Kafka exited during the separate Compose step, so the workflow failed.
- `7891de2` moved broker storage to the image's writable data directory and added startup diagnostics. See [CI evidence](TESTING.md) for subsequent results.

## Phase 11 · [establish the typed React console and theme system](phases/11.md)

React Router provides navigation, Axios uses same-origin paths, and Tailwind shares CSS tokens with the theme control. Vite accepts a server-only PULSE_BACKEND override. The shell has no authenticated data yet.

Production build passed. Vitest passed all 1 tests.

Implementation [2cc33c2](https://github.com/sheranii/PulseStream/commit/2cc33c2)

<details><summary>Changed files</summary>

`.gitignore`, `docs/FRONTEND.md`, `docs/phases/11.md`, `frontend/index.html`, `frontend/package-lock.json`, `frontend/package.json`, `frontend/src/Shell.tsx`, `frontend/src/api.ts`, `frontend/src/main.tsx`, `frontend/src/ui.css`, `frontend/src/ui.test.tsx`, `frontend/tsconfig.json`, `frontend/vite.config.ts`

</details>

## Phase 12 · [connect registration and protected routes to Spring Security](phases/12.md)

Memory-only JWT sessions clear on reload, logout, expiry or an authenticated 401. The timer is a UX hint. Spring validates the signature. Tokens remain readable to injected scripts while active.

Production build passed. Vitest passed all 2 tests.

Implementation [1306779](https://github.com/sheranii/PulseStream/commit/1306779)

<details><summary>Changed files</summary>

`docs/PROGRESS.md`, `docs/SECURITY.md`, `docs/phases/12.md`, `frontend/src/Auth.tsx`, `frontend/src/Shell.tsx`, `frontend/src/main.tsx`, `frontend/src/session.test.tsx`, `frontend/src/session.ts`, `frontend/src/ui.css`

</details>

## Phase 13 · [display account counts and recent stored events](phases/13.md)

Recharts shows the eight largest categories. Axios cancels obsolete reads and refreshes counts and history independently. Timestamps record fetch time, not Kafka offsets.

Production build passed. Vitest passed all 3 tests.

Implementation [46b5ae2](https://github.com/sheranii/PulseStream/commit/46b5ae2)

<details><summary>Changed files</summary>

`docs/PROGRESS.md`, `docs/phases/13.md`, `frontend/src/Dashboard.tsx`, `frontend/src/dashboard.test.tsx`, `frontend/src/main.tsx`, `frontend/src/ui.css`

</details>

## Phase 14 · [inspect paginated event history and JSON payloads](phases/14.md)

Server-side exact type filtering and offset pages retain account boundaries. Clipboard writes require a secure context. The API supplies no page count.

Production build passed. Vitest passed all 4 tests.

Implementation [1c76274](https://github.com/sheranii/PulseStream/commit/1c76274)

<details><summary>Changed files</summary>

`docs/API.md`, `docs/PROGRESS.md`, `docs/phases/14.md`, `frontend/src/Explorer.tsx`, `frontend/src/Shell.tsx`, `frontend/src/explorer.test.tsx`, `frontend/src/main.tsx`, `frontend/src/ui.css`, `frontend/vite.config.ts`

</details>

## Phase 15 · [add a JSON event simulator with repeatable client IDs](phases/15.md)

Single and batch drafts preserve their UUIDs. The exchange panel shows the submitted JSON and response without authorization headers. Manual refresh checks eventual persistence. Server validation remains authoritative.

Production build passed. Vitest passed all 5 tests.

Implementation [7824d49](https://github.com/sheranii/PulseStream/commit/7824d49)

<details><summary>Changed files</summary>

`docs/KAFKA.md`, `docs/PROGRESS.md`, `docs/phases/15.md`, `frontend/src/Shell.tsx`, `frontend/src/Simulator.tsx`, `frontend/src/main.tsx`, `frontend/src/simulator.test.tsx`, `frontend/src/ui.css`

</details>

## Phase 16 · [separate account totals from sampled activity and application health](phases/16.md)

Recharts groups only observed UTC dates from the latest 100 rows. Actuator supplies aggregate health. No browser access to Prometheus, Grafana or per-service metrics is needed.

Production build passed. Vitest passed all 6 tests.

Implementation [2f4898d](https://github.com/sheranii/PulseStream/commit/2f4898d)

<details><summary>Changed files</summary>

`docs/PROGRESS.md`, `docs/phases/16.md`, `frontend/src/Analytics.tsx`, `frontend/src/Shell.tsx`, `frontend/src/analytics.test.tsx`, `frontend/src/main.tsx`

</details>

## Phase 17 · [integrate API, architecture and replay guidance into the console](phases/17.md)

The public guide explains endpoint status codes, account ownership and the Kafka write boundary. Plain text diagrams work without a rendering library. GitHub documentation requires repository access.

Production build passed. Vitest passed all 7 tests.

Implementation [6766f03](https://github.com/sheranii/PulseStream/commit/6766f03)

<details><summary>Changed files</summary>

`docs/DATABASE.md`, `docs/FRONTEND_LLD.md`, `docs/HLD.md`, `docs/LLD.md`, `docs/PROGRESS.md`, `docs/phases/17.md`, `frontend/src/Guide.tsx`, `frontend/src/Shell.tsx`, `frontend/src/guide.test.tsx`, `frontend/src/main.tsx`

</details>

## Phase 18 · [split console routes and improve keyboard and small-screen navigation](phases/18.md)

React lazy routes defer chart code until needed. Tailwind utilities and theme variables support keyboard focus, compact tables and text alternatives. Same-origin API requests avoid opening CORS. Browser verification follows in CI.

Production build passed. Vitest passed all 7 tests.

Implementation [fe59ce7](https://github.com/sheranii/PulseStream/commit/fe59ce7)

<details><summary>Changed files</summary>

`docs/PROGRESS.md`, `docs/REQUIREMENTS.md`, `docs/UI_DESIGN.md`, `docs/phases/18.md`, `frontend/src/Analytics.tsx`, `frontend/src/Dashboard.tsx`, `frontend/src/Shell.tsx`, `frontend/src/main.tsx`, `frontend/src/ui.css`

</details>

## Phase 19 · [verify the packaged React console against the Compose pipeline](phases/19.md)

Nginx serves the Vite build and restricts upstream routes. Playwright exercises the real API and captures screenshots. The commit defines the browser gate. Ubuntu execution evidence follows in the release report.

Production build passed. Vitest passed all 7 tests.

Implementation [6335c04](https://github.com/sheranii/PulseStream/commit/6335c04)

<details><summary>Changed files</summary>

`.github/workflows/ci.yml`, `.gitignore`, `compose.yaml`, `docs/CI.md`, `docs/PROGRESS.md`, `docs/SECURITY.md`, `docs/TESTING.md`, `docs/phases/19.md`, `frontend/.dockerignore`, `frontend/Dockerfile`, `frontend/e2e/console.spec.ts`, `frontend/index.html`, `frontend/nginx.conf`, `frontend/playwright.config.ts`, `frontend/src/Analytics.tsx`, `frontend/src/Auth.tsx`, `frontend/src/Dashboard.tsx`, `frontend/src/Explorer.tsx`, `frontend/src/Guide.tsx`, `frontend/src/Shell.tsx`, `frontend/src/Simulator.tsx`, `frontend/src/analytics.test.tsx`, `frontend/src/api.ts`, `frontend/src/dashboard.test.tsx`, `frontend/src/explorer.test.tsx`, `frontend/src/guide.test.tsx`, `frontend/src/main.tsx`, `frontend/src/session.test.tsx`, `frontend/src/session.ts`, `frontend/src/simulator.test.tsx`, `frontend/src/ui.css`, `frontend/src/ui.test.tsx`, `frontend/tsconfig.json`, `frontend/vite.config.ts`

</details>

### Browser verification follow-up

[Run 50133512767](https://github.com/sheranii/PulseStream/actions/runs/50133512767) exposed the missing query-string authorization header. `ee5a081` changed session.ts and its regression tests. Both targeted tests passed. [Run 50134378696](https://github.com/sheranii/PulseStream/actions/runs/50134378696) timed out at the registration transition without identifying the HTTP responses. `e24d0f4` updated console.spec.ts to synchronize routes and assert the 201 and 200 responses explicitly.

## Phase 20 · [Release readiness](phases/20.md)

Compared VM and managed hosting options and documented the proposed HTTPS gateway, persistent storage and database role separation. Reviewed production bundle behavior at four viewport widths in Chrome. The responsive public-page checks passed. Public deployment and external HTTP verification remain blocked by the absence of an authorized host and TLS endpoint.

Changed README.md and the deployment, frontend, interview, system design, audit, testing, phase 20 and progress documents.

Implementation [b504295](https://github.com/sheranii/PulseStream/commit/b504295)

### Release verification

[Run 50135197813](https://github.com/sheranii/PulseStream/actions/runs/50135197813) passed all layers. Screenshot inspection revealed a partially visible phone tab. Commit `33c232c` adjusted ui.css, console.spec.ts and UI_DESIGN.md. [Run 50136206312](https://github.com/sheranii/PulseStream/actions/runs/50136206312) verified the updated layout and simulator refresh. Eight frontend tests, 15 backend tests and the Chromium journey passed. The README and testing report reference the six PNGs under docs/screenshots. No public URL is claimed.

## Live deployment checkpoint · 2026-12-18

Source checkpoint 216c881 matched origin/main. Selected OCI Always Free A1 as the candidate for the unchanged Compose stack. No authorized VM, SSH target, OCI profile or HTTPS hostname was available. GitHub reported zero repository environments, Actions variables and Actions secrets. No resources, billing obligations or production credentials were created. No public endpoints were tested.

### Resume instructions

1. Obtain an existing eligible no-cost VM, an authorized SSH alias or connected deployment identity, and a DNS hostname under operator control. Keep private keys and passwords out of Git and chat.
2. Confirm free quota and ARM64 image support. Apply the [release gates](DEPLOYMENT.md#public-release-gates) before exposure. Configure runtime secrets, restricted database roles, resource limits, TLS, authentication throttling and private monitoring.
3. Deploy the unchanged application and run [external acceptance checks](TESTING.md). Record verified frontend and API URLs only after success.

## Other pending tasks

- Public deployment is paused. Obtain an authorized host and HTTPS endpoint before proceeding. Complete the release gates in DEPLOYMENT.md, including restricted database permissions, secret management and resource limits.
- Verify public URLs and repeat the browser workflow only after deployment is authorized.
- Broader browser accessibility review, load testing, outage recovery drills and monitoring verification remain open.

No critical blocker was observed in the completed Ubuntu run. The checkpoint following 33c232c contains documentation and screenshots only.

## Distributed free-tier feasibility · 2026-12-18

Decision at c46e61c: blocked before provisioning. No provider accounts, billing, secrets, routing or application configuration changed. No public URLs verified. These are advertised allowances, not confirmation of account access or remaining quota.

| Service | Evidence and constraint |
|---|---|
| Vercel | [Hobby](https://vercel.com/docs/plans/hobby) includes 100 GB fast transfer and one million CDN requests. [Terms](https://vercel.com/legal/terms) require age 16+ and personal or noncommercial Hobby use. A static build alone omits the Nginx security boundary. |
| Render | [Free compute](https://render.com/pricing) provides 512 MB. [Free web services](https://render.com/docs/free) share 750 hours per workspace monthly and sleep after 15 minutes without inbound traffic. The co-located Kafka consumer pauses too. |
| Neon | [Free PostgreSQL](https://neon.com/pricing) lists 100 CU-hours and 1 GB storage per project, with idle suspension after five minutes. |
| Upstash | [Free Redis](https://upstash.com/pricing/redis) lists 250 MB, 10 GB monthly bandwidth and 500,000 monthly commands. [Terms](https://upstash.com/trust/terms) require users to be at least 18. Eligibility is a release gate. |
| Aiven | [Free Kafka](https://aiven.io/free-kafka) exists, limited to one per organization, five topics, two partitions per topic and up to three days of retention. Idle shutdown discards topic data. Worker.java and Recovery.java request three partitions each. The current topology does not fit. |

Java 21 with -XX:MaxRAM=512m reported a default maximum heap of 134217728 bytes (128 MiB). This measures JVM sizing only. Application peak memory, native overhead and startup under a hard 512 MB limit remain unverified.

Resume only after confirming provider eligibility and an approved no-cost topology that supports the topic layout and required consumer availability. Request authorized provider connections and confirm quotas before provisioning. Validate JVM startup and peak memory under the target limits. Then enforce same-origin HTTPS routing, authentication throttling, private monitoring, runtime-only secrets, least-privilege database access and authenticated TLS to all managed services. Complete the external checks in TESTING.md before publishing URLs.

## Development history

See [AI-assisted development attribution and commit mapping](AUTHORSHIP.md) for the original revisions referenced by historical verification records.
