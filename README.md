# PulseStream
Submit authenticated events, replay client IDs safely and query account-level activity. Java 21 · Spring Boot · Kafka · PostgreSQL · Redis.

## Run locally
From this directory with Docker Desktop running in Linux container mode, open PowerShell and run
```powershell
./scripts/start.ps1
./scripts/demo.ps1
```
Startup creates an ignored .env if missing. The demo creates a temporary-use account and sends three records with two unique IDs. Expect one page.view and one button.click. The account and events persist. Stop with `docker compose down`.

Open [Swagger UI](http://localhost:8080/swagger-ui.html), [health](http://localhost:8080/actuator/health), [Prometheus](http://localhost:9090) or [Grafana](http://localhost:3000). See [deployment](docs/DEPLOYMENT.md) for Bash and troubleshooting. Keep this single-node demo private.

## Build
Use JDK 21 and Maven 3.9. Run `mvn clean verify` locally and `mvn "-Dintegration=true" clean verify` with Docker. See [test coverage](docs/TESTING.md) and [actual phase results](docs/PROGRESS.md). Docker execution and remote CI remain unverified here.

See the [technical audit](docs/PROJECT_AUDIT.md) for verification scope and outstanding risks.

## Walkthrough
1. [Requirements](docs/REQUIREMENTS.md), [architecture](docs/HLD.md), [classes](docs/LLD.md) and [schema](docs/DATABASE.md)
2. [Security](docs/SECURITY.md), [HTTP examples](docs/API.md) and [delivery guarantees](docs/KAFKA.md)
3. [Scaling discussion](docs/SYSTEM_DESIGN.md), [decisions](docs/decisions/), [phase notes](docs/phases/) and [interview questions](docs/INTERVIEW_PREP.md)
