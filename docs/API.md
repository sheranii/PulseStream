# HTTP contract
Use JSON. POST /api/auth/register (201) and /api/auth/login (200) take email and password (12–128 characters). Pass the returned token as Authorization header with Bearer scheme.

POST /api/events accepts `{"kind":"page.view","payload":{"path":"/"}}`. Optional id is a UUID and occurredAt is a past ISO instant. POST /api/events/batch accepts an events array in an object (1–100). Success returns 202 and an ordered array of IDs. Encoded facts are limited to 16 KiB. Use stable IDs for retries after timeout or 503. Invalid input returns 400, duplicate accounts 409 and oversized facts 413. Interactive schema at /swagger-ui.html.
