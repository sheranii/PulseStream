package io.pulse;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.util.UUID;
import java.time.Duration;
import java.util.List;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.data.redis.core.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

@SuppressWarnings("unchecked")
class ReportsTest {
    @Test void cacheIsScopedAndFallsBackOnRedisFailure() {
        UUID id = UUID.randomUUID();
        var user = mock(Authentication.class);
        when(user.getName()).thenReturn(id.toString());
        var redis = mock(StringRedisTemplate.class);
        ValueOperations<String,String> values = mock(ValueOperations.class);
        when(redis.opsForValue()).thenReturn(values);
        var jdbc = mock(JdbcTemplate.class);
        var reports = new Reports(jdbc,redis);
        String key = "counts:"+id;
        when(values.get(key)).thenReturn("{}").thenThrow(new DataAccessResourceFailureException("offline"));
        assertEquals("{}",reports.counts(user));
        verifyNoInteractions(jdbc);
        when(jdbc.queryForObject(anyString(),eq(String.class),eq(id))).thenReturn("{}");
        assertEquals("{}",reports.counts(user));
        verify(values).set(key,"{}",Duration.ofSeconds(10));
    }

    @Test void quotaBoundaryAndRedisFailure() {
        var redis = mock(StringRedisTemplate.class);
        var quota = new Quota(redis);
        when(redis.execute(Quota.LIMIT,List.of("quota:test"),"2")).thenReturn(600L,602L)
            .thenThrow(new DataAccessResourceFailureException("offline"));
        quota.check("test",2);
        assertEquals(429,assertThrows(ResponseStatusException.class,
            () -> quota.check("test",2)).getStatusCode().value());
        assertEquals(503,assertThrows(ResponseStatusException.class,
            () -> quota.check("test",2)).getStatusCode().value());
    }

    @Test void rejectsUnboundedPages() {
        var reports = new Reports(null,null);
        assertThrows(IllegalArgumentException.class,()->reports.list(null,null,0,101));
        assertThrows(IllegalArgumentException.class,()->reports.list(null,null,-1,50));
    }
}
