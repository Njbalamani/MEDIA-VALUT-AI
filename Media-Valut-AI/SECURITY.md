# Security Policy

## Supported Version
The `main` branch is the actively maintained version.

## Reporting a Vulnerability
Please do not open public issues for sensitive security reports. Contact the maintainer via GitHub with:
- description of the issue
- reproduction steps / impact
- suggested fix (if available)

## Security Notes
- JWT secret and DB credentials must be provided via environment variables in real deployments.
- Do not commit `.env` files, API keys, credentials, or private media.
- Review CORS and endpoint exposure before public deployment.
