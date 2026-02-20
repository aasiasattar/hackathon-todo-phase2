# Data Model: System Architecture

**Feature**: 001-system-architecture
**Date**: 2026-01-31
**Database**: PostgreSQL (Neon serverless)
**ORM**: SQLModel

## Entity Relationship Diagram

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
                │
                │ 1:N
                ▼
┌─────────────────────────────────────┐
│              Task                   │
├─────────────────────────────────────┤
│ PK  id: SERIAL                      │
│ FK  user_id: UUID → User.id         │
│     title: VARCHAR(255)             │
│     description: TEXT (nullable)    │
│     completed: BOOLEAN              │
│     created_at: TIMESTAMP           │
│     updated_at: TIMESTAMP           │
└─────────────────────────────────────┘
```

## Entity Definitions

### User

Represents a registered user of the application.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PK, NOT NULL, DEFAULT gen_random_uuid() | Unique identifier |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | User's email address for login |
| `password_hash` | VARCHAR(255) | NOT NULL | bcrypt-hashed password |
| `name` | VARCHAR(100) | NOT NULL | Display name |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Registration timestamp |

**Indexes**:
- `user_pkey`: Primary key on `id`
- `user_email_idx`: Unique index on `email`

**SQLModel Definition**:
```python
from sqlmodel import SQLModel, Field
from uuid import UUID, uuid4
from datetime import datetime

class User(SQLModel, table=True):
    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(max_length=255, unique=True, index=True)
    password_hash: str = Field(max_length=255)
    name: str = Field(max_length=100)
    created_at: datetime = Field(default_factory=datetime.utcnow)
```

### Task

Represents a todo item belonging to a user.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | SERIAL | PK, AUTO INCREMENT | Unique identifier |
| `user_id` | UUID | FK → User.id, NOT NULL | Owner of the task |
| `title` | VARCHAR(255) | NOT NULL | Task title |
| `description` | TEXT | NULLABLE | Optional detailed description |
| `completed` | BOOLEAN | NOT NULL, DEFAULT FALSE | Completion status |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last modification timestamp |

**Indexes**:
- `task_pkey`: Primary key on `id`
- `task_user_id_idx`: Index on `user_id` (for filtering user's tasks)
- `task_user_completed_idx`: Composite index on `(user_id, completed)` (for filtering incomplete tasks)

**Foreign Keys**:
- `task_user_fk`: `user_id` → `users.id` ON DELETE CASCADE

**SQLModel Definition**:
```python
from sqlmodel import SQLModel, Field
from uuid import UUID
from datetime import datetime
from typing import Optional

class Task(SQLModel, table=True):
    __tablename__ = "tasks"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    title: str = Field(max_length=255)
    description: Optional[str] = Field(default=None)
    completed: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
```

## Validation Rules

### User Validation

| Field | Rule | Error Message |
|-------|------|---------------|
| `email` | Valid email format | "Invalid email format" |
| `email` | Max 255 characters | "Email too long" |
| `email` | Unique in database | "Email already registered" |
| `password` | Min 8 characters (pre-hash) | "Password must be at least 8 characters" |
| `name` | 1-100 characters | "Name must be 1-100 characters" |

### Task Validation

| Field | Rule | Error Message |
|-------|------|---------------|
| `title` | Required, non-empty | "Title is required" |
| `title` | Max 255 characters | "Title too long" |
| `description` | Optional, max 5000 characters | "Description too long" |
| `user_id` | Must exist in users table | "User not found" |

## State Transitions

### Task Completion

```
┌──────────────┐     complete()      ┌──────────────┐
│  Incomplete  │ ─────────────────► │   Complete   │
│ completed=F  │                     │ completed=T  │
└──────────────┘ ◄───────────────── └──────────────┘
                   uncomplete()
```

**Business Rules**:
- Any task can be toggled between complete/incomplete
- `updated_at` is set on every state change
- No restrictions on completion (no due dates in MVP)

## Migration Strategy

### Initial Schema (v1)

```sql
-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX user_email_idx ON users(email);

-- Create tasks table
CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX task_user_id_idx ON tasks(user_id);
CREATE INDEX task_user_completed_idx ON tasks(user_id, completed);
```

## API Schema Variants

### User Schemas

```python
# For registration (input)
class UserCreate(SQLModel):
    email: str
    password: str  # Plain text, will be hashed
    name: str

# For API responses (output)
class UserRead(SQLModel):
    id: UUID
    email: str
    name: str
    created_at: datetime
    # Note: password_hash never exposed
```

### Task Schemas

```python
# For creation (input)
class TaskCreate(SQLModel):
    title: str
    description: Optional[str] = None

# For updates (input)
class TaskUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None

# For API responses (output)
class TaskRead(SQLModel):
    id: int
    user_id: UUID
    title: str
    description: Optional[str]
    completed: bool
    created_at: datetime
    updated_at: datetime
```

## Data Retention

- User data persists indefinitely until account deletion
- Task data persists indefinitely until manually deleted
- CASCADE delete: Deleting a user removes all their tasks
- No soft delete in MVP (hard delete only)
