# Installation

## Prerequisites
- Java 21 (JDK)
- Maven 3.9+
- Node.js 20+ / npm
- Python 3.11+ (3.12 tested)
- (Optional) Docker Desktop + Docker Compose

## 1. Clone
```bash
git clone https://github.com/Njbalamani/MEDIA-VALUT-AI.git
cd MEDIA-VALUT-AI/Media-Valut-AI
```

## 2. AI Service
```bash
cd ai-service
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/mac: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8001
```
Health: `GET http://localhost:8001/health`

## 3. Backend
```bash
cd backend
mvn spring-boot:run
```
Backend: `http://localhost:8080` (Swagger: `/swagger-ui.html`)

## 4. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend: `http://localhost:5173`

## Default Users
- `admin@mediavault.ai` / `Admin@123` (ADMIN)
- `creator@mediavault.ai` / `Creator@123` (CREATOR)

## Environment Variables (key)
- Backend: `AI_BASE_URL`, `CORS_ORIGINS`, `UPLOAD_DIR`, `JWT_SECRET`, `DB_*` (docker profile)
- Frontend: `VITE_API_BASE`
