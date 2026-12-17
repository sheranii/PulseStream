package io.pulse;
import java.util.*;
import java.time.Instant;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthTest {
    @Test void requiresValidAccountAndExpiry() {
        var security = new Security();
        var key = security.key(Base64.getEncoder().encodeToString(new byte[32]));
        var decoder = security.decoder(key);
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        String id = UUID.randomUUID().toString();
        Instant now = Instant.now();
        for (var claims : List.of(
                JwtClaimsSet.builder().issuer("pulse").subject(id).build(),
                JwtClaimsSet.builder().issuer("pulse").subject("bad").expiresAt(now.plusSeconds(60)).build(),
                JwtClaimsSet.builder().issuer("other").subject(id).expiresAt(now.plusSeconds(60)).build(),
                JwtClaimsSet.builder().issuer("pulse").subject(id).issuedAt(now.minusSeconds(300))
                    .expiresAt(now.minusSeconds(180)).build())) {
            var token = security.encoder(key).encode(JwtEncoderParameters.from(header,claims));
            assertThrows(JwtException.class, () -> decoder.decode(token.getTokenValue()));
        }
    }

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
