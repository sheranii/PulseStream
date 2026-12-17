# ADR 2 — Accepted
One deployable Spring Boot application keeps operations manageable for a portfolio demo. Separate services would allow independent scaling but require additional deployment and authentication boundaries. The database is authoritative for reads. Redis can lose cache entries without losing facts, though losing quota keys resets limits.
