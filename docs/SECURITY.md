# Trust boundaries
Security.java allows public signup, login, probes and API documentation. Stateless Authorization headers avoid ambient cookie credentials. Revisit CSRF protection if cookies are introduced. Auth.java uses salted PBKDF2 and issues 15-minute HS256 tokens. The decoder requires an expiry and canonical account UUID, and checks issuer and time claims with framework clock tolerance. Keep the Base64 signing key private. A verifier with this key can mint tokens. Prefer asymmetric keys across services. There is no revocation list.

Only use this stack locally. Before public access require TLS, edge authentication throttles, payload limits, secret rotation, private infrastructure networks and restricted metrics. Duplicate registration reveals email existence. Never send sensitive content in events.
## Observability
Prometheus is public on the local application port. Block /actuator/prometheus at any external gateway. Correlation.java validates a short X-Correlation-ID, echoes it and clears MDC after each HTTP request. Use event UUIDs across the asynchronous boundary. No request bodies or bearer tokens belong in logs.

## Browser sessions
The console keeps the token in module memory for a single page lifetime. Only the theme goes into localStorage. Reload, logout, expiry and authenticated 401 responses clear access. Parsing exp drives navigation only. Spring validates identity and ownership. Unlike a cookie session this avoids ambient credentials, but active XSS could still read tokens. No refresh token or server-side logout is implemented.

## Console gateway
Nginx exposes the SPA, /api/ and aggregate /actuator/health. Authentication requests share a per-client IP limit of ten per minute with burst capacity ten. An upstream proxy must apply its own client controls. The gateway sets a content security policy and runs without root privileges. Vite development proxying is not a security boundary. Direct backend and monitoring ports remain loopback-only. Never publish port 8080 externally.
