# MEDIA-VALUT-AI ? Technical Documentation

![License](https://img.shields.io/badge/License-MIT-green.svg)
![Java](https://img.shields.io/badge/Java-21-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-brightgreen.svg)
![React](https://img.shields.io/badge/React-18-61DAFB.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688.svg)

> Complete engineering documentation for the MEDIA-VALUT-AI platform. For the project landing page, see the [root README](../README.md).

## Table of Contents
- [1. Project Introduction](#1-project-introduction)
- [2. Problem Statement](#2-problem-statement)
- [3. Project Objectives](#3-project-objectives)
- [4. Proposed Solution](#4-proposed-solution)
- [5. Feature Descriptions](#5-feature-descriptions)
- [6. Technology Stack](#6-technology-stack)
- [7. System Architecture](#7-system-architecture)
- [8. Frontend Architecture](#8-frontend-architecture)
- [9. Backend Architecture](#9-backend-architecture)
- [10. Database Architecture](#10-database-architecture)
- [11. AI/ML Architecture](#11-aiml-architecture)
- [12. Media Processing Architecture](#12-media-processing-architecture)
- [13. Upload & Storage Architecture](#13-upload--storage-architecture)
- [14. Media Library & Organization](#14-media-library--organization)
- [15. Search & Metadata](#15-search--metadata)
- [16. User Roles & Permissions](#16-user-roles--permissions)
- [17. Application Workflow](#17-application-workflow)
- [18. Data Flow](#18-data-flow)
- [19. External Integrations](#19-external-integrations)
- [20. Database Design](#20-database-design)
- [21. Installation Prerequisites](#21-installation-prerequisites)
- [22. Environment Configuration](#22-environment-configuration)
- [23. Step-by-Step Installation](#23-step-by-step-installation)
- [24. Running the Application](#24-running-the-application)
- [25. API Documentation](#25-api-documentation)
- [26. Testing](#26-testing)
- [27. Deployment](#27-deployment)
- [28. Security Considerations](#28-security-considerations)
- [29. File Validation & Error Handling](#29-file-validation--error-handling)
- [30. Troubleshooting](#30-troubleshooting)
- [31. Future Enhancements](#31-future-enhancements)
- [32. Contribution Guidelines](#32-contribution-guidelines)
- [33. Author](#33-author)
- [34. License](#34-license)

## 1. Project Introduction
MEDIA-VALUT-AI is a digital media rights, licensing, and intellectual property management platform. It provides a web dashboard and REST API for registering media assets, tracking ownership/copyright, issuing licenses, calculating/recording royalties, logging usage, and managing compliance incidents.

## 2. Problem Statement
Organizations handling digital media need to prove who owns an asset, what license terms apply, where it was used, and whether usage was authorized. In practice this information is scattered across files, spreadsheets, and email, making audits slow and compliance risky.

## 3. Project Objectives
- Centralize media asset registration with secure storage and integrity hashing (SHA-256).
- Manage ownership/copyright claims and license lifecycle (create/renew/revoke/expiry).
- Track royalty statements and payment state.
- Record usage events and flag unauthorized/term-violating usage.
- Provide auditability (audit log) and operator notifications.
- Provide AI-assisted metadata/perceptual-hash analysis as a discovery signal (explicitly not legal proof).

## 4. Proposed Solution
A 3-tier application:
- **Frontend** (React/TypeScript/Vite): authenticated UI for dashboard, assets, licenses, royalties, usage, incidents, copyrights, templates, projects, audit.
- **Backend** (Spring Boot/Java 21): JWT-secured REST API, business rules, JPA persistence, file storage, audit/notifications.
- **AI Service** (FastAPI/Python): image analysis endpoint returning metadata + perceptual hash + tags + disclaimer.

## 5. Feature Descriptions
### Authentication & Users
- Register (`/api/auth/register`), login (`/api/auth/login`), current user (`/api/auth/me`).
- JWT bearer tokens; stateless server-side security.
- Roles: `ADMIN`, `CREATOR`, `USER`. Public registration cannot self-assign ADMIN (enforced server-side).

### Media Asset Vault
- Multipart upload (`POST /api/assets`) with stored SHA-256 hash.
- List/search (`GET /api/assets?q=`), detail (`GET /api/assets/{id}`), download (`GET /api/assets/{id}/download`).
- AI analysis is invoked during upload for supported analysis; result stored with asset.

### Ownership & Copyright
- Add/list ownership records per asset (`/api/assets/{id}/ownership`).
- Create/list copyright records (`/api/copyrights`, filter by assetId).

### Licensing
- Create/list licenses (`/api/licenses`), including terms (territory/media/channel/exclusivity/dates/rate).
- Actions: renew/revoke (`POST /api/licenses/{id}/action`).
- Expiry-aware status; dashboard counts active/expiring licenses.
- License templates (`/api/templates`) for reusable terms.

### Royalties
- Create/list royalty statements (`/api/royalties`), mark paid (`POST /api/royalties/{id}/pay`).
- Dashboard totals outstanding royalty.

### Usage & Compliance
- Record usage (`POST /api/usage`) with license validation; status becomes `AUTHORIZED` or `FLAGGED`.
- Flagged usage auto-creates a `ComplianceIncident` (OPEN/HIGH) and a `Notification`.
- Incidents list/resolve (`/api/incidents`, `/api/incidents/{id}/resolve`).

### Notifications, Projects, Audit
- Notifications list/read (`/api/notifications`, `/api/notifications/{id}/read`).
- Projects/collections (`/api/projects`).
- Audit log (`/api/audit`) for key actions.

### Integrity / Forensics
- `POST /api/assets/{id}/verify-hash` compares provided SHA-256 to stored hash (exact integrity signal; not legal proof).

## 6. Technology Stack
| Component | Technology | Role |
|---|---|---|
| Frontend | React 18, TypeScript, Vite | SPA UI |
| Routing | React Router 6 | Client-side routes |
| Charts | Recharts | Dashboard charts |
| Backend | Spring Boot 3.3 (Web, Security, Data JPA, Validation, Actuator) | REST API/business logic |
| Auth | JJWT (jjwt-api/impl/jackson) | JWT signing/validation |
| DB (dev) | H2 (file) | Zero-dependency local dev |
| DB (docker) | PostgreSQL 16 | Containerized persistence |
| Cache/queue infra | Redis 7 (compose service) | Provisioned in compose (not deeply wired in app logic) |
| AI service | FastAPI, Uvicorn, Pillow, NumPy | Heuristic image analysis |
| API docs | springdoc-openapi | Swagger UI |
| Build | Maven, npm | Backend/frontend builds |
| Containers | Docker, Docker Compose, Nginx | Packaging/runtime |

## 7. System Architecture
See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Core flow: Browser -> React SPA -> Spring Boot `/api/*` -> JPA DB + local storage; backend calls AI service `/analyze` during upload.

## 8. Frontend Architecture
- Entry: `src/main.tsx` mounts `App.tsx`.
- `App.tsx`: route definitions (landing/login/protected app routes).
- `Layout.tsx`: shell/nav.
- `api.ts`: central fetch wrapper (`VITE_API_BASE`, Bearer token from localStorage).
- Pages: Dashboard, Assets, AssetDetail, Upload, Licenses, Royalties, Usage, Incidents, Copyrights, Templates, Projects, Audit, Landing, Login.

## 9. Backend Architecture
- `MediaVaultApplication.java`: Spring Boot entry.
- `controller/`: `AuthController`, `AssetController` (assets/licenses/royalties/usage/copyrights/templates/notifications/projects/dashboard/audit/ai-health), `ApiExceptionHandler`.
- `service/`: `AuthService`, `AssetService` (core business rules), `AiClient`, `AuditService`.
- `security/`: `SecurityConfig` (stateless JWT, route rules), `JwtAuthFilter`, `JwtService`.
- `model/` + `repo/`: JPA entities/repositories.
- `config/SeedConfig.java`: seeds default admin/creator users.

## 10. Database Architecture
- Dev profile: H2 file DB (`jdbc:h2:file:./data/mediavault`), schema auto-updated (`ddl-auto: update`).
- Docker profile: PostgreSQL (`application-docker.yml`), same JPA model.
- Files stored on disk (`uploads/` / configured `app.storage.upload-dir`), DB stores metadata + hash + path.

## 11. AI/ML Architecture
The AI service is **heuristic** (not a trained ownership model):
- `GET /health` returns status + disclaimer.
- `POST /analyze` (multipart): computes SHA-256, size/type; for images computes width/height/format and a perceptual hash (`_phash_like`) and suggested tags. Returns a clear disclaimer: "AI analysis is a heuristic signal for discovery only. It is NOT proof of copyright infringement or legal ownership."
- No embedding model, no face/object recognition training, no audio/video fingerprinting pipeline implemented.

## 12. Media Processing Architecture
- **Images:** metadata + perceptual hash + tags (implemented in AI service).
- **Audio/Video/Documents:** upload supported; AI returns basic kind/tags/placeholder metadata note (no deep waveform/frame fingerprinting).
- **Integrity:** SHA-256 computed at upload and verifiable via API.

## 13. Upload & Storage Architecture
- Upload: multipart to backend -> backend stores file to local disk (`app.storage.upload-dir`) -> computes SHA-256 -> calls AI service -> persists `MediaAsset` + audit.
- Download: controlled endpoint reads stored file from disk.
- Docker compose mounts `uploads` volume for backend.

## 14. Media Library & Organization
- Asset list with search query (`q`), asset detail view, projects/collections (`Project` entity/endpoints), dashboard KPIs.

## 15. Search & Metadata
- Text search over assets via `q` parameter.
- AI-extracted metadata/tags/perceptual hash stored on asset (when available).
- No vector/semantic embedding search.

## 16. User Roles & Permissions
| Role | Capabilities |
|---|---|
| ADMIN | Full access; seeded admin account |
| CREATOR | Authenticated platform access; seeded creator account |
| USER | Authenticated platform access (role-limited by business rules where applied) |

Notes: `/api/auth/**`, actuator, swagger, h2-console permitted by security config; other APIs require authentication; `/api/assets/*/download` is permitted by current security rule. Register rejects self-assigned ADMIN.

## 17. Application Workflow
```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant AI as AI Service
    participant DB as DB/Storage
    U->>FE: Login
    FE->>BE: POST /api/auth/login
    BE-->>FE: JWT
    U->>FE: Upload asset
    FE->>BE: POST /api/assets (multipart + JWT)
    BE->>DB: store file + SHA-256
    BE->>AI: POST /analyze
    AI-->>BE: metadata/hash/tags/disclaimer
    BE->>DB: save asset + audit
    BE-->>FE: AssetResponse
    U->>FE: Record usage
    FE->>BE: POST /api/usage
    BE->>DB: validate license -> usage + incident/notification (if flagged)
    BE-->>FE: Usage record
```

## 18. Data Flow
See [docs/DATA_FLOW.md](docs/DATA_FLOW.md).

## 19. External Integrations
- **Internal service integration:** Backend -> AI FastAPI service (HTTP). 
- **No external cloud storage/payment/third-party API integrations** are implemented (no S3/GCS, no Stripe, no external copyright registry).

## 20. Database Design
Main entities (JPA): `User`, `MediaAsset`, `OwnershipRecord`, `License`, `LicenseTemplate`, `RoyaltyStatement`, `UsageRecord`, `AuditLog`, `CopyrightRecord`, `ComplianceIncident`, `Notification`, `Project`, `Organization`.
See ER diagram in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 21. Installation Prerequisites
- Java 21 (JDK)
- Maven 3.9+
- Node.js 20+ and npm
- Python 3.11+ (3.12 tested)
- Docker + Docker Compose (optional, for containerized run)

## 22. Environment Configuration
Backend (`application.yml` / env vars):
- `SERVER_PORT` (default 8080)
- `DB_*` / `spring.datasource.*` (docker profile uses `DB_HOST/PORT/NAME/USER/PASSWORD`)
- `AI_BASE_URL` (default `http://localhost:8001`)
- `CORS_ORIGINS` (default `http://localhost:5173,http://localhost:3000`)
- `UPLOAD_DIR` (default `uploads`)
- `JWT_SECRET`, `JWT_EXPIRATION_MS`

Frontend:
- `VITE_API_BASE` (default `http://localhost:8080`)

## 23. Step-by-Step Installation
```bash
# from Media-Valut-AI/
# AI service
cd ai-service
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Backend
cd ../backend
mvn -DskipTests package

# Frontend
cd ../frontend
npm install
```

## 24. Running the Application
```bash
# Terminal 1 (AI)
cd ai-service
uvicorn app.main:app --host 0.0.0.0 --port 8001

# Terminal 2 (Backend)
cd backend
mvn spring-boot:run

# Terminal 3 (Frontend)
cd frontend
npm run dev
```
- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Swagger: http://localhost:8080/swagger-ui.html
- AI health: http://localhost:8001/health

Default seeded users: `admin@mediavault.ai` / `Admin@123` (ADMIN), `creator@mediavault.ai` / `Creator@123` (CREATOR).

## 25. API Documentation
See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md). Swagger UI is available when backend is running.

## 26. Testing
```bash
# Backend
cd backend
mvn test

# AI service
cd ai-service
python -m pytest -q

# Frontend build (typecheck + build)
cd frontend
npm run build
```
Integration smoke scripts (require running backend): `scripts/api_integration_test.py`, `scripts/smoke2.py`, `scripts/smoke3.py` (`BASE` env var).

## 27. Deployment
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Docker Compose files: `docker-compose.yml` (default ports) and `docker-compose.verify.yml` (isolated verification ports).

## 28. Security Considerations
- JWT stateless auth; passwords stored as BCrypt hashes.
- Role-based model; registration cannot self-assign ADMIN.
- CORS configured via env/config.
- File uploads stored server-side with controlled download endpoint; SHA-256 integrity recorded.
- Do not commit secrets; use `.env`/env vars (see `.env.example`).
- AI output is labeled heuristic/discovery-only (not legal proof).

## 29. File Validation & Error Handling
- Upload endpoint accepts multipart file; backend stores bytes, hashes, and records metadata.
- API errors return structured JSON via `ApiExceptionHandler`.
- Frontend shows API errors; protected routes require login.

## 30. Troubleshooting
- **Port in use:** change `server.port` / Vite port / compose port mapping.
- **CORS:** set `CORS_ORIGINS` / `app.cors.allowed-origins` to frontend origin.
- **AI unavailable:** backend still runs; asset analysis fields may be missing; check `AI_BASE_URL` and AI `/health`.
- **Docker engine issues on Windows:** see `docs/WSL_DOCKER_INFRASTRUCTURE_REPAIR_REPORT.md`.

## 31. Future Enhancements
- S3/object storage + signed URLs.
- Real embedding/fingerprint-based similarity search (image/audio/video).
- Payment gateway integration for royalties.
- Fine-grained org/tenant isolation across all resources.
- Background workers/queues and Redis-backed caching/rate limiting.
- Playwright end-to-end UI tests and CI pipeline.

## 32. Contribution Guidelines
See [CONTRIBUTING.md](CONTRIBUTING.md).

## 33. Author
**N J Bala Manikantan**  
GitHub: https://github.com/Njbalamani

## 34. License
MIT License - see [LICENSE](LICENSE).
