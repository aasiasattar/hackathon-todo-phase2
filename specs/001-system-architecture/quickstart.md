# Quickstart Guide: System Architecture

**Feature**: 001-system-architecture
**Date**: 2026-01-31

## Prerequisites

Before starting, ensure you have:

- [ ] **Node.js 20+** installed (`node --version`)
- [ ] **Python 3.13+** installed (`python --version`)
- [ ] **UV package manager** installed (`uv --version`)
- [ ] **Git** configured with your credentials
- [ ] **Neon account** with a PostgreSQL database created

## 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd hackathon-todo-phase2

# Switch to the feature branch
git checkout 001-system-architecture
```

## 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment and install dependencies with UV
uv venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
uv pip install -e ".[dev]"

# Copy environment template
cp .env.example .env

# Edit .env with your values
# DATABASE_URL=postgresql://user:pass@host/dbname?sslmode=require
# JWT_SECRET=your-32-char-secret-here
# FRONTEND_URL=http://localhost:3000
```

### Configure Database Connection

Get your Neon connection string from the Neon dashboard:
1. Go to https://console.neon.tech
2. Select your project
3. Click "Connection Details"
4. Copy the **Pooled connection string** (ends with `-pooler`)

```bash
# Example DATABASE_URL format
DATABASE_URL="postgresql://username:password@ep-xxx-xxx-pooler.us-east-1.aws.neon.tech/dbname?sslmode=require"
```

### Run Database Migrations

```bash
# Apply migrations (creates tables)
uv run alembic upgrade head
```

### Start Backend Server

```bash
# Development mode with auto-reload
uv run uvicorn src.main:app --reload --port 8000

# Verify it's running
curl http://localhost:8000/api/v1/health
```

Expected response:
```json
{"status":"healthy","version":"1.0.0","checks":{"database":"connected","timestamp":"2026-01-31T12:00:00Z"}}
```

## 3. Frontend Setup

```bash
# Navigate to frontend (from project root)
cd frontend

# Install dependencies
npm install

# Copy environment template
cp .env.local.example .env.local

# Edit .env.local with your values
# NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### Start Frontend Server

```bash
# Development mode
npm run dev

# Open in browser
open http://localhost:3000
```

## 4. Verify Full Stack

### Test Backend Health
```bash
curl http://localhost:8000/api/v1/health
```

### Test Frontend-Backend Connection
1. Open http://localhost:3000 in your browser
2. Open browser DevTools (F12) → Network tab
3. The page should make a successful API request to the backend

### Test Database Connection
```bash
# From backend directory, run interactive Python
uv run python -c "
from src.core.database import engine
from sqlmodel import text
with engine.connect() as conn:
    result = conn.execute(text('SELECT 1'))
    print('Database connected!' if result else 'Connection failed')
"
```

## 5. Running Tests

### Backend Tests
```bash
cd backend

# Run all tests
uv run pytest

# Run with coverage
uv run pytest --cov=src --cov-report=term-missing

# Run specific test file
uv run pytest tests/unit/test_health.py -v
```

### Frontend Tests
```bash
cd frontend

# Run all tests
npm test

# Run in watch mode
npm test -- --watch
```

## Common Issues

### CORS Errors
**Symptom**: Browser console shows "Access-Control-Allow-Origin" errors

**Solution**: Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL exactly (including port).

### Database Connection Refused
**Symptom**: Backend fails to start with "connection refused"

**Solutions**:
1. Verify `DATABASE_URL` uses the pooled connection string (`-pooler` suffix)
2. Check that SSL mode is `require` in the connection string
3. Verify your IP is allowed in Neon's IP Allow List

### JWT Token Invalid
**Symptom**: 401 Unauthorized on authenticated endpoints

**Solutions**:
1. Ensure `JWT_SECRET` is the same in backend `.env`
2. Clear browser cookies and re-login
3. Check that cookies are being set (DevTools → Application → Cookies)

### Port Already in Use
**Symptom**: "Address already in use" error

**Solution**:
```bash
# Find and kill process on port 8000
lsof -i :8000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Or use a different port
uv run uvicorn src.main:app --reload --port 8001
```

## Environment Variables Reference

### Backend (.env)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string | `postgresql://user:pass@host/db` |
| `JWT_SECRET` | Yes | Secret for signing JWT tokens (32+ chars) | `your-super-secret-key-here-32ch` |
| `FRONTEND_URL` | Yes | Frontend URL for CORS | `http://localhost:3000` |
| `DEBUG` | No | Enable debug mode | `true` |

### Frontend (.env.local)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL | `http://localhost:8000/api/v1` |

## Project Structure

```
hackathon-todo-phase2/
├── backend/
│   ├── src/
│   │   ├── main.py           # FastAPI application entry
│   │   ├── api/v1/           # API route handlers
│   │   ├── core/             # Config, database, dependencies
│   │   ├── models/           # SQLModel entities
│   │   └── services/         # Business logic
│   ├── tests/
│   ├── pyproject.toml
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/              # Next.js App Router pages
│   │   ├── components/       # React components
│   │   ├── lib/              # Utilities, API client
│   │   └── services/         # API integration
│   ├── package.json
│   └── .env.local.example
└── specs/
    └── 001-system-architecture/
```

## Next Steps

After verifying the setup:
1. Run `/sp.tasks` to generate implementation tasks
2. Start with Task 1: Create backend directory structure
3. Follow the task order (they have dependencies)

---

**Need help?** Check the [research.md](./research.md) for technology decisions and best practices.
