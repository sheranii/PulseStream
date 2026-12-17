# HTTP contract
Use JSON. POST /api/auth/register (201) and /api/auth/login (200) take email and password (12–128 characters, not all whitespace). Pass the returned token as Authorization header with Bearer scheme.

POST /api/events accepts `{"kind":"page.view","payload":{"path":"/"}}`. Optional id is a UUID and occurredAt is a past ISO instant. POST /api/events/batch accepts an events array in an object (1–100). Success returns 202 and an ordered array of IDs. Authentication bodies are limited to 8 KiB and event request bodies to 2 MiB. Payload keys and values cannot contain NUL. Encoded facts are limited to 16 KiB. Use stable IDs for retries after timeout or 503. Invalid input returns 400, duplicate accounts 409 and oversized facts 413. Interactive schema at /swagger-ui.html.
## Reads
GET /api/events?kind=page.view&page=0&size=25 returns latest first with payload_json as a JSON string. Omit kind for all. Page range 0–1000 and size 1–100. GET /api/analytics returns counts keyed by kind. Both require authentication. Allow for consumer lag plus ten seconds of cache staleness.

Ingestion allows 600 attempted events per account per 60 seconds starting at first use. Quota rejections and broker failures consume quota. Requests rejected before the quota check do not. Retry 429 after a minute. Redis outages fail ingestion closed with 503 while analytics falls back to SQL.
## Swagger walkthrough
Register with a fresh email and long password, then log in with the same JSON. Use Authorize with the raw token. Submit this batch twice. Both requests can return 202. After processing, analytics should count one view for a new account.
```json
{"events":[{"id":"0c5b1623-b127-42ef-8fc0-ed28c53e3af4","kind":"page.view","payload":{"path":"/docs"}}]}
```
For an executable example see scripts/demo.ps1.

## Console queries
The explorer sends exact, case-sensitive kind values with a zero-based page and size 20. The API returns no total or cursor. A full last page can lead to an empty next page. Substring search, ID lookup, selectable ordering and account-wide time buckets would require new server queries. The console adds no API or schema changes.
