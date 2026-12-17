package io.pulse;
import java.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthTest {
    @Test void roundTrip() {
        Security security = new Security();
        var key = security.key(Base64.getEncoder().encodeToString(new byte[32]));
        Accounts repo = mock(Accounts.class);
        Auth auth = new Auth(repo,security.passwords(),security.encoder(key));
        var input = new Auth.Credentials("Demo@example.org","test-password-123");
        when(repo.saveAndFlush(any(Account.class))).thenAnswer(call -> {
            Account saved = call.getArgument(0);
            assertNotEquals(input.password(),saved.passwordHash);
            when(repo.findByEmail("demo@example.org")).thenReturn(Optional.of(saved));
            return saved;
        });
        var id = auth.register(input).get("id");
        var token = auth.login(input).get("token");
        assertEquals(id.toString(),security.decoder(key).decode(token).getSubject());
    }
}
