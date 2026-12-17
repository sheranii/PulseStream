package io.pulse;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.util.concurrent.CompletableFuture;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.springframework.kafka.core.KafkaTemplate;

class RecoveryTest {
    @Test @SuppressWarnings("unchecked")
    void publishesToProvisionedTopicAndPropagatesSendFailure() {
        KafkaTemplate<String,String> kafka = mock(KafkaTemplate.class);
        var recoverer = Recovery.recoverer(kafka);
        var input = new ConsumerRecord<>(Publisher.TOPIC,2,41L,"owner","bad record");
        when(kafka.send(any(ProducerRecord.class)))
            .thenReturn(CompletableFuture.failedFuture(new IllegalStateException("unavailable")));
        assertThrows(org.springframework.kafka.KafkaException.class,
            () -> recoverer.accept(input,new IllegalArgumentException("invalid")));
        verify(kafka).send(org.mockito.ArgumentMatchers.<ProducerRecord<String,String>>argThat(out ->
            out.topic().equals(new Recovery().deadLetters().name()) && out.partition()==2
            && input.key().equals(out.key()) && input.value().equals(out.value())));
    }

    @Test void matchingPartitions() {
        var topic = new Recovery().deadLetters();
        assertEquals("events.v1.DLT",topic.name());
        assertEquals(Worker.eventsTopic().numPartitions(),topic.numPartitions());
    }
}
