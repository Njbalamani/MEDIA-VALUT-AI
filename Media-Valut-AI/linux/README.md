# MediaVault AI Linux Notes
- Scripts in `linux/scripts/` are provided for health checks and backups; validate on target Ubuntu host.
- `systemd` unit is a reference for running the backend jar.
- Nginx config proxies frontend and /api to backend.
- Ensure `uploads/` has restricted permissions (e.g., 750) and is owned by service user.
- Use UFW to allow only 80/443 and required internal ports.
