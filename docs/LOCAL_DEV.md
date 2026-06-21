# Local Development Guide

> How to run the full $les stack locally: Next.js + FastAPI + PostgreSQL.

---

## Prerequisites (one-time)

```bash
# Node 18+ — use nvm for version management
nvm install 18 && nvm use 18

# Python 3.11+
brew install python@3.11        # macOS
sudo apt install python3.11     # Ubuntu

# PostgreSQL
brew install postgresql@16 && brew services start postgresql@16

# Optional: Docker (easier Postgres alternative — skip brew postgres above)
brew install --cask docker
```

---

## 1. Clone & install

```bash
git clone https://github.com/yourusername/sles-website.git
cd sles-website

# Frontend
npm install

# Backend
cd backend
python3 -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

---

## 2. Environment variables

```bash
# Frontend — project root
cp .env.example .env.local

# Backend
cp backend/.env.example backend/.env
```

Fill in `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_STRIPE_KEY=pk_test_...
```

Fill in `backend/.env`:
```env
DATABASE_URL=postgresql://localhost/sles
JWT_SECRET=any-local-secret-string
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...   # from stripe listen output
AWS_S3_BUCKET=sles-audio
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
GOOGLE_CLIENT_ID=...
```

---

## 3. Database setup (one-time)

### Option A — Local Postgres
```bash
createdb sles
cd backend && source .venv/bin/activate
python -c "from models.database import Base, engine; Base.metadata.create_all(engine)"
```

### Option B — Docker (no Postgres install needed)
```bash
docker run --name sles-db \
  -e POSTGRES_DB=sles \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=pass \
  -p 5432:5432 -d postgres:16

# Update DATABASE_URL in backend/.env:
# DATABASE_URL=postgresql://user:pass@localhost/sles
```

---

## 4. Run all services

Open **2 terminal tabs**:

**Tab 1 — Next.js frontend**
```bash
npm run dev
# → http://localhost:3000
```

**Tab 2 — FastAPI backend**
```bash
cd backend && source .venv/bin/activate
uvicorn main:app --reload --port 8000
# → http://localhost:8000
# → http://localhost:8000/docs   (Swagger UI — test all endpoints here)
```

| Service | URL | Notes |
|---|---|---|
| Next.js | http://localhost:3000 | Frontend |
| FastAPI | http://localhost:8000 | Backend API |
| Swagger | http://localhost:8000/docs | Auto-generated API docs |
| Postgres | localhost:5432 | Database |

---

## 5. One-command startup (optional quality of life)

```bash
# Install concurrently
npm install --save-dev concurrently

# Add to package.json "scripts":
"dev:all": "concurrently \"npm run dev\" \"cd backend && source .venv/bin/activate && uvicorn main:app --reload\""

# Then just run:
npm run dev:all
```

---

## 6. Stripe webhooks locally

Stripe needs to reach your local backend to fire payment events.

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe
stripe login

# Forward webhooks to local FastAPI
stripe listen --forward-to localhost:8000/store/webhook

# Copy the webhook signing secret it prints and paste into backend/.env:
# STRIPE_WEBHOOK_SECRET=whsec_...

# Test a payment event
stripe trigger checkout.session.completed
```

---

## Cloud deployment (when ready)

| Service | Platform | Notes |
|---|---|---|
| Frontend | Vercel | Connect GitHub → auto-deploys on push |
| Backend | Railway | Point at `/backend` folder, add env vars |
| Database | Railway Postgres | Provision from Railway dashboard |
| Audio/files | AWS S3 | Same bucket, same env vars |

See `README.md` for environment variable reference.
