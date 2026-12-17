# Console roadmap
11. Typed React shell, routes, themes and same-origin requests
12. Product overview, registration and short-lived sessions
13. Account totals and recent activity
14. Exact-kind history, pagination and payload inspection
15. Event submission and replay
16. Distribution and application health
17. Developer reference
18. Accessibility, security and responsive review
19. Ubuntu browser tests and Compose packaging
20. Hosting assessment and release verification

## Development
Node 24 and npm install the lockfile with `npm ci` inside frontend. Run `npm run dev` with a trusted API at localhost:8080 or set PULSE_BACKEND in the Vite server environment. The browser uses relative URLs only. Never supply secrets as Vite variables. Run `npm test` for unit/component tests and `npm run build` for TypeScript and optimized assets. [CI](CI.md) verifies real integration without requiring a developer Docker installation.

## Technology decisions

| Technology | Implementation and rationale | Trade-off |
|---|---|---|
| React and TypeScript | main.tsx composes views. api.ts types the event row and maps Axios failures to safe messages. | Static types do not validate server responses at runtime. |
| Vite and React Router | vite.config.ts supplies development proxying. Lazy route imports defer charts. Shell.tsx guards the workspace. | History routing requires the Nginx fallback. A static multipage app would reload session state. |
| Tailwind and Lucide | ui.css supplies shared tokens. Utility classes handle alignment and icons share one stroke style. | Bespoke controls require explicit keyboard and contrast review. |
| Axios | session.ts injects bearer headers and handles 401. Dashboard.tsx cancels stale requests with AbortController. | Fetch would reduce dependencies but require equivalent response and interceptor handling. |
| Recharts | Dashboard.tsx renders counts. Analytics.tsx groups the newest 100 records by observed UTC day. | A server-side rollup would cover all days at additional storage or query cost. |
| Vitest and Testing Library | Adjacent tests exercise transformations and DOM behavior. | Simulated DOM cannot establish real layout or network behavior. |
| Playwright | e2e/console.spec.ts drives Chromium against the Compose gateway. | More startup cost than isolated tests. Browser coverage currently targets Chromium. |

See [component architecture](FRONTEND_LLD.md), [UI design](UI_DESIGN.md), [authentication](SECURITY.md) and [verification](TESTING.md).
