package io.pulse;
import java.util.List;
import org.springframework.stereotype.Component;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Component
record Quota(StringRedisTemplate redis) {
    static final DefaultRedisScript<Long> LIMIT = new DefaultRedisScript<>("""
        local n = redis.call('INCRBY',KEYS[1],ARGV[1])
        if n == tonumber(ARGV[1]) then redis.call('EXPIRE',KEYS[1],60) end
        return n
        """,Long.class);

    void check(String owner,int size) {
        try {
            Long n = redis.execute(LIMIT,List.of("quota:"+owner),String.valueOf(size));
            if(n==null) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
            if(n>600) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        } catch (DataAccessException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
}
