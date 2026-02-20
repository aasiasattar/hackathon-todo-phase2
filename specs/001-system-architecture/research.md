# Research: System Architecture

**Feature**: 001-system-architecture
**Date**: 2026-01-31
**Status**: Complete

## Research Topics

### 1. FastAPI + SQLModel Integration

**Decision**: Use FastAPI 0.115+ with SQLModel for database operations

**Rationale**:
- SQLModel provides Pydantic integration out of the box
- Type-safe queries with Python type hints
- Async support with `asyncpg` for PostgreSQL
- Automatic OpenAPI schema generation

**Alternatives Considered**:
- SQLAlchemy alone: More boilerplate, no Pydantic integration
- Django ORM: Would require Django framework, overkill for API-only backend
- Prisma Python: Less mature, limited async support

**Best Practices**:
- Use `AsyncSession` for all database operations
- Define models once, use for both DB and API schemas
- Leverage FastAPI dependency injection for DB sessions

### 2. Neon PostgreSQL Serverless Configuration

**Decision**: Use Neon with connection pooling via `asyncpg`

**Rationale**:
- Neon free tier provides 512MB storage, sufficient for hackathon
- Serverless compute scales to zero when inactive
- Built-in connection pooler handles serverless connection limits

**Alternatives Considered**:
- Supabase: More features but heavier, unnecessary for this scope
- PlanetScale: MySQL-based, spec requires PostgreSQL
- Local PostgreSQL: No cloud deployment without additional setup

**Best Practices**:
- Use Neon's pooled connection string (`-pooler` suffix)
- Set `pool_size=5` for serverless environments
- Enable `ssl=require` for production connections
- Handle connection timeouts gracefully (30s default)

### 3. Next.js 16 App Router Architecture

**Decision**: Use App Router with Server Components as default

**Rationale**:
- Server Components reduce client-side JavaScript
- Built-in data fetching patterns
- Automatic code splitting per route
- Better SEO with server-side rendering

**Alternatives Considered**:
- Pages Router: Legacy, fewer features
- Remix: Different paradigm, smaller ecosystem
- SvelteKit: Would require learning new framework

**Best Practices**:
- Use Server Components by default, `'use client'` only when needed
- Place API client code in `src/lib/api.ts`
- Use `fetch` with `cache: 'no-store'` for dynamic data
- Structure routes: `app/(auth)/login`, `app/(dashboard)/tasks`

### 4. Better Auth JWT Integration

**Decision**: Use Better Auth with JWT strategy, HTTP-only cookies

**Rationale**:
- Handles JWT creation, validation, and refresh
- Works with both Next.js and standalone APIs
- Secure cookie handling built-in

**Alternatives Considered**:
- NextAuth: Tightly coupled to Next.js, harder to share with FastAPI
- Auth0: External service, adds latency
- Custom JWT: More code, potential security issues

**Best Practices**:
- Store JWT in HTTP-only, Secure, SameSite=Strict cookies
- Use short-lived access tokens (15min) with refresh tokens (7d)
- Validate JWT on backend with shared secret/public key
- Include user_id in token payload for backend authorization

### 5. CORS Configuration

**Decision**: Explicit origin whitelist with credentials support

**Rationale**:
- Required for cross-origin requests between frontend and backend
- Cookie-based auth requires `credentials: include`

**Configuration**:
```python
# backend/src/core/config.py
CORS_ORIGINS = [
    "http://localhost:3000",  # Local frontend
    "https://your-app.vercel.app",  # Production frontend
]
CORS_ALLOW_CREDENTIALS = True
```

**Best Practices**:
- Never use `"*"` with credentials
- List explicit origins for security
- Enable preflight caching: `max_age=600`

### 6. Environment Variable Strategy

**Decision**: Separate .env files per environment, validated at startup

**Rationale**:
- Keeps secrets out of code (FR-005)
- Clear separation of development/production configs
- Fails fast on missing required variables

**Structure**:
```
.env.example          # Template with dummy values (committed)
.env.development      # Local development (gitignored)
.env.production       # Production values (set in deployment platform)
```

**Required Variables**:
- `DATABASE_URL`: Neon PostgreSQL connection string
- `JWT_SECRET`: Secret for signing tokens (32+ chars)
- `FRONTEND_URL`: For CORS and redirects
- `BACKEND_URL`: API base URL for frontend

### 7. Health Check Implementation

**Decision**: Dedicated `/api/v1/health` endpoint checking all dependencies

**Rationale**:
- FR-010 requires health check endpoint
- Enables deployment platform monitoring
- Helps debug connectivity issues

**Response Schema**:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "checks": {
    "database": "connected",
    "timestamp": "2026-01-31T12:00:00Z"
  }
}
```

### 8. Error Handling Strategy

**Decision**: Structured error responses with appropriate HTTP codes

**Rationale**:
- FR-007 requires proper status codes
- FR-008 requires frontend-friendly error messages

**Error Response Schema**:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title is required",
    "field": "title"
  }
}
```

**Status Code Mapping**:
- 200: Success
- 201: Created
- 400: Validation error
- 401: Unauthorized
- 403: Forbidden
- 404: Not found
- 500: Server error

## Resolved Clarifications

| Item | Resolution |
|------|------------|
| Frontend framework | Next.js 16 with App Router |
| Backend framework | FastAPI with Python 3.13+ |
| Package manager | UV for Python, npm for Node.js |
| Database ORM | SQLModel (combines SQLAlchemy + Pydantic) |
| Auth library | Better Auth with JWT |
| CSS framework | Tailwind CSS |
| Deployment targets | Vercel (frontend), Railway/Render (backend) |

## References

- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [SQLModel Documentation](https://sqlmodel.tiangolo.com)
- [Neon Documentation](https://neon.tech/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Better Auth](https://better-auth.com)
