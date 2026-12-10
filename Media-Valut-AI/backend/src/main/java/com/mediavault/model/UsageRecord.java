package com.mediavault.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity @Table(name="usage_records")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UsageRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="asset_id", nullable=false)
    private MediaAsset asset;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="license_id")
    private License license;
    private String usedBy;
    private String usageType;
    private String territory;
    private String notes;
    private boolean authorized;
    private String authorizationNote;
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); }
}
