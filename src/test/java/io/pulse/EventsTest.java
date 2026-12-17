package io.pulse;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.springframework.security.core.Authentication;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;

class EventsTest {
    @Test void validatesNestedInputs() {
        try(var factory=Validation.buildDefaultValidatorFactory()) {
            var bad = new Events.Input(null,"!",null,null);
            assertEquals(2,factory.getValidator().validate(new Events.Batch(List.of(bad))).size());
        }
    }
    @Test void respectsClientId() {
        var user = mock(Authentication.class);
        when(user.getName()).thenReturn(UUID.randomUUID().toString());
        UUID id = UUID.randomUUID();
        var input = new Events.Input(id,"view",null,JsonNodeFactory.instance.objectNode());
        assertEquals(List.of(id),new Events(mock(Publisher.class)).submit(user,input));
    }
}
