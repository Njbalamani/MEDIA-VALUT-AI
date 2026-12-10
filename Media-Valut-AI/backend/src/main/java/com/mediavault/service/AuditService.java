package com.mediavault.service;
import com.mediavault.model.AuditLog;
import com.mediavault.repo.AuditLogRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuditService {
    private final AuditLogRepository repo;
    public AuditService(AuditLogRepository repo) { this.repo = repo; }
    public void log(String actor, String action, String details) {
        repo.save(AuditLog.builder().actorEmail(actor).action(action).details(details).build());
    }
    public List<AuditLog> recent() { return repo.findTop50ByOrderByAtDesc(); }
}
