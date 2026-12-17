package io.pulse;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
record Publisher(KafkaTemplate<String,String> kafka, ObjectMapper json,Quota quota) {
    static final String TOPIC = "events.v1";

    String encode(Fact event) {
        try {
            byte[] bytes = json.writeValueAsBytes(event);
            if (bytes.length > 16384) throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE);
            return new String(bytes,java.nio.charset.StandardCharsets.UTF_8);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException(e);
        }
    }

    void publish(List<Fact> events) {
        var values = events.stream().map(this::encode).toList();
        quota.check(events.getFirst().owner().toString(),events.size());
        try {
            var sends = new ArrayList<CompletableFuture<?>>();
            for(int i=0;i<values.size();i++)
                sends.add(kafka.send(TOPIC,events.get(i).owner().toString(),values.get(i)));
            CompletableFuture.allOf(sends.toArray(CompletableFuture[]::new)).join();
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Broker unavailable",e);
        }
    }
}

