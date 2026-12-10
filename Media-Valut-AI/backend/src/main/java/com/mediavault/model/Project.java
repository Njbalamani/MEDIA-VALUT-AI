package com.mediavault.model;
import jakarta.persistence.*; import lombok.*; import java.time.Instant;
@Entity @Table(name="projects") @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Project {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false) private String name;
    @Column(length=2000) private String description;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="owner_id") private User owner;
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); }
}
