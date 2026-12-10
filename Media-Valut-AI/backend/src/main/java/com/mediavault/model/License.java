package com.mediavault.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.Instant;

@Entity @Table(name="licenses")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class License {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="asset_id", nullable=false)
    private MediaAsset asset;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="licensee_id")
    private User licensee;
    private String licenseeName;
    @Column(nullable=false)
    private String licenseType;
    private String usageCategory;
    private String territory;
    private boolean commercialAllowed;
    private LocalDate startDate;
    private LocalDate endDate;
    private Double royaltyRate;
    private Double flatFee;
    private String status;
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); if(status==null) status="ACTIVE"; }
}
