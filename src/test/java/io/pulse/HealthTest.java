package io.pulse;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration",
    "JWT_SECRET=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
    "spring.kafka.listener.auto-startup=false","spring.kafka.admin.auto-create=false"})
@org.springframework.boot.test.autoconfigure.actuate.observability.AutoConfigureObservability
@AutoConfigureMockMvc
class HealthTest {
    @org.springframework.test.context.bean.override.mockito.MockitoBean Accounts accounts;
    @org.springframework.test.context.bean.override.mockito.MockitoBean Store store;
    @org.springframework.test.context.bean.override.mockito.MockitoBean org.springframework.jdbc.core.JdbcTemplate jdbc;

    @Test void authenticationBoundaries(@Autowired MockMvc mvc) throws Exception {
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
            .post("/api/auth/login").contentType("application/json").content(" ".repeat(8193)))
            .andExpect(status().isPayloadTooLarge());
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
            .post("/api/auth/register").contentType("application/json").content("""
                {"email":"demo@example.org","password":"             "}
                """)).andExpect(status().isBadRequest());
        mvc.perform(get("/api/analytics").header("Authorization","Bearer invalid"))
            .andExpect(status().isUnauthorized());
    }

    @Test void live(@Autowired MockMvc mvc) throws Exception {
        mvc.perform(get("/actuator/health/liveness").header("X-Correlation-ID","abc")).andExpect(header().string("X-Correlation-ID","abc")).andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("UP"));
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
            .andExpect(jsonPath("$.components.securitySchemes.jwt.scheme").value("bearer"));
        mvc.perform(get("/actuator/prometheus")).andExpect(status().isOk());
        mvc.perform(get("/api/events")).andExpect(status().isUnauthorized());
    }
}
