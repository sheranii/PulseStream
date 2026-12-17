import { ExternalLink } from 'lucide-react'

const endpoints = [
  ['POST', '/api/auth/register', '201', 'Create account'],
  ['POST', '/api/auth/login', '200', 'Issue bearer token'],
  ['POST', '/api/events', '202', 'Submit one event'],
  ['POST', '/api/events/batch', '202', 'Submit 1–100 events'],
  [
    'GET',
    '/api/events?kind=page.view&page=0&size=20',
    '200',
    'Read stored events',
  ],
  ['GET', '/api/analytics', '200', 'Counts by type'],
  ['GET', '/actuator/health', '200 / 503', 'Application status'],
]
export function Guide() {
  return (
    <article className="guide stack">
      <div className="row justify-between">
        <h1>Developer guide</h1>
        <a
          className="btn"
          href="https://github.com/sheranii/PulseStream/tree/main/docs"
          target="_blank"
          rel="noreferrer"
        >
          Engineering docs <ExternalLink />
        </a>
      </div>
      <p>
        PulseStream accepts account-scoped JSON events. A React and TypeScript
        console calls a Java 21 Spring Boot service that publishes to Kafka and
        reads from PostgreSQL.
      </p>
      <section className="panel stack">
        <h2>Request lifecycle</h2>
        <div className="scroll">
          <pre>{`Browser → HTTP gateway → Spring API → Kafka (events.v1)
                            ↕               ↓
                          Redis          Worker → PostgreSQL
                            ↑                         ↓
                            └── Counts ← Read API ←───┘`}</pre>
        </div>
        <p>
          Redis enforces 600 ingestion attempts per account per minute and
          caches counts for 10 seconds. A 202 confirms Kafka acknowledgment.
          Storage happens asynchronously.
        </p>
        <p>
          Kafka delivery is at least once. The worker inserts before committing
          the offset. Retryable failures get three retries before dead-letter
          handling. A single broker has no failover.
        </p>
      </section>
      <section className="panel stack">
        <h2>API reference</h2>
        <p>
          Register and log in with the same JSON object. Use an email and a
          nonblank password of 12–128 characters. Send the returned token as
          Authorization: Bearer &lt;token&gt; for event and analytics requests.
          Tokens expire after 15 minutes.
        </p>
        <pre className="payload">
          {'{"email":"reader@example.org","password":"<your-password>"}'}
        </pre>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>Path</th>
                <th>Status</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map(([method, path, status, detail]) => (
                <tr key={method + path}>
                  <td>{method}</td>
                  <td>
                    <code>{path}</code>
                  </td>
                  <td>{status}</td>
                  <td>{detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          400 invalid request · 401 missing or expired credentials · 409 email
          already registered · 413 body too large · 429 quota exceeded · 503
          service unavailable
        </p>
      </section>
      <section className="panel stack">
        <h2>Replay a request</h2>
        <pre className="payload">{`POST /api/events
{
  "id": "34792fbe-6235-40c2-b112-419eb0903ae1",
  "kind": "page.view",
  "payload": {"path": "/guides"}
}`}</pre>
        <p>
          In the simulator, submit the example twice and refresh history. Both
          sends may be accepted. Only the first stored row for that account and
          ID remains. For a batch, wrap the objects in an events array. A batch
          can partially succeed, so retry with the original IDs.
        </p>
        <h2>Database relationships</h2>
        <div className="scroll">
          <pre>{`accounts                         events
id (PK)  1 ────────────────── 0..* owner (FK, PK)
email (unique)                    id (PK)
password_hash                     kind, occurred_at, received_at, payload (JSONB)`}</pre>
        </div>
      </section>
    </article>
  )
}
