package com.mediavault.model;
import jakarta.persistence.*; import lombok.*; import java.time.Instant;
@Entity @Table(name="notifications") @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    private String recipientEmail;
    @Column(nullable=false) private String type;
    @Column(nullable=false, length=2000) private String message;
    private String refType; private Long refId;
    private boolean readFlag;
    private Instant createdAt;
    @PrePersist void onCreate(){ if(createdAt==null) createdAt=Instant.now(); }
}
