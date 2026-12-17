package io.pulse;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;
import java.util.UUID;
import java.time.Instant;
import com.fasterxml.jackson.databind.ObjectMapper;

class WorkerTest {
    @Test void preservesEnvelope() throws Exception {
        var json = new ObjectMapper().findAndRegisterModules();
        var fact = new Fact(UUID.randomUUID(),UUID.randomUUID(),"view",Instant.now(),Instant.now(),json.createObjectNode());
        var store = mock(Store.class);
        new Worker(store,json).handle(new Publisher(null,json,null).encode(fact));
        verify(store).save(fact);
    }
}

