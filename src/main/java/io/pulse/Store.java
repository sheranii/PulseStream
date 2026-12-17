package io.pulse;

import java.sql.Timestamp;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
record Store(JdbcTemplate jdbc) {
    int save(Fact event) {
        return jdbc.update("""
            INSERT INTO events(owner,id,kind,occurred_at,received_at,payload)
            VALUES (?,?,?,?,?,?::jsonb)
            ON CONFLICT (owner,id) DO NOTHING
            """,event.owner(),event.id(),event.kind(),Timestamp.from(event.occurredAt()),
            Timestamp.from(event.receivedAt()),event.payload().toString());
    }
}
