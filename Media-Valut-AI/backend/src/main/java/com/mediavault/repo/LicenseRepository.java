package com.mediavault.repo;
import com.mediavault.model.License;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface LicenseRepository extends JpaRepository<License, Long> {
    List<License> findByAssetIdOrderByCreatedAtDesc(Long assetId);
    List<License> findAllByOrderByCreatedAtDesc();
}
