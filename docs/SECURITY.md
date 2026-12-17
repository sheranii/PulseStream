# Trust boundaries
Security.java allows public signup, login, probes and API documentation. Stateless Authorization headers avoid ambient cookie credentials. Revisit CSRF protection if cookies are introduced. Auth.java uses salted PBKDF2 and issues 15-minute HS256 tokens. The decoder requires an expiry and canonical account UUID, and checks issuer and time claims with framework clock tolerance. Keep the Base64 signing key private. A verifier with this key can mint tokens. Prefer asymmetric keys across services. There is no revocation list.

Only use this stack locally. Before public access require TLS, edge authentication throttles, payload limits, secret rotation, private infrastructure networks and restricted metrics. Duplicate registration reveals email existence. Never send sensitive content in events.
## Observability
Prometheus is public on the local application port. Block /actuator/prometheus at any external gateway. Correlation.java validates a short X-Correlation-ID, echoes it and clears MDC after each HTTP request. Use event UUIDs across the asynchronous boundary. No request bodies or bearer tokens belong in logs.
