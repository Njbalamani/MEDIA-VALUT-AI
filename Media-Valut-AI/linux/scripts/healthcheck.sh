#!/usr/bin/env bash
set -euo pipefail
echo "=== MediaVault AI health check ==="
echo "[backend]"; curl -sf http://localhost:8080/actuator/health || echo "backend down"
echo "[ai]"; curl -sf http://localhost:8001/health || echo "ai down"
echo "[frontend]"; curl -sf -o /dev/null -w "%{http_code}" http://localhost:5173 || echo "frontend down"
