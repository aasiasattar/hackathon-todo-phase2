# Research: User Authentication

**Feature**: 003-user-auth
**Date**: 2026-02-08
**Status**: Complete
**Depends On**: [001-system-architecture research](../001-system-architecture/research.md)

## Research Topics

### 1. Password Hashing with bcrypt

**Decision**: Use `passlib` with bcrypt backend, cost factor 12

**Rationale**:
- bcrypt is designed for password hashing (slow by design)
- Cost factor 12 provides good security/performance balance (~250ms per hash)
- passlib provides a clean Python API with automatic salt generation

**Alternatives Considered**:
- Argon2: Winner of Password Hashing Competition, but less mature ecosystem
- PBKDF2: Supported but less resistant to GPU attacks
- scrypt: Good but bcrypt is more widely used

**Implementation**:
```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)
```

### 2. JWT Token Strategy

**Decision**: Dual-token system with access (15min) and refresh (7 days) tokens

**Rationale**:
- Short-lived access tokens minimize exposure if compromised
- Long-lived refresh tokens provide good UX (7-day sessions per FR-009)
- Stateless validation for access tokens, database check for refresh

**Alternatives Considered**:
- Single long-lived token: Higher risk if stolen
- Session IDs: Requires server-side session store
- Sliding sessions: More complex implementation

**Implementation**:
```python
from datetime import datetime, timedelta, UTC
from jose import jwt

SECRET_KEY = os.environ["JWT_SECRET"]
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 7

def create_access_token(user_id: str) -> str:
    expire = datetime.now(UTC) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(
        {"sub": user_id, "exp": expire, "type": "access"},
        SECRET_KEY,
        algorithm=ALGORITHM
    )

def create_refresh_token(user_id: str) -> str:
    expire = datetime.now(UTC) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    return jwt.encode(
        {"sub": user_id, "exp": expire, "type": "refresh"},
        SECRET_KEY,
        algorithm=ALGORITHM
    )
```

### 3. Cookie Security Configuration

**Decision**: HTTP-only, Secure, SameSite=Strict cookies for token storage

**Rationale**:
- HTTP-only: Prevents JavaScript access (XSS protection)
- Secure: Only sent over HTTPS
- SameSite=Strict: Prevents CSRF attacks

**Implementation**:
```python
from fastapi import Response

def set_auth_cookies(response: Response, access_token: str, refresh_token: str):
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,  # Set False for localhost development
        samesite="strict",
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=True,
        samesite="strict",
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/api/v1/auth/refresh"  # Only sent to refresh endpoint
    )

def clear_auth_cookies(response: Response):
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token", path="/api/v1/auth/refresh")
```

### 4. Rate Limiting for Login

**Decision**: IP-based rate limiting using slowapi, 5 attempts per 15 minutes (FR-015)

**Rationale**:
- Simple to implement with slowapi middleware
- IP-based prevents account enumeration DoS
- 5/15min is strict enough to prevent brute force

**Alternatives Considered**:
- Account-based: Could be used to lock out legitimate users
- CAPTCHA: More complex, worse UX
- Exponential backoff: More complex to implement

**Implementation**:
```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@router.post("/login")
@limiter.limit("5/15minutes")
async def login(request: Request, credentials: LoginRequest):
    # ... authentication logic
    pass
```

### 5. Email Normalization

**Decision**: Lowercase all emails on input (FR-006)

**Rationale**:
- RFC 5321 specifies local-part can be case-sensitive, but practically all providers treat them as case-insensitive
- Prevents duplicate accounts (User@email.com vs user@email.com)
- Consistent with user expectations

**Implementation**:
```python
from pydantic import field_validator, EmailStr

class UserCreate(SQLModel):
    email: EmailStr
    password: str
    name: str

    @field_validator('email')
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.lower().strip()
```

### 6. Generic Error Messages (FR-008)

**Decision**: Return identical error messages for all authentication failures

**Rationale**:
- Prevents email enumeration attacks
- Attacker cannot determine if email exists
- Security best practice

**Error Response**:
```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

**Implementation**:
```python
class InvalidCredentialsError(Exception):
    """Raised for any authentication failure."""
    pass

async def authenticate_user(email: str, password: str) -> User:
    user = await get_user_by_email(email.lower())

    # Same error for both cases
    if not user:
        raise InvalidCredentialsError()
    if not verify_password(password, user.password_hash):
        raise InvalidCredentialsError()

    return user
```

### 7. Next.js Middleware for Route Protection

**Decision**: Edge middleware for route protection with redirect to signin

**Rationale**:
- Runs before page renders (fast redirect)
- Can check JWT without full page load
- Preserves original URL for post-login redirect (FR-013)

**Implementation**:
```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const protectedRoutes = ['/tasks', '/settings', '/profile']
const authRoutes = ['/signin', '/signup']

export function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value
  const path = request.nextUrl.pathname

  // Redirect authenticated users away from auth pages
  if (authRoutes.some(route => path.startsWith(route))) {
    if (token) {
      return NextResponse.redirect(new URL('/tasks', request.url))
    }
    return NextResponse.next()
  }

  // Redirect unauthenticated users to signin
  if (protectedRoutes.some(route => path.startsWith(route))) {
    if (!token) {
      const signinUrl = new URL('/signin', request.url)
      signinUrl.searchParams.set('redirect', path)
      return NextResponse.redirect(signinUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/tasks/:path*', '/settings/:path*', '/signin', '/signup']
}
```

### 8. Token Refresh Flow

**Decision**: Silent refresh before access token expiry

**Rationale**:
- User never sees expired session during active use
- Refresh happens automatically in background
- Only requires re-login after 7 days of inactivity

**Implementation**:
```typescript
// lib/auth.ts
export async function refreshAccessToken(): Promise<boolean> {
  try {
    const response = await fetch('/api/v1/auth/refresh', {
      method: 'POST',
      credentials: 'include',
    })
    return response.ok
  } catch {
    return false
  }
}

// Set up refresh interval (e.g., every 10 minutes)
if (typeof window !== 'undefined') {
  setInterval(refreshAccessToken, 10 * 60 * 1000)
}
```

### 9. FastAPI Dependency for Current User

**Decision**: Dependency injection with automatic token validation

**Rationale**:
- Clean, reusable pattern
- Automatic 401 on invalid/expired token
- Easy to use in any protected route

**Implementation**:
```python
from fastapi import Depends, HTTPException, status, Request
from jose import JWTError, jwt

async def get_current_user(request: Request) -> User:
    token = request.cookies.get("access_token")

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None or payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = await get_user_by_id(user_id)
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")

    return user
```

## Resolved Clarifications

| Item | Resolution |
|------|------------|
| Password hashing algorithm | bcrypt via passlib (cost 12) |
| Token strategy | Dual tokens: access (15min) + refresh (7d) |
| Token storage | HTTP-only cookies |
| Rate limiting | IP-based, 5/15min via slowapi |
| Email handling | Normalize to lowercase |
| Error messages | Generic "Invalid email or password" |
| Session extension | Silent refresh in background |

## Security References

- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [JWT Best Practices](https://auth0.com/blog/jwt-security-best-practices/)
- [FastAPI Security](https://fastapi.tiangolo.com/tutorial/security/)
