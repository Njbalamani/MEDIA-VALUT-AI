package com.mediavault.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity @Table(name="royalty_statements")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class RoyaltyStatement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="license_id", nullable=false)
    private License license;
    private Double grossRevenue;
    private Double royaltyRate;
    private Double amountDue;
    private String periodLabel;
    private String status;
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); if(status==null) status="PENDING"; }
}
