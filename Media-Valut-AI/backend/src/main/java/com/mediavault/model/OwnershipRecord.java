package com.mediavault.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity @Table(name="ownership_records")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OwnershipRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="asset_id", nullable=false)
    private MediaAsset asset;
    @Column(nullable=false)
    private String rightsHolderName;
    private String rightsHolderEmail;
    private Double ownershipPercent;
    private String proofReference;
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); }
}
