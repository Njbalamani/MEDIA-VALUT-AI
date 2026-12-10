# System Design

## Design Goals
- Secure CRUD for media rights/licensing records.
- Clear separation: UI / API / AI analysis / persistence.
- Local-dev simplicity (H2) and containerized deployment (Postgres).

## Backend Design
- **API layer:** Spring MVC controllers (`AuthController`, `AssetController`) expose REST endpoints.
- **Service layer:** `AssetService` holds business rules (asset storage, license/usage validation, incident/notification creation, dashboard aggregation). `AuthService` handles register/login/JWT.
- **Data layer:** Spring Data JPA repositories per entity.
- **Security:** Stateless JWT (`JwtService`, `JwtAuthFilter`, `SecurityConfig`). Passwords hashed with BCrypt.
- **Storage:** Files saved to configured upload dir; DB stores metadata/hash/path.

## Frontend Design
- React SPA with protected routes.
- `api.ts` centralizes HTTP calls, token storage, and base URL (`VITE_API_BASE`).
- Pages map to backend domains (assets/licenses/royalties/usage/incidents/copyrights/templates/projects/audit).

## AI Service Design
- FastAPI single service.
- `/analyze` accepts multipart file; returns deterministic metadata/hash/tags and disclaimer.
- Called by backend `AiClient` during upload.

## Key Business Rule (Usage Compliance)
When usage is recorded, backend validates against license terms (asset match, active status, date window, channel/territory/media constraints). Result is `AUTHORIZED` or `FLAGGED`; flagged usage creates a HIGH/OPEN `ComplianceIncident` and a `Notification`.

## Configuration
- Profiles: default (H2) and `docker` (PostgreSQL). Env-driven CORS/DB/AI/upload/JWT.
