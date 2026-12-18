# PulseStream

[![CI build status](https://github.com/sheranii/PulseStream/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sheranii/PulseStream/actions/workflows/ci.yml)

PulseStream is a full-stack console for submitting JSON events, inspecting stored payloads and comparing account-level activity. Replay a request with the same ID to see how the database prevents duplicate counts.

**React · TypeScript · Java 21 · Spring Boot · Apache Kafka · PostgreSQL · Redis**

[Console architecture](docs/FRONTEND_LLD.md) · [API guide](docs/API.md) · [Verification](docs/TESTING.md) · [Deployment](docs/DEPLOYMENT.md)

![Account dashboard with persisted events](docs/screenshots/dashboard.png)

[Overview](docs/screenshots/overview.png) · [Event explorer](docs/screenshots/explorer.png) · [Simulator](docs/screenshots/simulator.png) · [Dark analytics](docs/screenshots/analytics-dark.png) · [Mobile](docs/screenshots/analytics-mobile.png)

Screenshots come from [Chromium on Ubuntu](https://github.com/sheranii/PulseStream/actions/runs/50136206312) using a disposable account and events submitted through the console. **Public deployment is pending.** No live URL has been verified. See the [hosting decision and release gates](docs/DEPLOYMENT.md#public-release-gates).

## How an event moves through the system

1. The REST API authenticates the caller, validates the batch and checks the account's Redis quota.
2. Kafka acknowledges the submitted records before the API returns HTTP 202. The consumer writes each event to PostgreSQL under a unique account and event ID pair.
3. Clients query filtered history and counts. Counts can lag behind ingestion by the consumer delay plus a ten-second cache lifetime.

The [architecture](docs/HLD.md), [schema](docs/DATABASE.md) and [delivery guarantees](docs/KAFKA.md) explain the consistency and recovery trade-offs.

## Continuous integration

GitHub Actions on Ubuntu is the official integration testing environment. The [Verify workflow](.github/workflows/ci.yml) checks the frontend with Vitest and TypeScript, runs Maven tests against PostgreSQL, Kafka and Redis through Testcontainers, then exercises the packaged stack over HTTP and in Chromium.

[Verification results](docs/TESTING.md) distinguish integration tests from deployment checks. The badge tracks the entire workflow on `main`.

## Run the demo

With Docker Compose v2 and PowerShell, run these commands from the repository root.

```powershell
./scripts/start.ps1
./scripts/demo.ps1
```

Open the [console](http://localhost:8081) to register a separate account and explore the simulator. The startup script generates an ignored `.env` if needed. The demo creates an account and submits three records with two unique IDs. It checks for one `page.view`, one `button.click` and a matching history row. Stop with `docker compose down`. Named volumes retain the data.

Open [Swagger UI](http://localhost:8080/swagger-ui.html), [health](http://localhost:8080/actuator/health), [Prometheus](http://localhost:9090) or [Grafana](http://localhost:3000). See [deployment](docs/DEPLOYMENT.md) for Bash instructions and [security](docs/SECURITY.md) before exposing any service.

## Frontend development

Use Node 24. Run `npm ci`, `npm test` and `npm run build` inside [frontend](frontend/). For interactive development use `npm run dev` with a running backend. See [frontend setup](docs/FRONTEND.md) for proxy configuration and [UI design](docs/UI_DESIGN.md) for responsive behavior.

## Engineering notes

- [Requirements](docs/REQUIREMENTS.md) · [API examples](docs/API.md) · [Class diagram](docs/LLD.md)
- [Design trade-offs](docs/SYSTEM_DESIGN.md) · [Architecture decisions](docs/decisions/) · [Technical audit](docs/PROJECT_AUDIT.md)
- [Implementation history](docs/PROGRESS.md) · [Design questions](docs/INTERVIEW_PREP.md)

## Development history

See [AI-assisted development attribution and commit mapping](docs/AUTHORSHIP.md) for the original revisions referenced by historical verification records.
