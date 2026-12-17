# Scope
Users register, sign in, submit one or many JSON facts and query only their own history and counts. Support client retries and isolate invalid messages. Target bounded request sizes, durable acknowledgments, observable failures and repeatable deployment. Measure p95 latency and consumer lag before promising an SLA. No cross-user reporting or billing.

## Console acceptance criteria
Users authenticate, submit individual and batched JSON, reuse IDs, inspect filtered history and distinguish cached totals from bounded samples. Public pages describe the product and API. The browser must not expose monitoring credentials, persist bearer tokens or infer component uptime from aggregate health.
