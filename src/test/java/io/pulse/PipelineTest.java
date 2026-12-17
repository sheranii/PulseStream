package io.pulse;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.util.*;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import static org.junit.jupiter.api.Assertions.*;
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

    @Autowired StringRedisTemplate cache;
    @Autowired KafkaTemplate<String,String> producer;
    @Autowired JwtDecoder decoder;

    @Test void malformedRecordReachesMatchingDeadLetterPartition() throws Exception {
        var partition = new TopicPartition(Recovery.DLT,1);
        var config = Map.<String,Object>of("bootstrap.servers",kafka.getBootstrapServers(),
            "enable.auto.commit",false);
        try (var reader = new KafkaConsumer<>(config,new StringDeserializer(),new StringDeserializer())) {
            reader.assign(List.of(partition));
            reader.seekToBeginning(List.of(partition));
            String key = UUID.randomUUID().toString();
            producer.send(Publisher.TOPIC,1,key,"invalid-json").get(20,java.util.concurrent.TimeUnit.SECONDS);
            long deadline = System.nanoTime()+Duration.ofSeconds(45).toNanos();
            while (System.nanoTime()<deadline) {
                for (var record : reader.poll(Duration.ofSeconds(1))) {
                    if (key.equals(record.key())) {
                        assertEquals("invalid-json",record.value());
                        return;
                    }
                }
            }
            fail("No matching dead letter within 45 seconds");
        }
    }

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
        String owner = decoder.decode(user.substring("Bearer ".length())).getSubject();
        assertEquals("3",cache.opsForValue().get("quota:"+owner));
        assertTrue(cache.getExpire("quota:"+owner)>0);
        assertTrue(cache.getExpire("counts:"+owner)>0);
        cache.opsForValue().set("quota:"+owner,"600",Duration.ofMinutes(1));
        api.perform(post("/api/events").header("Authorization",user)
            .contentType("application/json").content(json.writeValueAsString(first)))
            .andExpect(status().isTooManyRequests());
        api.perform(get("/api/events").param("kind","view").param("size","1")
            .header("Authorization",user)).andExpect(jsonPath("$[0].id").value(first.get("id").toString()));
        String other = signup();
        api.perform(get("/api/analytics").header("Authorization",other))
            .andExpect(status().isOk()).andExpect(jsonPath("$.view").doesNotExist());
        api.perform(get("/api/events").header("Authorization",other))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
    }
}
