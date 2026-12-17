package io.pulse;

import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.TopicPartition;
import org.springframework.context.annotation.*;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.*;
import org.springframework.util.backoff.FixedBackOff;

@Configuration
class Recovery {
    static final String DLT = Publisher.TOPIC + ".DLT";

    @Bean NewTopic deadLetters() {
        return TopicBuilder.name(DLT).partitions(3).replicas(1).build();
    }

    @Bean DefaultErrorHandler retries(KafkaTemplate<String,String> kafka) {
        return new DefaultErrorHandler(recoverer(kafka),new FixedBackOff(1000L,3L));
    }

    static DeadLetterPublishingRecoverer recoverer(KafkaTemplate<String,String> kafka) {
        var recoverer = new DeadLetterPublishingRecoverer(kafka,
            (record, error) -> new TopicPartition(DLT,record.partition()));
        recoverer.setFailIfSendResultIsError(true);
        return recoverer;
    }
}
