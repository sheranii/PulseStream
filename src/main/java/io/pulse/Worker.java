package io.pulse;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.stereotype.Component;

@Component
record Worker(Store store,ObjectMapper json) {
    @Bean static NewTopic eventsTopic() {
        return TopicBuilder.name(Publisher.TOPIC).partitions(3).replicas(1).build();
    }

    @KafkaListener(topics=Publisher.TOPIC,groupId="pulse-store-v1")
    public void handle(String value) throws JsonProcessingException {
        store.save(json.readValue(value,Fact.class));
    }
}
