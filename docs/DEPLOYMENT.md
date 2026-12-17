# Local deployment
Install Docker Desktop with Linux containers and Compose v2. From the repository root run `./scripts/start.ps1` in PowerShell. It generates three independent random values in an ignored .env on first launch and preserves existing files. Keep that file private. The database volume retains its original password. Editing .env alone cannot rotate it.

Manual alternative for Bash:
```bash
umask 077
if [ ! -e .env ]; then
  printf 'DB_PASSWORD=%s\nJWT_SECRET=%s\nGRAFANA_PASSWORD=%s\n' "$(openssl rand -hex 32)" "$(openssl rand -base64 32)" "$(openssl rand -hex 32)" > .env
fi
docker compose up -d --build
curl -f http://localhost:8080/actuator/health
```
Wait for UP. Inspect `docker compose ps` and `docker compose logs --tail 100 app kafka` on errors. A failed Flyway migration blocks startup. Check credentials and schema history before retrying. Use `docker compose down` to stop and preserve named volumes. Back up PostgreSQL before schema changes. Never combine an old broker volume with a reset database.

```mermaid
flowchart TB
 subgraph DockerHost
   App[app 8080] --> DB[(db 5432)]
   App --> Redis[redis 6379]
   App --> Kafka[kafka 9092]
   Grafana[grafana 3000] --> Prometheus[prometheus 9090]
   Prometheus --> App
 end
```
The console, app, Grafana and Prometheus bind to host loopback. At localhost port 3000 sign in as admin with GRAFANA_PASSWORD and open PulseStream. Check port 9090 /targets for scrape errors. The dashboard is provisioned from ops. Local metrics history is disposable. Image tags are versioned but mutable. Pin audited digests before release.

## Console and release architecture

The Compose service `console` builds React with Node 24 and serves the compiled assets with an unprivileged Nginx process. Open http://localhost:8081 after startup. Browser requests to /api/ and /actuator/health stay on the same origin. Direct developer ports 8080, 9090 and 3000 remain bound to loopback. The Vite development server is not a production gateway.

```mermaid
flowchart LR
 Browser -->|loopback 8081| Nginx
 subgraph Compose
 Nginx -->|API and health| App[Spring Boot]
 App --> Redis
 App --> Kafka
 App --> PostgreSQL
 Prometheus --> App
 Grafana --> Prometheus
 end
```

### Hosting assessment · 2026-12-18

| Component | Option reviewed | Decision |
|---|---|---|
| React | [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) offers free static hosting within file and build limits. | Keep the static build with the API proxy to avoid cross-origin credentials and a separate public endpoint. |
| Java API | [Railway](https://docs.railway.com/reference/pricing/plans) lists a free service memory ceiling of 0.5 GB. [Render](https://render.com/docs/free) documents idle suspension and ephemeral filesystem limits. | Do not depend on a sleeping worker or ephemeral broker logs. |
| Kafka | [Confluent Cloud](https://www.confluent.io/confluent-cloud/pricing/) offers managed Apache Kafka. | Do not assume permanent free capacity. Retain Apache Kafka with persistent storage on a private network. |
| PostgreSQL | [Neon](https://neon.com/pricing) offers a limited free tier. | A managed database would require separate TLS, migrations, credentials and quota review. |
| Redis | [Upstash](https://upstash.com/pricing/redis) offers a limited free tier. | Before substituting a managed endpoint, test TLS, Lua, expiry semantics and request quotas. |

**Selected candidate for a no-cost demo — OCI Always Free Ampere A1.** A single existing Linux VM with persistent volumes and a trusted HTTPS ingress can run this Compose topology. Budget roughly two CPUs and 8–12 GB RAM as a starting estimate for the JVMs, database, cache, monitoring and build overhead. Validate against measured load. [Oracle Cloud Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Fr.htm) lists an Ampere A1 allowance equivalent to 2 OCPUs and 12 GB. This is conditional on account eligibility, capacity, region and quota. Confirm Arm64 image availability and run the browser suite on the target architecture first. Ubuntu CI does not prove compatibility with that host.

**Release status.** No public deployment. No authorized target host, DNS name or TLS termination point was provided. No billing resources were provisioned. A CI runner is disposable. The shortest path is an already authorized VM with a DNS record and managed TLS, followed by the release checks below.

Use an existing Always Free tenancy only. Confirm eligible home-region capacity, remaining compute, storage and network allowances, and absence of paid resources before provisioning. Stop if an upgrade or payment is required. The target must support secure administrative access and an HTTPS hostname. Do not copy the development environment file to the server.

### Public release gates

1. Restrict public traffic to HTTPS on the ingress. Forward to the loopback console only. Deny direct access to API, database, broker, cache, Swagger and monitoring ports. Rate-limit login and signup by verified client IP at the edge. The Nginx limit groups requests by its immediate peer.
2. Inject strong, distinct secrets at runtime. Never put them in Vite variables. Separate the PostgreSQL migration owner from a non-superuser runtime role. Grant only connection, schema usage and SELECT/INSERT on accounts and events. Run migrations separately, disable runtime Flyway and verify the limited role on a fresh database. The development bootstrap user is unsuitable for public deployment.
3. Set CPU and memory budgets for every service, Kafka and Redis retention limits, persistent disk alerts and tested database backups. Only the console currently has a Compose memory cap. Measure restart behavior, ensure free-tier quotas cannot become billable and keep the deployment private if any gate fails.
4. Validate external HTTPS, check denied operational routes, run Playwright with PULSE_URL pointing at an authorized staging origin and verify cross-account isolation. Publish the verified frontend and same-origin /api/ URLs only after those checks pass.
