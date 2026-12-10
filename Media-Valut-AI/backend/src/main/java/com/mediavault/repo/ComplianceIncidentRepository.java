package com.mediavault.repo;
import com.mediavault.model.ComplianceIncident;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ComplianceIncidentRepository extends JpaRepository<ComplianceIncident, Long> {
    java.util.List<com.mediavault.model.ComplianceIncident> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
}
