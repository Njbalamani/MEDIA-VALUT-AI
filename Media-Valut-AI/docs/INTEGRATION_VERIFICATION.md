# Integration Verification Report (MediaVault AI) — Updated

## Scope
Local Windows verification (dev profile). Docker daemon is available now (`docker version` reports 29.9.3; Desktop processes running) and `docker compose config` validates, but **full container runtime stack was not executed end-to-end** in this pass (to avoid disrupting other local services/ports and due to time). Dev verification used the real running backend (H2) + real AI service.

## What was added/expanded in this pass (real, wired)
- **Usage/Compliance (expanded):** flagged usage now auto-creates a `ComplianceIncident` (OPEN/HIGH) and a `Notification`; incident resolve endpoint; dashboard exposes `openIncidents`.
- **Copyright/IP workspace:** `CopyrightRecord` entity + `POST/GET /api/copyrights` + UI page.
- **License templates:** `LicenseTemplate` + `POST/GET /api/templates` + UI page.
- **Projects/collections:** `Project` + `POST/GET /api/projects` + UI page.
- **Forensics (integrity):** `POST /api/assets/{id}/verify-hash` (SHA-256 exact-match check) + stored hash; clear "integrity signal, not legal proof" messaging.
- **Notifications:** `GET /api/notifications`, `POST /api/notifications/{id}/read`.
- **Frontend:** new pages (Incidents, Copyright/IP, Templates, Projects) + nav/routes; dashboard shows open incidents; API client extended.

## Build / test results (actual)
| Component | Command | Result |
|---|---|---|
| Backend build | `mvn -q -DskipTests package` | PASS |
| Backend tests | `mvn test` | PASS — Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 |
| AI tests | `python -m pytest -q` (ai-service) | PASS — 2 passed, 1 warning (previous pass) |
| Frontend build | `npm run build` | PASS (bundle size warning only) |
| Docker compose config | `docker compose config --quiet` | PASS (config validates) |

## Live API smoke (real HTTP, backend+AI running)
- Regression suite `scripts/api_integration_test.py` (BASE http://127.0.0.1:8082): **22 passed, 0 failed** (auth, upload/download, AI detail, ownership, license create/expire, royalty calc, dashboard, audit, AI health, persistence).
- New-feature smoke `scripts/smoke3.py`: PASS for upload, copyright add/list, template create/list, flagged-usage auto-incident, incident resolve, notifications list/read, hash-verify match+mismatch, project create/list, dashboard openIncidents.

## Security/behavior notes
- JWT auth enforced server-side; invalid login 401; unauth/invalid token blocked (401/403). Public register cannot self-assign ADMIN.
- SHA-256 stored per asset; verify-hash endpoint confirms exact integrity (not ownership/legal proof). AI responses labeled heuristic/discovery-only.
- Files stored on local disk (`uploads/`), served via controlled endpoint.

## Honest limitations / NOT VERIFIED
- **Docker runtime stack not fully executed** (containers not brought up end-to-end in this pass) — compose config validates; Docker daemon available.
- **PostgreSQL/Redis not runtime-verified** (dev used H2). Production profile exists but not proven live.
- **Playwright browser E2E not executed** (not installed/run).
- No real object storage/S3, signed URLs, malware scan, real payments, WebSocket/MQTT, Redis cache/rate-limit wiring, or embedding-based semantic search model.
- AI is heuristic (metadata/perceptual hash) — not legal proof; no trained ownership model.
- Frontend bundle size warning (not code-split).

## Final status
**PARTIALLY VERIFIED — SOME CHECKS REMAIN**
Core flows + new compliance/IP/template/project/forensics features are verified by real requests. Docker/Postgres/Redis runtime and Playwright E2E remain unverified.
