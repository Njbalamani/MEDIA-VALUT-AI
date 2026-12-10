package com.mediavault.repo;
import com.mediavault.model.OwnershipRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface OwnershipRecordRepository extends JpaRepository<OwnershipRecord, Long> {
    List<OwnershipRecord> findByAssetId(Long assetId);
}
