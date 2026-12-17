package io.pulse;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class ReportsTest {
    @Test void rejectsUnboundedPages() {
        var reports = new Reports(null,null);
        assertThrows(IllegalArgumentException.class,()->reports.list(null,null,0,101));
        assertThrows(IllegalArgumentException.class,()->reports.list(null,null,-1,50));
    }
}
