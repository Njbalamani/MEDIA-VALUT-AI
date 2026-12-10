# System Architecture

## Overview
MEDIA-VALUT-AI is a 3-tier web platform: React frontend, Spring Boot backend, FastAPI AI service, with H2/PostgreSQL persistence and local file storage.

## Component Architecture
```mermaid
flowchart TB
    subgraph Client
      B[Browser]
      FE[React SPA\nVite + TypeScript]
    end
    subgraph Backend[Spring Boot API :8080]
      SEC[JWT Security Filter]
      CTRL[Controllers]
      SVC[Services\nAsset/Auth/Audit/AiClient]
      REPO[JPA Repositories]
    end
    subgraph Data
      DB[(H2 dev / PostgreSQL docker)]
      STORE[(Upload Storage\nlocal disk / volume)]
    end
    subgraph AI[AI Service :8001]
      A1[FastAPI /health]
      A2[FastAPI /analyze\nPillow + perceptual hash]
    end
    B --> FE
    FE -->|HTTP JSON + JWT| SEC --> CTRL --> SVC
    SVC --> REPO --> DB
    SVC --> STORE
    SVC -->|multipart analyze| A2
    A2 --> SVC
```

## Module/Component Diagram
```mermaid
flowchart LR
    Auth[Auth Module] --- Assets[Asset Vault]
    Assets --- Own[Ownership]
    Assets --- Lic[Licensing]
    Assets --- Roy[Royalties]
    Assets --- Use[Usage & Compliance]
    Use --- Inc[Incidents]
    Use --- Notif[Notifications]
    Assets --- Copy[Copyright Records]
    Assets --- Proj[Projects]
    Assets --- Aud[Audit Log]
    Assets --- AI[AI Analysis]
```

## Database ER Diagram (implemented entities)
```mermaid
erDiagram
    USER ||--o{ MEDIA_ASSET : owns
    USER ||--o{ NOTIFICATION : receives
    MEDIA_ASSET ||--o{ OWNERSHIP_RECORD : has
    MEDIA_ASSET ||--o{ LICENSE : licensed_by
    MEDIA_ASSET ||--o{ ROYALTY_STATEMENT : generates
    MEDIA_ASSET ||--o{ USAGE_RECORD : used_in
    MEDIA_ASSET ||--o{ COPYRIGHT_RECORD : registered
    MEDIA_ASSET ||--o{ COMPLIANCE_INCIDENT : flagged
    MEDIA_ASSET }o--o| PROJECT : grouped_in
    USER ||--o{ PROJECT : creates
    USER ||--o{ AUDIT_LOG : acts
    LICENSE ||--o{ USAGE_RECORD : authorizes
    LICENSE ||--o{ COMPLIANCE_INCIDENT : related
    USAGE_RECORD ||--o{ COMPLIANCE_INCIDENT : triggers
```

## Deployment Architecture
```mermaid
flowchart LR
    subgraph Docker_Network
      FE[Nginx + React build :3000/80]
      BE[Spring Boot :8080]
      AI[FastAPI :8001]
      PG[(PostgreSQL :5432)]
      RD[(Redis :6379)]
      VOL[(uploads volume)]
    end
    User[Browser] --> FE
    FE -->|/api proxy| BE
    BE --> PG
    BE --> AI
    BE --> VOL
```

## Notes / Honesty
- Redis is provisioned in compose but not deeply wired into application business logic.
- AI is heuristic (metadata/perceptual hash), not legal proof and not a trained ownership model.
