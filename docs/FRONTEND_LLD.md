# Console component architecture

```mermaid
flowchart TD
 Router --> Public
 Public --> Landing
 Public --> Auth
 Public --> Guide
 Router --> Shell
 Auth --> Session
 Shell --> Session
 Shell --> Dashboard
 Shell --> Explorer
 Shell --> Simulator
 Shell --> Analytics
 Dashboard --> Recent
 Simulator --> Recent
 Analytics --> Distribution
 Dashboard --> Distribution
 Recent --> useRead
 Analytics --> useRead
 Explorer --> useRead
 useRead --> Axios
 Simulator --> Axios
 Axios --> Gateway
```

The session store publishes changes to React via useSyncExternalStore. Authenticated routes mount only with a session. The browser stores the theme alone. Each read owns its cancellation signal and refresh counter. Switching the URL hides the previous response immediately. A separate query cache would add invalidation work on account switches.

```mermaid
sequenceDiagram
 participant U as User
 participant C as Console
 participant S as Spring Security and Auth
 participant P as PostgreSQL
 U->>C: Submit credentials
 opt New account
 C->>S: POST register
 S->>P: Store salted hash
 end
 C->>S: POST login
 S->>P: Find normalized email
 S-->>C: Signed token after password check
 C->>S: GET history with bearer token
 S->>P: Query by signed subject
 P-->>C: Account rows via Spring
 Note over C: Clear memory on expiry, 401 or logout
```

```mermaid
sequenceDiagram
 participant Sim as Simulator
 participant API
 participant Redis
 participant Kafka
 participant DB as PostgreSQL
 Sim->>API: JSON with client UUID
 API->>Redis: Atomic quota increment
 API->>Kafka: Publish by account
 Kafka-->>API: Acknowledgment
 API-->>Sim: 202 and IDs
 Kafka->>DB: Worker inserts unless duplicate
 Sim->>API: Refresh history
 API->>DB: Read account events
 API-->>Sim: Stored rows
```
