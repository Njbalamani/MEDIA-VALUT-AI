package com.mediavault.model;
import jakarta.persistence.*; import lombok.*; import java.time.Instant;
@Entity @Table(name="compliance_incidents") @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ComplianceIncident {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="asset_id") private MediaAsset asset;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="license_id") private License license;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="usage_id") private UsageRecord usageRecord;
    @Column(nullable=false) private String severity; // LOW,MEDIUM,HIGH
    @Column(nullable=false) private String status; // OPEN,INVESTIGATING,RESOLVED,DISMISSED
    @Column(length=2000) private String summary;
    @Column(length=2000) private String resolutionNotes;
    private String assignedTo;
    private Instant createdAt; private Instant resolvedAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); if(status==null) status="OPEN"; if(severity==null) severity="MEDIUM"; }
}
