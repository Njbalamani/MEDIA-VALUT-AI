package com.mediavault.repo;
import com.mediavault.model.MediaAsset;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface MediaAssetRepository extends JpaRepository<MediaAsset, Long> {
    List<MediaAsset> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<MediaAsset> findAllByOrderByCreatedAtDesc();
}
