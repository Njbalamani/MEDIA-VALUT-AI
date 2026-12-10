package com.mediavault.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity @Table(name="media_assets")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MediaAsset {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false)
    private String title;
    @Column(length=2000)
    private String description;
    @Column(nullable=false)
    private String mediaType;
    private String originalFilename;
    private String storagePath;
    private String contentType;
    private Long sizeBytes;
    private String tags;
    private String sha256;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="owner_id")
    private User owner;
    private Integer versionNumber;
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); if(versionNumber==null) versionNumber=1; }
}
