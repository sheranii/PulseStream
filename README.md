# PulseStream

[![CI build status](https://github.com/sheranii/PulseStream/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sheranii/PulseStream/actions/workflows/ci.yml)

PulseStream is a Java 21 and Spring Boot service for collecting events and querying account-level activity. Clients can retry a submission with the same event ID without inflating the stored count.

## How an event moves through the system

1. The REST API authenticates the caller, validates the batch and checks the account's Redis quota.
2. Kafka acknowledges the submitted records before the API returns HTTP 202. The consumer writes each event to PostgreSQL under a unique account and event ID pair.
3. Clients query filtered history and counts. Counts can lag behind ingestion by the consumer delay plus a ten-second cache lifetime.

The [architecture](docs/HLD.md), [schema](docs/DATABASE.md) and [delivery guarantees](docs/KAFKA.md) explain the consistency and recovery trade-offs.

## Continuous integration

GitHub Actions on Ubuntu is the official integration testing environment. The [Verify workflow](.github/workflows/ci.yml) runs the Maven suite against PostgreSQL, Kafka and Redis through Testcontainers, then builds the Compose stack and exercises the packaged API over HTTP.

[Verification results](docs/TESTING.md) distinguish integration tests from deployment checks. The badge tracks the entire workflow on `main`.

## Run the demo

With Docker Compose v2 and PowerShell, run these commands from the repository root.

```powershell
./scripts/start.ps1
./scripts/demo.ps1
```

The startup script generates an ignored `.env` if needed. The demo creates an account and submits three records with two unique IDs. It checks for one `page.view`, one `button.click` and a matching history row. Stop with `docker compose down`. Named volumes retain the data.

Open [Swagger UI](http://localhost:8080/swagger-ui.html), [health](http://localhost:8080/actuator/health), [Prometheus](http://localhost:9090) or [Grafana](http://localhost:3000). See [deployment](docs/DEPLOYMENT.md) for Bash instructions and [security](docs/SECURITY.md) before exposing any service.

## Engineering notes

- [Requirements](docs/REQUIREMENTS.md) · [API examples](docs/API.md) · [Class diagram](docs/LLD.md)
- [Design trade-offs](docs/SYSTEM_DESIGN.md) · [Architecture decisions](docs/decisions/) · [Technical audit](docs/PROJECT_AUDIT.md)
- [Implementation history](docs/PROGRESS.md) · [Design questions](docs/INTERVIEW_PREP.md)
