# Implementation Plan: User Authentication

**Branch**: `003-user-auth` | **Date**: 2026-02-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-user-auth/spec.md`
**Depends On**: [001-system-architecture](../001-system-architecture/plan.md)

## Summary

Implement complete user authentication system including registration, sign-in, sign-out, session management, and route protection. Uses Better Auth with JWT strategy for stateless authentication, bcrypt for password hashing, and HTTP-only cookies for secure token storage. Includes rate limiting for brute force protection and proper error handling that doesn't leak security information.

## Technical Context

**Language/Version**: Python 3.13+ (backend), TypeScript/Node.js (frontend)
**Primary Dependencies**: FastAPI, SQLModel, Better Auth, bcrypt, Next.js 16, next-auth client
**Storage**: Neon PostgreSQL (User entity from 001-system-architecture)
**Testing**: pytest (backend), Vitest (frontend)
**Target Platform**: Web (Vercel frontend, Railway/Render backend)
**Project Type**: Web application (monorepo with frontend + backend)
**Performance Goals**: <2s signin (SC-002), <60s registration flow (SC-001)
**Constraints**: HTTPS in production, HTTP-only cookies, 7-day session lifetime (FR-009)
**Scale/Scope**: Multi-user, concurrent sessions per user (FR-016)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

> **Note**: Constitution file contains template placeholders. Following established patterns from 001-system-architecture:
> - Test-first development when possible
> - Simple, minimal implementations
> - Proper observability (logging, error handling)
> - Security-first (password hashing, rate limiting, secure cookies)

| Gate | Status | Notes |
|------|--------|-------|
| Simplicity | PASS | Standard auth patterns, no over-engineering |
| Test Coverage | PASS | Unit + integration tests for auth flows |
| Security | PASS | bcrypt hashing, JWT, HTTP-only cookies, rate limiting |
| Observability | PASS | Structured error responses, auth event logging |

## Project Structure

### Documentation (this feature)

```text
specs/003-user-auth/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (User entity, Session handling)
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (Auth API contracts)
│   └── auth-api.yaml
└── tasks.md             # Phase 2 output (created by /sp.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/
│   │   └── user.py          # User SQLModel (from 001)
│   ├── services/
│   │   └── auth_service.py  # Authentication business logic
│   ├── api/
│   │   └── v1/
│   │       └── auth.py      # Auth endpoints (register, login, logout)
│   └── core/
│       ├── auth.py          # JWT validation, get_current_user
│       ├── security.py      # Password hashing, rate limiting
│       └── config.py        # JWT secret, cookie settings
└── tests/
    ├── unit/
    │   ├── test_auth_service.py
    │   └── test_security.py
    ├── integration/
    │   └── test_auth_api.py
    └── contract/
        └── test_auth_schema.py

frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── signin/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   └── layout.tsx
│   │   └── (dashboard)/
│   │       └── layout.tsx       # Protected layout with auth check
│   ├── components/
│   │   └── auth/
│   │       ├── SignInForm.tsx
│   │       ├── SignUpForm.tsx
│   │       └── AuthGuard.tsx
│   ├── lib/
│   │   ├── auth.ts              # Auth client, session hooks
│   │   └── api/
│   │       └── auth.ts          # Auth API client
│   └── middleware.ts            # Route protection
└── tests/
    └── components/
        └── auth/
```

**Structure Decision**: Extends web application structure from 001-system-architecture. Auth-specific code organized in dedicated subdirectories with clear separation between public (auth) and protected (dashboard) routes.

## Complexity Tracking

No constitution violations requiring justification. Implementation follows standard auth patterns.

## Key Decisions

### 1. Authentication Strategy
**Decision**: JWT tokens with HTTP-only cookies
**Rationale**: Stateless, secure against XSS, works across frontend/backend (from 001 research)
**Alternative Rejected**: Session-based auth - requires server-side session store

### 2. Password Hashing
**Decision**: bcrypt with cost factor 12
**Rationale**: Industry standard, resistant to GPU attacks, adjustable cost
**Alternative Rejected**: Argon2 - slightly newer but bcrypt is well-tested

### 3. Token Lifetime
**Decision**: Access token 15min, refresh token 7 days (FR-009)
**Rationale**: Short access for security, long refresh for UX
**Alternative Rejected**: Single long-lived token - higher risk if compromised

### 4. Rate Limiting Strategy
**Decision**: IP-based rate limiting, 5 attempts per 15 minutes (FR-015)
**Rationale**: Simple, effective against basic brute force
**Alternative Rejected**: Account-based - could be used for DoS on specific users

### 5. Error Message Strategy
**Decision**: Generic "Invalid email or password" for all auth failures (FR-008)
**Rationale**: Prevents email enumeration attacks
**Alternative Rejected**: Specific errors - leaks user existence information

### 6. Email Normalization
**Decision**: Lowercase all emails before storage and comparison (FR-006)
**Rationale**: Prevents duplicate accounts, consistent lookup
**Alternative Rejected**: Case-sensitive - would confuse users

## Risk Analysis

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| JWT secret leak | Low | Critical | Env var only, rotate on breach |
| Password brute force | Medium | High | Rate limiting (FR-015) |
| Session fixation | Low | High | New token on login |
| XSS token theft | Low | High | HTTP-only cookies |
| CSRF attack | Low | Medium | SameSite=Strict cookies |

## Phase 0 Output

See [research.md](./research.md) for detailed technology research.

## Phase 1 Output

See:
- [data-model.md](./data-model.md) - User entity and session handling
- [contracts/auth-api.yaml](./contracts/auth-api.yaml) - Auth API specification
- [quickstart.md](./quickstart.md) - Developer setup for authentication

## Security Checklist

- [ ] Passwords hashed with bcrypt (cost 12+)
- [ ] JWT secret from environment variable
- [ ] HTTP-only, Secure, SameSite=Strict cookies
- [ ] Generic error messages (no email enumeration)
- [ ] Rate limiting on login endpoint
- [ ] HTTPS enforced in production
- [ ] No sensitive data in JWT payload
- [ ] Token validation on every protected request

## Next Steps

After `/sp.plan` completes:
1. Run `/sp.tasks` to generate implementation tasks
2. Begin with backend auth service (password hashing, JWT)
3. Add API endpoints (register, login, logout)
4. Implement frontend auth forms and guards
5. Write integration tests for complete auth flow
