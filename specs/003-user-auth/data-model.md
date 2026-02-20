# Data Model: User Authentication

**Feature**: 003-user-auth
**Date**: 2026-02-08
**Database**: PostgreSQL (Neon serverless)
**ORM**: SQLModel
**Extends**: [001-system-architecture/data-model.md](../001-system-architecture/data-model.md)

## Entity Overview

This feature uses the User entity defined in 001-system-architecture and adds authentication-specific schemas and validation rules.

## User Entity (Reference)

From 001-system-architecture:

```
┌─────────────────────────────────────┐
│              User                   │
├─────────────────────────────────────┤
│ PK  id: UUID                        │
│     email: VARCHAR(255) UNIQUE      │
│     password_hash: VARCHAR(255)     │
│     name: VARCHAR(100)              │
│     created_at: TIMESTAMP           │
└─────────────────────────────────────┘
```

## Validation Rules (Authentication)

### Registration Validation

| Field | Rule | Error Code | Error Message |
|-------|------|------------|---------------|
| `email` | Required | `EMAIL_REQUIRED` | "Email is required" |
| `email` | Valid format | `EMAIL_INVALID` | "Invalid email format" |
| `email` | Max 255 chars | `EMAIL_TOO_LONG` | "Email too long" |
| `email` | Unique | `EMAIL_EXISTS` | "Email already registered" |
| `password` | Required | `PASSWORD_REQUIRED` | "Password is required" |
| `password` | Min 8 chars | `PASSWORD_TOO_SHORT` | "Password must be at least 8 characters" |
| `name` | Required | `NAME_REQUIRED` | "Name is required" |
| `name` | 1-100 chars | `NAME_INVALID` | "Name must be 1-100 characters" |

### Login Validation

| Field | Rule | Error Code | Error Message |
|-------|------|------------|---------------|
| `email` | Required | `INVALID_CREDENTIALS` | "Invalid email or password" |
| `password` | Required | `INVALID_CREDENTIALS` | "Invalid email or password" |
| `*` | Credentials match | `INVALID_CREDENTIALS` | "Invalid email or password" |

> **Security Note**: All login failures return the same generic message to prevent email enumeration (FR-008).

## API Schemas

### UserCreate (Registration Input)

```python
class UserCreate(SQLModel):
    """Schema for user registration."""
    email: EmailStr = Field(
        max_length=255,
        description="User's email address"
    )
    password: str = Field(
        min_length=8,
        description="Password (min 8 characters)"
    )
    name: str = Field(
        min_length=1,
        max_length=100,
        description="User's display name"
    )

    @field_validator('email')
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.lower().strip()

    @field_validator('name')
    @classmethod
    def validate_name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError('Name cannot be empty')
        return v
```

### LoginRequest (Sign-in Input)

```python
class LoginRequest(SQLModel):
    """Schema for user login."""
    email: EmailStr = Field(description="User's email address")
    password: str = Field(description="User's password")

    @field_validator('email')
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.lower().strip()
```

### UserRead (API Response)

```python
class UserRead(SQLModel):
    """Schema for user in API responses."""
    id: UUID
    email: str
    name: str
    created_at: datetime

    # Note: password_hash is NEVER exposed in responses
```

### AuthResponse (Login/Register Response)

```python
class AuthResponse(SQLModel):
    """Schema for successful authentication response."""
    user: UserRead
    message: str = "Authentication successful"
```

### TokenPayload (JWT Internal)

```python
class TokenPayload(SQLModel):
    """Schema for JWT token payload (internal use)."""
    sub: str  # user_id
    exp: datetime
    type: str  # "access" or "refresh"
```

## Session Handling

### Token-Based Sessions

Instead of a session table, we use stateless JWT tokens:

```
┌─────────────────────────────────────────────────────────────┐
│                    Authentication Flow                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. Login Request                                            │
│     email + password → verify → generate tokens              │
│                                                              │
│  2. Token Storage (HTTP-only cookies)                        │
│     access_token: 15min expiry, sent with all requests       │
│     refresh_token: 7d expiry, sent only to /auth/refresh     │
│                                                              │
│  3. Request Authentication                                   │
│     access_token → decode → validate → get user_id           │
│                                                              │
│  4. Token Refresh                                            │
│     refresh_token → validate → generate new access_token     │
│                                                              │
│  5. Logout                                                   │
│     Clear cookies (client-side invalidation)                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Token Specifications

| Token Type | Lifetime | Storage | Scope |
|------------|----------|---------|-------|
| Access | 15 minutes | Cookie (all paths) | All API requests |
| Refresh | 7 days | Cookie (/auth/refresh only) | Token refresh only |

### Cookie Configuration

| Attribute | Access Token | Refresh Token |
|-----------|--------------|---------------|
| `httponly` | true | true |
| `secure` | true (prod) | true (prod) |
| `samesite` | strict | strict |
| `path` | / | /api/v1/auth/refresh |
| `max_age` | 900 (15min) | 604800 (7d) |

## Rate Limiting Schema

### Rate Limit Tracking (In-Memory)

```python
@dataclass
class RateLimitEntry:
    """Track login attempts by IP."""
    ip_address: str
    attempts: int
    first_attempt: datetime
    locked_until: Optional[datetime]

# Rules (FR-015):
# - 5 attempts per 15 minutes per IP
# - After 5 failures: 15-minute lockout
# - Counter resets after window expires
```

## State Transitions

### User Account States

```
┌──────────────┐
│  REGISTERED  │ ← Initial state after signup
└──────┬───────┘
       │
       │ (auto-login on registration)
       ▼
┌──────────────┐     logout     ┌──────────────┐
│ AUTHENTICATED│ ─────────────► │   GUEST      │
│(has valid    │                │(no valid     │
│ token)       │ ◄───────────── │ token)       │
└──────────────┘     login      └──────────────┘
```

### Session States

```
┌─────────────┐     15min expires    ┌─────────────┐
│   ACTIVE    │ ──────────────────►  │   STALE     │
│(access OK)  │                      │(access bad) │
└──────┬──────┘                      └──────┬──────┘
       │                                    │
       │ refresh                            │ refresh
       ▼                                    ▼
┌─────────────┐     7d expires       ┌─────────────┐
│  REFRESHED  │ ──────────────────►  │   EXPIRED   │
│(new access) │                      │(must login) │
└─────────────┘                      └─────────────┘
```

## Password Storage

### Hashing Specification

| Property | Value |
|----------|-------|
| Algorithm | bcrypt |
| Cost Factor | 12 |
| Salt | Auto-generated (22 chars) |
| Output Length | 60 chars |

### Example Hash

```
$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4BeyQkjt.sCt.NHe
│   │   │                                                    │
│   │   └─ 22-char salt                                      │
│   └───── cost factor (12)                                  │
└───────── bcrypt identifier                                 │
                                                             │
           └─ 31-char hash ─────────────────────────────────┘
```

## Security Invariants

1. **Password never stored in plain text** (FR-004)
   - Always hashed with bcrypt before storage
   - Verified with timing-safe comparison

2. **Email normalized before all operations** (FR-006)
   - Lowercase and trimmed
   - Prevents duplicate accounts

3. **Generic error messages** (FR-008)
   - Same message for all auth failures
   - No email existence leak

4. **Rate limiting enforced** (FR-015)
   - 5 attempts per 15 minutes
   - IP-based tracking

5. **Tokens are short-lived** (FR-009)
   - Access: 15 minutes
   - Refresh: 7 days
   - Silent refresh keeps users logged in

## Query Patterns

### Find User by Email (Login)

```sql
SELECT id, email, password_hash, name, created_at
FROM users
WHERE email = :normalized_email;
```

### Check Email Exists (Registration)

```sql
SELECT EXISTS(
  SELECT 1 FROM users WHERE email = :normalized_email
);
```

### Create User (Registration)

```sql
INSERT INTO users (id, email, password_hash, name, created_at)
VALUES (:id, :email, :password_hash, :name, NOW())
RETURNING id, email, name, created_at;
```

### Get User by ID (Token Validation)

```sql
SELECT id, email, name, created_at
FROM users
WHERE id = :user_id;
```
