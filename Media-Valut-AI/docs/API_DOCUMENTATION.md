# API Documentation

Base URL (dev): `http://localhost:8080`
Auth: `Authorization: Bearer <JWT>` for protected endpoints.

## Auth
| Method | Path | Auth | Description |
|---|---|---:|---|
| POST | /api/auth/register | no | Register (cannot self-assign ADMIN) |
| POST | /api/auth/login | no | Login, returns JWT |
| GET | /api/auth/me | yes | Current user |

## Assets
| Method | Path | Auth | Description |
|---|---|---:|---|
| POST | /api/assets | yes | Upload media (multipart `file`, `title`, `description`) |
| GET | /api/assets?q= | yes | List/search assets |
| GET | /api/assets/{id} | yes | Asset detail (ownership/licenses/royalties/usage/copyrights) |
| GET | /api/assets/{id}/download | permitted | Download stored file |
| POST | /api/assets/{id}/ownership | yes | Add ownership record |
| POST | /api/assets/{id}/verify-hash | yes | Verify SHA-256 integrity |

## Licenses / Royalties
| Method | Path | Auth | Description |
|---|---|---:|---|
| POST | /api/licenses | yes | Create license |
| GET | /api/licenses?assetId= | yes | List licenses |
| POST | /api/licenses/{id}/action | yes | Renew/revoke (`action=RENEW|REVOKE`) |
| POST | /api/royalties | yes | Create royalty |
| GET | /api/royalties?assetId= | yes | List royalties |
| POST | /api/royalties/{id}/pay | yes | Mark royalty paid |

## Usage / Compliance / IP
| Method | Path | Auth | Description |
|---|---|---:|---|
| POST | /api/usage | yes | Record usage (validates license -> AUTHORIZED/FLAGGED) |
| GET | /api/usage?assetId= | yes | List usage |
| GET | /api/incidents?assetId=&status= | yes | List compliance incidents |
| POST | /api/incidents/{id}/resolve | yes | Resolve incident |
| POST | /api/copyrights | yes | Add copyright record |
| GET | /api/copyrights?assetId= | yes | List copyright records |

## Templates / Projects / Notifications / Ops
| Method | Path | Auth | Description |
|---|---|---:|---|
| POST/GET | /api/templates | yes | License templates |
| POST/GET | /api/projects | yes | Projects/collections |
| GET | /api/notifications | yes | Notifications |
| POST | /api/notifications/{id}/read | yes | Mark notification read |
| GET | /api/dashboard | yes | Dashboard KPIs |
| GET | /api/audit | yes | Audit logs |
| GET | /api/ai/health | yes | AI service health (proxied) |

## AI Service (internal)
- `GET http://localhost:8001/health`
- `POST http://localhost:8001/analyze` (multipart `file`, `filename`, `contentType`)

> Note: AI response is a heuristic/discovery signal, not legal proof of infringement/ownership.
