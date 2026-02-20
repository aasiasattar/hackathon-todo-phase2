# JWT Patterns

Token structure, security, and best practices for JWT authentication.

## Table of Contents
1. [Token Structure](#token-structure)
2. [Token Types](#token-types)
3. [Security Best Practices](#security-best-practices)
4. [Token Refresh Flow](#token-refresh-flow)
5. [Error Handling](#error-handling)
6. [Environment Variables](#environment-variables)

---

## Token Structure

### Access Token Claims

```json
{
  "sub": "user-uuid-here",
  "email": "user@example.com",
  "exp": 1699999999,
  "iat": 1699998199,
  "type": "access"
}
```

| Claim | Description |
|-------|-------------|
| `sub` | Subject - User ID (UUID) |
| `email` | User email for display |
| `exp` | Expiration timestamp |
| `iat` | Issued at timestamp |
| `type` | Token type (access/refresh) |

### Refresh Token Claims

```json
{
  "sub": "user-uuid-here",
  "exp": 1700603999,
  "iat": 1699998199,
  "type": "refresh"
}
```

Refresh tokens contain minimal claims for security.

---

## Token Types

### Access Token
- **Purpose**: Authenticate API requests
- **Lifetime**: 15-30 minutes
- **Storage**: httpOnly cookie
- **Contains**: user_id, email, type

### Refresh Token
- **Purpose**: Obtain new access tokens
- **Lifetime**: 7-30 days
- **Storage**: httpOnly cookie (separate)
- **Contains**: user_id, type only

### Why Two Tokens?

```
┌─────────────────────────────────────────────────────────────┐
│ Short-lived access token = limited damage if stolen         │
│ Long-lived refresh token = good UX (stay logged in)         │
│ Refresh rotation = even refresh tokens expire on use        │
└─────────────────────────────────────────────────────────────┘
```

---

## Security Best Practices

### 1. Token Storage

```typescript
// ✅ GOOD: httpOnly cookies (can't be accessed by JavaScript)
response.set_cookie(
  key="auth-token",
  value=access_token,
  httponly=True,      // JavaScript can't read
  secure=True,        // HTTPS only
  samesite="lax",     // CSRF protection
  max_age=1800
)

// ❌ BAD: localStorage (XSS vulnerable)
localStorage.setItem("token", accessToken)
```

### 2. Token Validation

```python
# Always verify ALL of these:
def validate_token(token: str) -> dict:
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],  # Specify algorithm!
            options={
                "verify_signature": True,
                "verify_exp": True,      # Check expiration
                "verify_iat": True,      # Check issued-at
                "require": ["sub", "exp", "type"]  # Required claims
            }
        )
        return payload
    except jwt.ExpiredSignatureError:
        raise AuthError("Token expired")
    except jwt.InvalidTokenError:
        raise AuthError("Invalid token")
```

### 3. Secret Key Requirements

```python
# Minimum 32 characters, random
JWT_SECRET = os.getenv("JWT_SECRET")

# Generate a good secret:
# python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 4. Algorithm Specification

```python
# ✅ GOOD: Explicitly specify algorithm
jwt.decode(token, secret, algorithms=["HS256"])

# ❌ BAD: Accept any algorithm (algorithm confusion attack)
jwt.decode(token, secret, algorithms=jwt.get_unverified_header(token)["alg"])
```

### 5. Never Trust Client Data

```python
# ✅ GOOD: Get user_id from verified token
user_id = token_payload["sub"]
tasks = get_tasks_for_user(user_id)

# ❌ BAD: Trust client-provided user_id
user_id = request.query_params.get("user_id")  # User could fake this!
tasks = get_tasks_for_user(user_id)
```

---

## Token Refresh Flow

### Sequence Diagram

```
Client                    Server
  │                         │
  │──── Request + expired ──│
  │     access token        │
  │                         │
  │◀─── 401 Unauthorized ───│
  │                         │
  │──── POST /auth/refresh ─│
  │     (refresh token in   │
  │      httpOnly cookie)   │
  │                         │
  │◀─── New access token ───│
  │     New refresh token   │
  │     (rotation)          │
  │                         │
  │──── Retry original ─────│
  │     request             │
  │                         │
```

### Client-Side Implementation

```typescript
// lib/api-client.ts
import { authClient } from "./auth-client";

class ApiClient {
  private isRefreshing = false;
  private refreshPromise: Promise<void> | null = null;

  async fetch(url: string, options: RequestInit = {}) {
    const response = await fetch(url, {
      ...options,
      credentials: "include", // Send cookies
    });

    // If unauthorized, try to refresh
    if (response.status === 401) {
      await this.refreshToken();
      // Retry original request
      return fetch(url, {
        ...options,
        credentials: "include",
      });
    }

    return response;
  }

  private async refreshToken() {
    // Prevent multiple simultaneous refresh attempts
    if (this.isRefreshing) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = (async () => {
      try {
        const response = await fetch("/api/auth/refresh", {
          method: "POST",
          credentials: "include",
        });

        if (!response.ok) {
          // Refresh failed, redirect to login
          window.location.href = "/signin";
        }
      } finally {
        this.isRefreshing = false;
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }
}

export const apiClient = new ApiClient();
```

### Server-Side Refresh with Rotation

```python
@router.post("/refresh")
async def refresh_token(request: Request, response: Response):
    refresh_token = request.cookies.get("refresh-token")

    if not refresh_token:
        raise HTTPException(401, "Refresh token missing")

    # Verify refresh token
    payload = decode_and_verify(refresh_token)

    if payload["type"] != "refresh":
        raise HTTPException(401, "Invalid token type")

    # Get user
    user = get_user(payload["sub"])

    # Create NEW tokens (rotation - old refresh token is now invalid)
    new_access = create_access_token(user.id, user.email)
    new_refresh = create_refresh_token(user.id)

    # Set new cookies
    set_auth_cookies(response, new_access, new_refresh)

    return {"access_token": new_access}
```

---

## Error Handling

### Token Error Types

```python
from enum import Enum

class TokenError(Enum):
    MISSING = "Token missing"
    EXPIRED = "Token expired"
    INVALID = "Invalid token"
    WRONG_TYPE = "Wrong token type"
    USER_NOT_FOUND = "User not found"
    USER_INACTIVE = "User account disabled"
```

### Standardized Error Response

```python
from fastapi import HTTPException

class AuthException(HTTPException):
    def __init__(self, error: TokenError):
        super().__init__(
            status_code=401,
            detail=error.value,
            headers={"WWW-Authenticate": "Bearer"}
        )
```

### Client Error Handling

```typescript
// hooks/use-auth-error.ts
export function useAuthError() {
  const router = useRouter();

  const handleAuthError = (error: any) => {
    if (error.status === 401) {
      // Token issues - redirect to login
      router.push("/signin");
    } else if (error.status === 403) {
      // Permission denied
      toast.error("You don't have permission to do this");
    }
  };

  return { handleAuthError };
}
```

---

## Environment Variables

### Required Variables

```env
# .env (Backend - FastAPI)
JWT_SECRET=your-super-secret-key-at-least-32-characters
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/db

# OAuth (if using)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

```env
# .env.local (Frontend - Next.js)
NEXT_PUBLIC_API_URL=http://localhost:8000
BETTER_AUTH_SECRET=same-secret-as-backend
BETTER_AUTH_URL=http://localhost:3000
```

### Generating Secrets

```bash
# Generate a secure random secret
python -c "import secrets; print(secrets.token_urlsafe(32))"

# Or using openssl
openssl rand -base64 32
```

### Production Checklist

- [ ] JWT_SECRET is unique per environment
- [ ] JWT_SECRET is at least 32 characters
- [ ] Secrets are in environment variables, not code
- [ ] HTTPS is enabled (secure cookies require it)
- [ ] Cookie secure flag is True in production
- [ ] Token expiration times are appropriate
- [ ] Refresh token rotation is enabled
