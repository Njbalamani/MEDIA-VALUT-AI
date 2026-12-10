# MEDIA-VALUT-AI

![License](https://img.shields.io/badge/License-MIT-green.svg)
![Java](https://img.shields.io/badge/Java-21-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-brightgreen.svg)
![React](https://img.shields.io/badge/React-18-61DAFB.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688.svg)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg)

**MEDIA-VALUT-AI** is a full-stack digital media rights, licensing, and intellectual property management platform. It combines a Spring Boot backend, a React/TypeScript frontend, and a Python FastAPI AI analysis service to help teams register media assets, track ownership, manage licenses/royalties, record usage, and flag compliance risks.

> Repository layout: the complete application source lives in [`Media-Valut-AI/`](./Media-Valut-AI/).

---

## Overview

Digital media teams often manage assets, ownership claims, license terms, royalty records, and usage evidence across disconnected tools. MEDIA-VALUT-AI brings these workflows into one system with authenticated APIs, a web dashboard, audit logging, and an AI-assisted (heuristic) asset analysis signal.

## Problem Statement

- Media ownership and license evidence is fragmented and hard to audit.
- License expiry, unauthorized usage, and royalty tracking are manual and error-prone.
- Teams need a single place to register assets, verify integrity, and review compliance events.

## Objectives

- Provide a secure, role-aware platform for media asset registration and management.
- Track ownership, copyright records, licenses, royalties, and usage in a structured way.
- Detect flagged/unauthorized usage and create compliance incidents/notifications.
- Offer AI-assisted metadata/perceptual-hash analysis as a *discovery signal* (not legal proof).
- Support local development (H2) and containerized deployment (PostgreSQL/Redis/Compose).

## Proposed Solution

A modular web platform:
- **React + TypeScript** dashboard for operators/creators/admins.
- **Spring Boot (Java 21)** REST API with JWT auth, JPA persistence, and audit logging.
- **FastAPI (Python)** service for image metadata/perceptual-hash analysis.
- **PostgreSQL/Redis + Docker Compose** for containerized runtime; **H2** for zero-dependency local dev.

## Core Features

| Area | What it does (implemented) |
|---|---|
| Authentication | Register/login, JWT bearer auth, role-based access (ADMIN/CREATOR/USER), `/api/auth/me` |
| Asset vault | Upload media, list/search, detail view, secure download, SHA-256 integrity hash |
| Ownership & copyright | Ownership records and copyright/IP records per asset |
| Licensing | Create/list licenses, renew/revoke, expiry status handling, license templates |
| Royalties | Create/list royalty statements, mark paid, dashboard totals |
| Usage & compliance | Record usage, validate against license terms, flag unauthorized usage, auto-create compliance incident + notification, resolve incidents |
| AI analysis | FastAPI `/analyze` for image metadata + perceptual hash + tags; backend stores/displays result; heuristic disclaimer |
| Operations | Dashboard KPIs, notifications (read), projects/collections, audit log |
| Integrity | SHA-256 hash verification endpoint (exact-match integrity signal) |

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, Recharts, CSS |
| Backend | Java 21, Spring Boot 3.3, Spring Security, Spring Data JPA, Bean Validation, JJWT, Springdoc OpenAPI |
| AI Service | Python 3, FastAPI, Uvicorn, Pillow, NumPy |
| Data | H2 (dev), PostgreSQL 16 (docker profile), Redis 7 (compose service) |
| Infra | Docker / Docker Compose, Nginx (frontend container) |
| Testing | JUnit/Spring Boot Test, Pytest, Python API integration/smoke scripts |

## High-Level Architecture

```mermaid
flowchart LR
    U[User / Browser] --> FE[React + Vite Frontend]
    FE -->|REST /api + JWT| BE[Spring Boot Backend]
    BE --> DB[(H2 Dev / PostgreSQL Docker)]
    BE --> FS[(Local Upload Storage)]
    BE -->|/analyze multipart| AI[FastAPI AI Service]
    AI --> BE
    BE --> FE
    subgraph Docker Compose
      FEc[Frontend/Nginx] --- BEc[Backend] --- PG[(Postgres)] --- RD[(Redis)]
      BEc --- AIc[AI Service]
    end
```

## Application Screenshots

The UI ships with a landing/login flow, dashboard, asset vault/detail, licenses, royalties, usage, incidents, copyrights, templates, projects, and audit pages. (Run locally with the steps below to view the live UI; screenshots can be captured from the running app and placed in `Media-Valut-AI/docs/images/`.)

## Project Highlights

- Real end-to-end flows: auth -> upload -> AI analysis -> ownership/license/royalty/usage -> dashboard/audit.
- Compliance behavior is enforced server-side (license/usage validation creates incidents/notifications).
- Integrity check uses SHA-256; AI output is explicitly labeled as heuristic/discovery-only.
- Docker Compose config validated; isolated dockerized stack verified (see report in `Media-Valut-AI/docs/`).

## Installation (Quick)

```bash
# 1) AI service
cd Media-Valut-AI/ai-service
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8001

# 2) Backend
cd Media-Valut-AI/backend
mvn spring-boot:run

# 3) Frontend
cd Media-Valut-AI/frontend
npm install
npm run dev
```

Full instructions: [`Media-Valut-AI/docs/INSTALLATION.md`](./Media-Valut-AI/docs/INSTALLATION.md)

## Documentation

- [Technical README](./Media-Valut-AI/README.md)
- [Architecture](./Media-Valut-AI/docs/ARCHITECTURE.md)
- [System Design](./Media-Valut-AI/docs/SYSTEM_DESIGN.md)
- [Data Flow](./Media-Valut-AI/docs/DATA_FLOW.md)
- [Installation](./Media-Valut-AI/docs/INSTALLATION.md)
- [API Documentation](./Media-Valut-AI/docs/API_DOCUMENTATION.md)
- [Deployment](./Media-Valut-AI/docs/DEPLOYMENT.md)

## Author

**N J Bala Manikantan**  
GitHub: [Njbalamani](https://github.com/Njbalamani)

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.
