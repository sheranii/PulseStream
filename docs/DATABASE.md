# Storage
```mermaid
erDiagram
 ACCOUNTS ||--o{ EVENTS : owns
 ACCOUNTS {
 uuid id PK
 varchar email UK
 text password_hash
 }
 EVENTS {
 uuid owner PK,FK
 uuid id PK
 varchar kind
 timestamptz occurred_at
 timestamptz received_at
 jsonb payload
 }
```
V1__schema.sql normalizes credentials away from facts. JSONB allows changing attributes while typed columns enforce search invariants. Timeline and by_kind B-trees match equality filters followed by ordered ranges. Extra indexes increase write cost. Append new migrations after deployment.

## Browser integration

No new tables or migrations are needed. The UI receives a JSON string in payload_json, timestamps and an event UUID. It never receives the password hash or supplies the account owner. Duplicate prevention remains a database constraint.
