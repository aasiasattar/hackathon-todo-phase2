# Implementation Plan: Task CRUD Operations

**Branch**: `002-task-crud` | **Date**: 2026-02-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-task-crud/spec.md`
**Depends On**: [001-system-architecture](../001-system-architecture/plan.md)

## Summary

Implement complete CRUD (Create, Read, Update, Delete) operations for tasks in the todo application. This builds on the system architecture foundation to deliver the core task management functionality: creating tasks, viewing task lists, marking tasks complete, editing task details, and deleting tasks. All operations are user-scoped (users can only manage their own tasks).

## Technical Context

**Language/Version**: Python 3.13+ (backend), TypeScript/Node.js (frontend)
**Primary Dependencies**: FastAPI, SQLModel, Next.js 16, React Hook Form, TanStack Query
**Storage**: Neon PostgreSQL (serverless) - Task entity from 001-system-architecture
**Testing**: pytest (backend), Vitest (frontend)
**Target Platform**: Web (Vercel frontend, Railway/Render backend)
**Project Type**: Web application (monorepo with frontend + backend)
**Performance Goals**: <2s API response, task list loads 100 tasks in <2s (SC-003, SC-007)
**Constraints**: User isolation (FR-009), validation (FR-010), title required (FR-001)
**Scale/Scope**: 100+ tasks per user, concurrent multi-user access

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

> **Note**: Constitution file contains template placeholders. Following established patterns from 001-system-architecture:
> - Test-first development when possible
> - Simple, minimal implementations
> - Proper observability (logging, error handling)
> - Security-first (user isolation)

| Gate | Status | Notes |
|------|--------|-------|
| Simplicity | PASS | Standard CRUD, no over-engineering |
| Test Coverage | PASS | Unit + integration tests for all operations |
| Security | PASS | User isolation via user_id FK, JWT auth required |
| Observability | PASS | Structured error responses, validation messages |

## Project Structure

### Documentation (this feature)

```text
specs/002-task-crud/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (extends 001 Task entity)
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (Task API contracts)
│   └── tasks-api.yaml
└── tasks.md             # Phase 2 output (created by /sp.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/
│   │   └── task.py          # Task SQLModel (from 001)
│   ├── services/
│   │   └── task_service.py  # Task business logic
│   ├── api/
│   │   └── v1/
│   │       └── tasks.py     # Task CRUD endpoints
│   └── core/
│       └── exceptions.py    # Task-specific exceptions
└── tests/
    ├── unit/
    │   └── test_task_service.py
    ├── integration/
    │   └── test_tasks_api.py
    └── contract/
        └── test_task_schema.py

frontend/
├── src/
│   ├── app/
│   │   └── (dashboard)/
│   │       └── tasks/
│   │           ├── page.tsx         # Task list view
│   │           └── [id]/
│   │               └── edit/page.tsx # Task edit view
│   ├── components/
│   │   └── tasks/
│   │       ├── TaskList.tsx
│   │       ├── TaskItem.tsx
│   │       ├── TaskForm.tsx
│   │       ├── DeleteConfirmModal.tsx
│   │       └── EmptyState.tsx
│   └── lib/
│       └── api/
│           └── tasks.ts     # Task API client
└── tests/
    └── components/
        └── tasks/
```

**Structure Decision**: Extends web application structure from 001-system-architecture. Task-specific code organized in dedicated subdirectories within existing structure.

## Complexity Tracking

No constitution violations requiring justification. Implementation follows CRUD patterns established in architecture.

## Key Decisions

### 1. Task ID Type
**Decision**: Use SERIAL (auto-increment integer) for task IDs
**Rationale**: Simpler URLs (`/tasks/123`), sufficient for single-user scope, matches data-model.md
**Alternative Rejected**: UUID - adds complexity without benefit for non-shared tasks

### 2. Optimistic UI Updates
**Decision**: Use optimistic updates for toggle complete, server-confirm for create/delete
**Rationale**: Toggle is frequent and reversible; create/delete need confirmation
**Alternative Rejected**: Full optimistic - too complex for MVP, harder error recovery

### 3. Confirmation Pattern
**Decision**: Modal confirmation for delete only (FR-008)
**Rationale**: Deletion is irreversible; other operations are undoable
**Alternative Rejected**: Confirm for all mutations - adds friction to common operations

### 4. Form Validation
**Decision**: Client-side + server-side validation with React Hook Form
**Rationale**: Immediate feedback to user, server is source of truth
**Alternative Rejected**: Server-only - poor UX with latency

### 5. List Pagination
**Decision**: No pagination in MVP, load all user tasks
**Rationale**: SC-007 requires only 100 tasks; pagination adds complexity
**Alternative Rejected**: Pagination - premature optimization for MVP

## Risk Analysis

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Race condition on toggle | Low | Low | Last-write-wins, optimistic UI handles |
| Stale data after edit | Medium | Low | TanStack Query cache invalidation |
| Delete wrong task | Low | High | Modal confirmation (FR-008) |
| Title validation bypass | Low | High | Server-side validation always |

## Phase 0 Output

See [research.md](./research.md) for detailed technology research.

## Phase 1 Output

See:
- [data-model.md](./data-model.md) - Task entity details and validation
- [contracts/tasks-api.yaml](./contracts/tasks-api.yaml) - Task API specification
- [quickstart.md](./quickstart.md) - Developer setup for task CRUD

## Next Steps

After `/sp.plan` completes:
1. Run `/sp.tasks` to generate implementation tasks
2. Begin with backend API endpoints (Task CRUD)
3. Add frontend components after API is testable
4. Write integration tests for full flow
