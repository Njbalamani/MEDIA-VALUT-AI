# Data Flow

## Media Upload & Analysis
```mermaid
flowchart LR
    U[User] --> FE[Frontend]
    FE -->|multipart upload| BE[Backend]
    BE -->|save bytes| FS[(File Storage)]
    BE -->|SHA-256 + metadata| DB[(Database)]
    BE -->|POST /analyze| AI[AI Service]
    AI -->|metadata/hash/tags + disclaimer| BE
    BE -->|store AI result| DB
    BE -->|AssetResponse| FE
```

## Usage Compliance Flow
```mermaid
flowchart TB
    A[Record usage request] --> B[Load license + asset]
    B --> C{Valid per terms?}
    C -->|Yes| D[Save usage AUTHORIZED]
    C -->|No| E[Save usage FLAGGED]
    E --> F[Create ComplianceIncident OPEN/HIGH]
    E --> G[Create Notification]
    D --> H[Audit log]
    F --> H
    G --> H
```

## Auth Flow
```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant DB as DB
    U->>FE: credentials
    FE->>BE: POST /api/auth/login
    BE->>DB: find user + verify BCrypt
    BE-->>FE: JWT token
    FE->>BE: /api/* with Authorization: Bearer
    BE->>BE: JwtAuthFilter validates
    BE-->>FE: response
```
