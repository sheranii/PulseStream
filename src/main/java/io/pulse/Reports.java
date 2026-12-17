package io.pulse;

import java.util.*;
import java.time.Duration;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.MediaType;
import org.springframework.dao.DataAccessException;

@io.swagger.v3.oas.annotations.security.SecurityRequirement(name="jwt")
@RestController
@RequestMapping("/api")
record Reports(JdbcTemplate jdbc,StringRedisTemplate redis) {
    @GetMapping("/events")
    public List<Map<String,Object>> list(Authentication user,
            @RequestParam(required=false) String kind,
            @RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="25") int size) {
        if(page<0 || page>1000 || size<1 || size>100) throw new IllegalArgumentException();
        var args = new ArrayList<Object>();
        args.add(UUID.fromString(user.getName()));
        String sql = "SELECT id,kind,occurred_at,received_at,payload::text AS payload_json FROM events WHERE owner=?";
        if(kind!=null) {
            sql+=" AND kind=?";
            args.add(kind);
        }
        args.add(size);
        args.add(size*page);
        return jdbc.queryForList(sql+" ORDER BY occurred_at DESC,id DESC LIMIT ? OFFSET ?",args.toArray());
    }

    @GetMapping(value="/analytics",produces=MediaType.APPLICATION_JSON_VALUE)
    public String counts(Authentication user) {
        UUID owner = UUID.fromString(user.getName());
        String key = "counts:"+owner;
        try {
            String cached = redis.opsForValue().get(key);
            if(cached!=null) return cached;
        } catch (DataAccessException ignored) { /* fall back to SQL */ }
        String result = jdbc.queryForObject("""
            SELECT coalesce(jsonb_object_agg(kind,n),'{}'::jsonb)::text
            FROM (SELECT kind,count(*) n FROM events WHERE owner=? GROUP BY kind) summary
            """, String.class,owner);
        try {
            redis.opsForValue().set(key,result,Duration.ofSeconds(10));
        } catch (DataAccessException ignored) { /* the read can still succeed */ }
        return result;
    }
}
