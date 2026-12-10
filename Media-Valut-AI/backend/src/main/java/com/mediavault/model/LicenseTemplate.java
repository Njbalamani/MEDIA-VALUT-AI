package com.mediavault.model;
import jakarta.persistence.*; import lombok.*; import java.time.Instant;
@Entity @Table(name="license_templates") @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LicenseTemplate {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false) private String name;
    private String licenseType; private String usageCategory; private String territory;
    private boolean commercialAllowed; private Integer defaultDurationDays;
    private Double defaultRoyaltyRate; private Double defaultFlatFee;
    @Column(length=2000) private String termsSummary;
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); }
}
