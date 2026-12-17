package io.pulse;
import java.io.IOException;
import java.util.UUID;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.core.annotation.Order;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Integer.MIN_VALUE+10)
class Correlation extends OncePerRequestFilter {
    private static final org.slf4j.Logger LOG = org.slf4j.LoggerFactory.getLogger(Correlation.class);
    protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)
            throws ServletException,IOException {
        String id = req.getHeader("X-Correlation-ID");
        if(id==null || !id.matches("[a-zA-Z0-9_-]{1,64}")) id=UUID.randomUUID().toString();
        res.setHeader("X-Correlation-ID",id);
        try(var ignored = MDC.putCloseable("correlationId",id)) {
            chain.doFilter(req,res);
            LOG.info("HTTP {} status {}",req.getMethod(),res.getStatus());
        }
    }
}
