package io.pulse;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.*;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.kafka.KafkaContainer;
import org.testcontainers.junit.jupiter.*;
import static org.awaitility.Awaitility.await;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@EnabledIfSystemProperty(named="integration",matches="true")
@Testcontainers
@SpringBootTest
@AutoConfigureMockMvc
class PipelineTest {
    @Container static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:16-alpine")
        .withUsername("pulse");
    @Container static KafkaContainer kafka = new KafkaContainer("apache/kafka:3.9.1");
    @Container static GenericContainer<?> redis = new GenericContainer<>("redis:7.4-alpine")
        .withExposedPorts(6379);

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url",db::getJdbcUrl);
        registry.add("spring.datasource.password",db::getPassword);
        registry.add("spring.kafka.bootstrap-servers",kafka::getBootstrapServers);
        registry.add("spring.data.redis.host",redis::getHost);
        registry.add("spring.data.redis.port",redis::getFirstMappedPort);
        registry.add("JWT_SECRET",()->Base64.getEncoder().encodeToString(new byte[32]));
    }

    @Autowired MockMvc api;
    @Autowired ObjectMapper json;

    String signup() throws Exception {
        String body = json.writeValueAsString(Map.of("email",UUID.randomUUID()+"@example.org",
            "password",UUID.randomUUID().toString()));
        api.perform(post("/api/auth/register").contentType("application/json").content(body))
            .andExpect(status().isCreated());
        var result = api.perform(post("/api/auth/login").contentType("application/json").content(body))
            .andExpect(status().isOk()).andReturn();
        return "Bearer "+json.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    @Test void deduplicatesAndIsolates() throws Exception {
        String user = signup();
        var first = Map.of("id",UUID.randomUUID(),"kind","view","payload",Map.of());
        var last = Map.of("id",UUID.randomUUID(),"kind","click","payload",Map.of());
        String body = json.writeValueAsString(Map.of("events",List.of(first,first,last)));
        api.perform(post("/api/events/batch").header("Authorization",user)
            .contentType("application/json").content(body)).andExpect(status().isAccepted());
        await().atMost(Duration.ofSeconds(45)).untilAsserted(() ->
            api.perform(get("/api/events").header("Authorization",user))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[?(@.kind == 'click')]").isNotEmpty()));
        api.perform(get("/api/analytics").header("Authorization",user))
            .andExpect(status().isOk()).andExpect(jsonPath("$.view").value(1));
        api.perform(get("/api/events").header("Authorization",signup()))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
    }
}
