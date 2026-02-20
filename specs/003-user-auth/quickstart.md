# Quickstart: User Authentication

**Feature**: 003-user-auth
**Date**: 2026-02-08
**Prerequisites**: [001-system-architecture](../001-system-architecture/quickstart.md) completed

## Overview

This guide covers implementing user authentication. By the end, you'll have:
- User registration with password hashing
- Secure login with JWT tokens
- Session management with cookies
- Route protection for authenticated users

## Backend Setup

### 1. Install Auth Dependencies

```bash
cd backend
uv add passlib[bcrypt] python-jose[cryptography] slowapi
```

### 2. Create Security Utilities

```bash
touch backend/src/core/security.py
```

```python
# backend/src/core/security.py
from passlib.context import CryptContext
from datetime import datetime, timedelta, UTC
from jose import jwt, JWTError
import os

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return pwd_context.verify(plain_password, hashed_password)

# JWT configuration
SECRET_KEY = os.environ.get("JWT_SECRET", "dev-secret-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 7

def create_access_token(user_id: str) -> str:
    """Create a short-lived access token."""
    expire = datetime.now(UTC) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(
        {"sub": user_id, "exp": expire, "type": "access"},
        SECRET_KEY,
        algorithm=ALGORITHM
    )

def create_refresh_token(user_id: str) -> str:
    """Create a long-lived refresh token."""
    expire = datetime.now(UTC) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    return jwt.encode(
        {"sub": user_id, "exp": expire, "type": "refresh"},
        SECRET_KEY,
        algorithm=ALGORITHM
    )

def decode_token(token: str) -> dict | None:
    """Decode and validate a JWT token."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None
```

### 3. Create Auth Service

```bash
touch backend/src/services/auth_service.py
```

```python
# backend/src/services/auth_service.py
from uuid import UUID
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from models.user import User, UserCreate, UserRead
from core.security import hash_password, verify_password

class EmailExistsError(Exception):
    """Raised when email is already registered."""
    pass

class InvalidCredentialsError(Exception):
    """Raised for any authentication failure."""
    pass

class AuthService:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def register(self, data: UserCreate) -> User:
        """Register a new user."""
        # Normalize email
        email = data.email.lower().strip()

        # Check if email exists
        if await self._email_exists(email):
            raise EmailExistsError()

        # Create user with hashed password
        user = User(
            email=email,
            password_hash=hash_password(data.password),
            name=data.name.strip(),
        )

        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)

        return user

    async def authenticate(self, email: str, password: str) -> User:
        """Authenticate user with email and password."""
        # Normalize email
        email = email.lower().strip()

        # Get user
        user = await self._get_user_by_email(email)
        if not user:
            raise InvalidCredentialsError()

        # Verify password
        if not verify_password(password, user.password_hash):
            raise InvalidCredentialsError()

        return user

    async def get_user_by_id(self, user_id: UUID) -> User | None:
        """Get user by ID."""
        statement = select(User).where(User.id == user_id)
        result = await self.session.exec(statement)
        return result.first()

    async def _get_user_by_email(self, email: str) -> User | None:
        """Get user by email (internal)."""
        statement = select(User).where(User.email == email)
        result = await self.session.exec(statement)
        return result.first()

    async def _email_exists(self, email: str) -> bool:
        """Check if email is already registered."""
        user = await self._get_user_by_email(email)
        return user is not None
```

### 4. Create Auth API Routes

```bash
touch backend/src/api/v1/auth.py
```

```python
# backend/src/api/v1/auth.py
from fastapi import APIRouter, Depends, HTTPException, Response, Request, status
from sqlmodel.ext.asyncio.session import AsyncSession
from slowapi import Limiter
from slowapi.util import get_remote_address

from core.database import get_session
from core.security import (
    create_access_token, create_refresh_token, decode_token,
    ACCESS_TOKEN_EXPIRE_MINUTES, REFRESH_TOKEN_EXPIRE_DAYS
)
from models.user import UserCreate, UserRead, LoginRequest, AuthResponse
from services.auth_service import AuthService, EmailExistsError, InvalidCredentialsError

router = APIRouter(prefix="/auth", tags=["Authentication"])
limiter = Limiter(key_func=get_remote_address)

def get_auth_service(session: AsyncSession = Depends(get_session)) -> AuthService:
    return AuthService(session)

def set_auth_cookies(response: Response, user_id: str):
    """Set authentication cookies."""
    access_token = create_access_token(user_id)
    refresh_token = create_refresh_token(user_id)

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,  # Set False for localhost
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
        path="/api/v1/auth/refresh"
    )

@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(
    data: UserCreate,
    response: Response,
    service: AuthService = Depends(get_auth_service),
):
    """Register a new user and sign them in."""
    try:
        user = await service.register(data)
    except EmailExistsError:
        raise HTTPException(status_code=409, detail="Email already registered")

    set_auth_cookies(response, str(user.id))

    return AuthResponse(
        user=UserRead.model_validate(user),
        message="Registration successful"
    )

@router.post("/login", response_model=AuthResponse)
@limiter.limit("5/15minutes")
async def login(
    request: Request,
    data: LoginRequest,
    response: Response,
    service: AuthService = Depends(get_auth_service),
):
    """Sign in with email and password."""
    try:
        user = await service.authenticate(data.email, data.password)
    except InvalidCredentialsError:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    set_auth_cookies(response, str(user.id))

    return AuthResponse(
        user=UserRead.model_validate(user),
        message="Login successful"
    )

@router.post("/logout")
async def logout(response: Response):
    """Sign out by clearing cookies."""
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token", path="/api/v1/auth/refresh")
    return {"message": "Signed out successfully"}

@router.post("/refresh")
async def refresh(
    request: Request,
    response: Response,
    service: AuthService = Depends(get_auth_service),
):
    """Refresh access token using refresh token."""
    refresh_token = request.cookies.get("refresh_token")
    if not refresh_token:
        raise HTTPException(status_code=401, detail="No refresh token")

    payload = decode_token(refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user_id = payload.get("sub")
    user = await service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    # Set new access token
    access_token = create_access_token(str(user.id))
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="strict",
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )

    return {"message": "Token refreshed"}

@router.get("/me", response_model=UserRead)
async def get_current_user_info(
    request: Request,
    service: AuthService = Depends(get_auth_service),
):
    """Get current user information."""
    from core.auth import get_current_user
    user = await get_current_user(request, service)
    return UserRead.model_validate(user)
```

### 5. Create Auth Dependency

```bash
touch backend/src/core/auth.py
```

```python
# backend/src/core/auth.py
from fastapi import HTTPException, Request, status

from core.security import decode_token
from models.user import User

async def get_current_user(request: Request, auth_service) -> User:
    """Get current authenticated user from access token cookie."""
    token = request.cookies.get("access_token")

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )

    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )

    user_id = payload.get("sub")
    user = await auth_service.get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    return user
```

## Frontend Setup

### 1. Create Auth Types

```bash
mkdir -p frontend/src/types
touch frontend/src/types/auth.ts
```

```typescript
// frontend/src/types/auth.ts
export interface User {
  id: string
  email: string
  name: string
  created_at: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  name: string
}

export interface AuthResponse {
  user: User
  message: string
}
```

### 2. Create Auth API Client

```bash
touch frontend/src/lib/api/auth.ts
```

```typescript
// frontend/src/lib/api/auth.ts
import { User, LoginRequest, RegisterRequest, AuthResponse } from '@/types/auth'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

async function authFetch(url: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Request failed')
  }

  return response
}

export const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await authFetch('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.json()
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await authFetch('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.json()
  },

  logout: async (): Promise<void> => {
    await authFetch('/api/v1/auth/logout', { method: 'POST' })
  },

  refresh: async (): Promise<boolean> => {
    try {
      await authFetch('/api/v1/auth/refresh', { method: 'POST' })
      return true
    } catch {
      return false
    }
  },

  me: async (): Promise<User> => {
    const response = await authFetch('/api/v1/auth/me')
    return response.json()
  },
}
```

### 3. Create Middleware for Route Protection

```bash
touch frontend/src/middleware.ts
```

```typescript
// frontend/src/middleware.ts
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
  matcher: [
    '/tasks/:path*',
    '/settings/:path*',
    '/profile/:path*',
    '/signin',
    '/signup',
  ]
}
```

## Environment Variables

### Backend (.env)

```bash
# Required
JWT_SECRET=your-super-secret-key-at-least-32-characters
DATABASE_URL=postgresql://...

# Optional (development)
JWT_SECURE_COOKIES=false  # Set true in production
```

### Frontend (.env.local)

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Testing

### Backend Tests

```bash
cd backend
uv run pytest tests/unit/test_security.py -v
uv run pytest tests/integration/test_auth_api.py -v
```

### Frontend Tests

```bash
cd frontend
npm test -- --testPathPattern=auth
```

## Verification Checklist

- [ ] `POST /api/v1/auth/register` creates user and sets cookies
- [ ] `POST /api/v1/auth/login` authenticates and sets cookies
- [ ] `POST /api/v1/auth/logout` clears cookies
- [ ] `POST /api/v1/auth/refresh` renews access token
- [ ] `GET /api/v1/auth/me` returns current user
- [ ] Passwords are hashed (check database directly)
- [ ] Protected routes redirect to signin
- [ ] Auth pages redirect to tasks when logged in
- [ ] Rate limiting activates after 5 failed logins
- [ ] Generic error for invalid credentials

## Next Steps

1. Run `/sp.tasks` to generate detailed implementation tasks
2. Implement backend security utilities first
3. Add API endpoints with rate limiting
4. Create frontend forms and middleware
5. Write integration tests for complete auth flow
