package com.mediavault.repo;
import com.mediavault.model.UsageRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface UsageRecordRepository extends JpaRepository<UsageRecord, Long> {
    List<UsageRecord> findAllByOrderByCreatedAtDesc();
    List<UsageRecord> findByAssetIdOrderByCreatedAtDesc(Long assetId);
}
