package com.mediavault.model;
import jakarta.persistence.*; import lombok.*; import java.time.Instant; import java.time.LocalDate;
@Entity @Table(name="copyright_records") @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CopyrightRecord {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="asset_id", nullable=false) private MediaAsset asset;
    @Column(nullable=false) private String rightsHolderName;
    private String creatorName;
    private String registrationNumber;
    private String jurisdiction;
    private LocalDate registrationDate;
    private String documentationRef;
    @Column(length=2000) private String notes;
    private String status; // RECORDED, VERIFIED, DISPUTED
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); if(status==null) status="RECORDED"; }
}
