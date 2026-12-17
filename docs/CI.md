# Verification pipeline

```mermaid
flowchart LR
 Push[Push or pull request] --> Ubuntu
 Ubuntu --> npm[npm ci and audit]
 npm --> Vitest
 Vitest --> Vite[TypeScript and Vite build]
 Vite --> Maven[Maven verify with Testcontainers]
 Maven --> Compose[Build and start Compose]
 Compose --> Demo[HTTP demo]
 Demo --> Playwright[Chromium console workflow]
 Playwright --> Evidence[UI screenshots]
```

GitHub-hosted Ubuntu is the integration environment. CI generates ephemeral secrets, runs isolated backend tests and creates separate demo accounts on the Compose network. Screenshots contain synthetic test records. The job does not publish a service. Artifact retention is seven days.
