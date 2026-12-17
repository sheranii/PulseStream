package io.pulse;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class RecoveryTest {
    @Test void matchingPartitions() {
        var topic = new Recovery().deadLetters();
        assertEquals("events.v1.DLT",topic.name());
        assertEquals(Worker.eventsTopic().numPartitions(),topic.numPartitions());
    }
}
