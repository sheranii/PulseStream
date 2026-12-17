# Boundaries
```mermaid
classDiagram
 Auth --> Accounts
 Accounts --> Account
 Events --> Publisher
 Publisher --> KafkaTemplate
 Worker --> Store
 Reports --> JdbcTemplate
 Reports --> StringRedisTemplate
 Publisher --> Quota
 Quota --> StringRedisTemplate
 Recovery --> KafkaTemplate
 Store --> JdbcTemplate
```
Spring injects collaborators. JPA handles account persistence. JDBC provides explicit control over conflict handling and grouped SQL.

## Browser boundary

The [console component diagram and sequences](FRONTEND_LLD.md) extend the existing backend design. Axios supplies bearer credentials only for protected API requests. Spring remains responsible for identity, ownership and validation.
