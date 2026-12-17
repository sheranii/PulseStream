# Boundaries
```mermaid
classDiagram
 Auth --> Accounts
 Accounts --> Account
 Events --> Publisher
 Publisher --> KafkaTemplate
 Worker --> Store
 Reports --> Store
 Store --> JdbcTemplate
```
Spring injects collaborators. JPA handles account persistence. JDBC provides explicit control over conflict handling and grouped SQL.
