package com.mediavault.repo;
import com.mediavault.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    java.util.List<com.mediavault.model.Notification> findTop50ByOrderByCreatedAtDesc();
}
