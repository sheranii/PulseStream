package io.pulse;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.*;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.*;
import org.springframework.util.backoff.FixedBackOff;

@Configuration
class Recovery {
    @Bean NewTopic deadLetters() {
        return TopicBuilder.name(Publisher.TOPIC+".DLT").partitions(3).replicas(1).build();
    }

    @Bean DefaultErrorHandler retries(KafkaTemplate<String,String> kafka) {
        var recoverer = new DeadLetterPublishingRecoverer(kafka);
        recoverer.setFailIfSendResultIsError(true);
        return new DefaultErrorHandler(recoverer,new FixedBackOff(1000L,3L));
    }
}
