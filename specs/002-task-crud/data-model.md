# Data Model: Task CRUD Operations

**Feature**: 002-task-crud
**Date**: 2026-02-08
**Database**: PostgreSQL (Neon serverless)
**ORM**: SQLModel
**Extends**: [001-system-architecture/data-model.md](../001-system-architecture/data-model.md)

## Entity Overview

This feature uses the Task entity defined in 001-system-architecture. This document details the validation rules, API schemas, and business logic specific to CRUD operations.

## Task Entity (Reference)

From 001-system-architecture:

```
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

## Validation Rules (Enhanced for CRUD)

### Create Task Validation

| Field | Rule | Error Code | Error Message |
|-------|------|------------|---------------|
| `title` | Required | `TITLE_REQUIRED` | "Title is required" |
| `title` | Min 1 char (after trim) | `TITLE_EMPTY` | "Title cannot be empty" |
| `title` | Max 200 chars | `TITLE_TOO_LONG` | "Title must be 200 characters or less" |
| `description` | Optional | - | - |
| `description` | Max 2000 chars | `DESCRIPTION_TOO_LONG` | "Description must be 2000 characters or less" |

### Update Task Validation

| Field | Rule | Error Code | Error Message |
|-------|------|------------|---------------|
| `title` | If provided, min 1 char | `TITLE_EMPTY` | "Title cannot be empty" |
| `title` | If provided, max 200 chars | `TITLE_TOO_LONG` | "Title must be 200 characters or less" |
| `description` | If provided, max 2000 chars | `DESCRIPTION_TOO_LONG` | "Description must be 2000 characters or less" |
| `completed` | If provided, must be boolean | `INVALID_TYPE` | "Completed must be true or false" |

### Authorization Rules

| Operation | Rule | Error Code | Error Message |
|-----------|------|------------|---------------|
| Read | Task must belong to user | `NOT_FOUND` | "Task not found" |
| Update | Task must belong to user | `NOT_FOUND` | "Task not found" |
| Delete | Task must belong to user | `NOT_FOUND` | "Task not found" |

> **Note**: We return NOT_FOUND for unauthorized access to prevent task enumeration attacks.

## API Schemas

### TaskCreate (Input)

```python
class TaskCreate(SQLModel):
    """Schema for creating a new task."""
    title: str = Field(
        min_length=1,
        max_length=200,
        description="Task title (required)"
    )
    description: Optional[str] = Field(
        default=None,
        max_length=2000,
        description="Optional task description"
    )

    @field_validator('title')
    @classmethod
    def validate_title(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError('Title cannot be empty')
        return v

    @field_validator('description')
    @classmethod
    def validate_description(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            return v if v else None
        return None
```

### TaskUpdate (Input)

```python
class TaskUpdate(SQLModel):
    """Schema for updating an existing task."""
    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200,
        description="New task title"
    )
    description: Optional[str] = Field(
        default=None,
        max_length=2000,
        description="New task description (set to empty string to clear)"
    )
    completed: Optional[bool] = Field(
        default=None,
        description="Task completion status"
    )

    @field_validator('title')
    @classmethod
    def validate_title(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if not v:
                raise ValueError('Title cannot be empty')
        return v
```

### TaskRead (Output)

```python
class TaskRead(SQLModel):
    """Schema for task API responses."""
    id: int
    title: str
    description: Optional[str]
    completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
```

### TaskList (Output)

```python
class TaskListResponse(SQLModel):
    """Schema for task list API response."""
    tasks: list[TaskRead]
    count: int
```

## State Transitions

### Task Lifecycle

```
┌─────────────┐
│   CREATE    │
│  (title,    │
│ description)│
└──────┬──────┘
       │
       ▼
┌─────────────┐     TOGGLE      ┌─────────────┐
│ INCOMPLETE  │ ◄─────────────► │  COMPLETE   │
│completed=F  │                 │completed=T  │
└──────┬──────┘                 └──────┬──────┘
       │                               │
       │           UPDATE              │
       │◄─────────────────────────────►│
       │  (title, description)         │
       │                               │
       ▼                               ▼
┌─────────────────────────────────────────┐
│                DELETE                    │
│          (with confirmation)             │
└─────────────────────────────────────────┘
```

### State Change Rules

| Current State | Action | Result | Side Effects |
|---------------|--------|--------|--------------|
| Any | Create | Incomplete task | Set `created_at`, `updated_at` |
| Incomplete | Toggle | Complete | Update `updated_at` |
| Complete | Toggle | Incomplete | Update `updated_at` |
| Any | Update | Same status | Update `updated_at` |
| Any | Delete | Removed | None |

## Query Patterns

### List User Tasks

```sql
SELECT id, title, description, completed, created_at, updated_at
FROM tasks
WHERE user_id = :user_id
ORDER BY created_at DESC;
```

### Get Single Task (with ownership check)

```sql
SELECT id, title, description, completed, created_at, updated_at
FROM tasks
WHERE id = :task_id AND user_id = :user_id;
```

### Create Task

```sql
INSERT INTO tasks (user_id, title, description, completed, created_at, updated_at)
VALUES (:user_id, :title, :description, FALSE, NOW(), NOW())
RETURNING id, title, description, completed, created_at, updated_at;
```

### Update Task

```sql
UPDATE tasks
SET title = COALESCE(:title, title),
    description = COALESCE(:description, description),
    completed = COALESCE(:completed, completed),
    updated_at = NOW()
WHERE id = :task_id AND user_id = :user_id
RETURNING id, title, description, completed, created_at, updated_at;
```

### Delete Task

```sql
DELETE FROM tasks
WHERE id = :task_id AND user_id = :user_id
RETURNING id;
```

## Edge Cases

| Scenario | Behavior |
|----------|----------|
| Title with only whitespace | Rejected: "Title cannot be empty" |
| Description with only whitespace | Stored as NULL (cleared) |
| Update with no fields | No-op, return current task |
| Delete non-existent task | 404 Not Found |
| Update deleted task | 404 Not Found |
| Emoji in title | Allowed (UTF-8 supported) |
| Very long emoji sequences | Counted by character, may exceed 200 |

## Performance Considerations

- Task list query uses `user_id` index (from 001 data model)
- No pagination needed for 100 task limit
- Single query per CRUD operation (no N+1)
- Timestamps generated server-side to avoid clock skew
