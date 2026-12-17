package io.pulse;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
class Errors {
    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail conflict() { return ProblemDetail.forStatus(409); }

    @ExceptionHandler({MethodArgumentNotValidException.class,IllegalArgumentException.class})
    ProblemDetail invalid() { return ProblemDetail.forStatus(400); }

    @ExceptionHandler(ResponseStatusException.class)
    ProblemDetail rejected(ResponseStatusException e) {
        return ProblemDetail.forStatus(e.getStatusCode());
    }
}
