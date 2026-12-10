package com.mediavault.repo;
import com.mediavault.model.RoyaltyStatement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface RoyaltyStatementRepository extends JpaRepository<RoyaltyStatement, Long> {
    List<RoyaltyStatement> findByLicenseId(Long licenseId);
    List<RoyaltyStatement> findAllByOrderByCreatedAtDesc();
}
