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
Only app, Grafana and Prometheus bind to host loopback. At localhost port 3000 sign in as admin with GRAFANA_PASSWORD and open PulseStream. Check port 9090 /targets for scrape errors. The dashboard is provisioned from ops. Local metrics history is disposable. Image tags are versioned but mutable. Pin audited digests before release.
