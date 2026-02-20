---
name: auth-integration
description: |
  Implements authentication for Next.js 16 frontend with FastAPI backend using Better Auth
  and JWT tokens. This skill should be used when: (1) Setting up Better Auth client/server,
  (2) Implementing JWT authentication flow, (3) Creating protected routes and middleware,
  (4) Building signup/signin/signout flows, (5) Managing sessions and token refresh,
  (6) Implementing user isolation (users see only their data). Triggers on: "setup auth",
  "better auth", "login flow", "protected route", "JWT", "user authentication",
  "session management", or authentication-related requests.
---

# Auth Integration

Implements Better Auth + JWT authentication for Next.js 16 frontend and FastAPI backend.

## Before Implementation

| Source | Gather |
|--------|--------|
| **Project** | Existing auth setup, env vars, database schema |
| **Conversation** | OAuth providers needed, session duration, user fields |
| **Skill References** | Better Auth patterns, JWT middleware, auth hooks |

## Clarifications

### Required
- Which OAuth providers? (GitHub, Google, or email/password only)
- Session duration preference? (default: 7 days)

### Optional
- Additional user fields beyond email/name?
- Custom redirect URLs after auth?
- Role-based access control needed?

Note: Use reference patterns for standard auth setup.

## Inputs / Outputs

| Input | Output |
|-------|--------|
| "setup auth" | Better Auth client + server configuration |
| "protected route" | Middleware + route wrapper components |
| "auth hooks" | useAuth, useSession, useUser hooks |
| OAuth provider list | Configured OAuth handlers |

## Tech Stack

| Library | Version | Purpose |
|---------|---------|---------|
| Better Auth | latest | Auth framework |
| Next.js | 16+ | Frontend framework |
| FastAPI | 0.115+ | Backend framework |
| PyJWT | 2.x | JWT handling (Python) |
| jose | 5.x | JWT handling (JS) |
| next-themes | latest | Theme support |

## Quick Commands

```bash
# Setup Better Auth (frontend + backend)
./scripts/setup-better-auth.sh

# Generate auth API routes
./scripts/generate-auth-routes.sh [--providers github,google]
```

## Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js 16    │────▶│   Better Auth   │────▶│    FastAPI      │
│   (Frontend)    │     │   (Auth Layer)  │     │   (Backend)     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │                       │
        ▼                       ▼                       ▼
   Auth Hooks              JWT Tokens            JWT Middleware
   Protected Routes        Sessions              User Isolation
   Auth Forms              Refresh               Protected Endpoints
```

## Auth Flow

1. **Signup/Signin** → Better Auth handles OAuth or credentials
2. **Token Issue** → JWT access token + refresh token
3. **Frontend Storage** → Secure httpOnly cookies
4. **API Requests** → Token in Authorization header
5. **Backend Verify** → JWT middleware validates token
6. **User Isolation** → Extract user_id, filter queries

## Component Reference

See [references/nextjs-client.md](references/nextjs-client.md) for:
- Better Auth client setup
- Auth provider wrapper
- useAuth/useSession hooks
- Protected route components
- Auth form components

See [references/fastapi-backend.md](references/fastapi-backend.md) for:
- JWT verification middleware
- Protected endpoint decorators
- User isolation patterns
- Token refresh endpoint
- Database user model

See [references/jwt-patterns.md](references/jwt-patterns.md) for:
- Token structure and claims
- Signing and verification
- Refresh token rotation
- Security best practices

## Must Follow

- Store tokens in httpOnly cookies (not localStorage)
- Use short-lived access tokens (15-30 min)
- Implement refresh token rotation
- Always verify JWT signature on backend
- Extract user_id from token for data isolation
- Use HTTPS in production

## Must Avoid

- Don't store tokens in localStorage (XSS vulnerable)
- Don't trust client-provided user_id
- Don't skip token expiration checks
- Don't hardcode secrets (use env vars)
- Don't expose refresh tokens to JavaScript
- Don't skip CSRF protection for auth endpoints

## Output Checklist

Before delivering auth implementation:
- [ ] Better Auth client configured with providers
- [ ] JWT middleware validates all protected endpoints
- [ ] Refresh token rotation implemented
- [ ] User isolation in database queries
- [ ] Auth hooks working (useAuth, useSession)
- [ ] Protected route wrapper functional
- [ ] Signout clears all tokens/cookies
- [ ] Environment variables documented
