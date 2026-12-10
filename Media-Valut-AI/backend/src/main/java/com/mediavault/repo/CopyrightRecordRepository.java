package com.mediavault.repo;
import com.mediavault.model.CopyrightRecord;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CopyrightRecordRepository extends JpaRepository<CopyrightRecord, Long> {
    java.util.List<com.mediavault.model.CopyrightRecord> findByAssetIdOrderByCreatedAtDesc(Long assetId);
}
