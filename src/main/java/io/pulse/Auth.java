package io.pulse;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Entity
@Table(name="accounts")
class Account {
    @Id UUID id;
    String email;
    String passwordHash;
}

interface Accounts extends JpaRepository<Account, UUID> {
    Optional<Account> findByEmail(String email);
}

@RestController
@RequestMapping("/api/auth")
record Auth(Accounts accounts, PasswordEncoder encoder, JwtEncoder tokens) {
    record Credentials(@NotBlank @Email @Size(max=254) String email,
                       @NotBlank @Size(min=12,max=128) String password) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,UUID> register(@Valid @RequestBody Credentials input) {
        Account account = new Account();
        account.id = UUID.randomUUID();
        account.email = input.email.toLowerCase(Locale.ROOT);
        account.passwordHash = encoder.encode(input.password);
        accounts.saveAndFlush(account);
        return Map.of("id", account.id);
    }

    @PostMapping("/login")
    public Map<String,String> login(@Valid @RequestBody Credentials input) {
        Account account = accounts.findByEmail(input.email.toLowerCase(Locale.ROOT))
            .filter(a -> encoder.matches(input.password,a.passwordHash))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer("pulse").subject(account.id.toString())
            .issuedAt(now).expiresAt(now.plusSeconds(900)).build();
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        return Map.of("token", tokens.encode(JwtEncoderParameters.from(header,claims)).getTokenValue());
    }
}
