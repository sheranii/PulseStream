# Delivery log

Each implementation hash is recorded in the following commit.

## 1 chore: bootstrap Maven service and container build
Actuator liveness checks JVM health. Non-root container uses a multi-stage build. Database wiring follows.

Changed .dockerignore, .gitignore, Dockerfile, README.md, compose.yaml, docs/PROGRESS.md, docs/phases/1.md, pom.xml, src/main/java/io/pulse/Pulse.java, src/main/resources/application.properties, src/test/java/io/pulse/HealthTest.java

Maven package passed. [INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
Implementation 49de6fc

## 2 feat: define tenant scoped PostgreSQL schema
Flyway versions the schema. Composite keys isolate client identifiers by account. Query plans still need production data.

Changed compose.yaml, docs/DATABASE.md, docs/HLD.md, docs/LLD.md, docs/PROGRESS.md, docs/REQUIREMENTS.md, docs/phases/2.md, pom.xml, src/main/resources/application.properties, src/main/resources/db/migration/V1__schema.sql, src/test/java/io/pulse/HealthTest.java

Maven package passed. [INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 Docker verification pending.
