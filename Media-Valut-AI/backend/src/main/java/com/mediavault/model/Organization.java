package com.mediavault.model;
import jakarta.persistence.*; import lombok.*; import java.time.Instant;
@Entity @Table(name="organizations") @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Organization {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false) private String name;
    private String type; // CREATOR, CUSTOMER, PARTNER
    private String contactEmail;
    private String status; // ACTIVE,SUSPENDED
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); if(status==null) status="ACTIVE"; if(type==null) type="CUSTOMER"; }
}
