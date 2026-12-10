# Deployment

## Docker Compose (default)
From `Media-Valut-AI/`:
```bash
docker compose up --build
```
Services/ports (per `docker-compose.yml`): frontend `3000`, backend `8080`, AI `8001`, Postgres `5432`, Redis `6379`.

## Isolated Verification Compose
`docker-compose.verify.yml` uses non-conflicting ports (frontend 13000, backend 18080, ai 18001, postgres 15432, redis 16379) and separate volumes/project. Use when default ports are occupied.

## Production Notes
- Set strong `JWT_SECRET` and DB credentials via env vars.
- Configure `CORS_ORIGINS` for the real frontend origin.
- Use persistent volumes for DB and uploads.
- Put HTTPS/TLS termination in front (reverse proxy).
- Review security config before exposing publicly (download endpoint is currently permitted).

## Validation Evidence
See `WSL_DOCKER_INFRASTRUCTURE_REPAIR_REPORT.md` and `INTEGRATION_VERIFICATION.md` in this docs folder for actual command/test evidence captured during validation.
