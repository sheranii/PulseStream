package io.pulse;

import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@io.swagger.v3.oas.annotations.security.SecurityRequirement(name="jwt")
@RestController
@RequestMapping("/api/events")
record Events(Publisher publisher) {
    record Input(UUID id, @NotNull @Pattern(regexp="[A-Za-z][A-Za-z0-9_.-]{0,63}") String kind,
                 @PastOrPresent Instant occurredAt, @NotNull ObjectNode payload) {}
    record Batch(@NotNull @Size(min=1,max=100) List<@NotNull @Valid Input> events) {}

    @PostMapping
    @ResponseStatus(HttpStatus.ACCEPTED)
    public List<UUID> submit(Authentication user,@Valid @RequestBody Input input) {
        return batch(user,new Batch(List.of(input)));
    }

    @PostMapping("/batch")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public List<UUID> batch(Authentication user,@Valid @RequestBody Batch batch) {
        UUID owner = UUID.fromString(user.getName());
        Instant now = Instant.now();
        var events = batch.events.stream().map(i -> new Fact(owner,
            i.id == null ? UUID.randomUUID() : i.id,i.kind,
            i.occurredAt == null ? now : i.occurredAt,now,i.payload)).toList();
        publisher.publish(events);
        return events.stream().map(Fact::id).toList();
    }
}

record Fact(UUID owner, UUID id, String kind, Instant occurredAt, Instant receivedAt, ObjectNode payload) {}
