package com.mediavault.repo;
import com.mediavault.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
public interface ProjectRepository extends JpaRepository<Project, Long> {
    @Query("select p from Project p left join fetch p.owner order by p.createdAt desc")
    List<Project> findAllByOrderByCreatedAtDesc();
}
