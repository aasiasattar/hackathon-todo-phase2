# Tasks: Task CRUD Operations

**Input**: Design documents from `/specs/002-task-crud/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/tasks-api.yaml

**Tests**: Tests are NOT explicitly requested in the specification. Test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1-US5)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`, `backend/tests/`
- **Frontend**: `frontend/src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for Task CRUD

- [ ] T001 Create backend directory structure: `backend/src/{models,services,api/v1,core}/`
- [ ] T002 [P] Create frontend directory structure: `frontend/src/{components/tasks,lib/api}/`
- [ ] T003 [P] Install backend dependencies (FastAPI, SQLModel, uvicorn) in `backend/requirements.txt`
- [ ] T004 [P] Install frontend dependencies (TanStack Query, React Hook Form) in `frontend/package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create Task model with SQLModel in `backend/src/models/task.py` (id, user_id, title, description, completed, created_at, updated_at)
- [ ] T006 [P] Create TaskCreate schema in `backend/src/models/task.py` (title required, description optional, validators)
- [ ] T007 [P] Create TaskUpdate schema in `backend/src/models/task.py` (all fields optional, validators)
- [ ] T008 [P] Create TaskRead and TaskListResponse schemas in `backend/src/models/task.py`
- [ ] T009 Create TaskService class in `backend/src/services/task_service.py` with database session dependency
- [ ] T010 [P] Create task-specific exceptions in `backend/src/core/exceptions.py` (TaskNotFoundError, ValidationError)
- [ ] T011 [P] Create base API client with auth headers in `frontend/src/lib/api/client.ts`
- [ ] T012 Create tasks API module with type definitions in `frontend/src/lib/api/tasks.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Create a New Task (Priority: P1) 🎯 MVP

**Goal**: Authenticated users can create new tasks with title and optional description

**Independent Test**: Create a task via API/UI, verify it appears in the list with status "incomplete"

### Implementation for User Story 1

- [ ] T013 [US1] Implement `create_task()` method in `backend/src/services/task_service.py` with user_id injection and timestamp generation
- [ ] T014 [US1] Implement POST `/tasks` endpoint in `backend/src/api/v1/tasks.py` with authentication and validation
- [ ] T015 [P] [US1] Create TaskForm component in `frontend/src/components/tasks/TaskForm.tsx` with React Hook Form validation
- [ ] T016 [US1] Create `useCreateTask` mutation hook in `frontend/src/lib/api/tasks.ts` using TanStack Query
- [ ] T017 [US1] Integrate TaskForm with create mutation and error handling in `frontend/src/components/tasks/TaskForm.tsx`
- [ ] T018 [US1] Add validation error display for title required and max length in TaskForm

**Checkpoint**: User Story 1 complete - users can create tasks

---

## Phase 4: User Story 2 - View Task List (Priority: P1) 🎯 MVP

**Goal**: Authenticated users can view all their tasks with title, status, and creation date

**Independent Test**: Login as user with tasks, verify all tasks display correctly; login as different user, verify isolation

### Implementation for User Story 2

- [ ] T019 [US2] Implement `list_tasks()` method in `backend/src/services/task_service.py` with user_id filtering and ORDER BY created_at DESC
- [ ] T020 [US2] Implement GET `/tasks` endpoint in `backend/src/api/v1/tasks.py` returning TaskListResponse
- [ ] T021 [P] [US2] Create TaskItem component in `frontend/src/components/tasks/TaskItem.tsx` displaying title, status badge, created date
- [ ] T022 [P] [US2] Create EmptyState component in `frontend/src/components/tasks/EmptyState.tsx` with "No tasks yet" message
- [ ] T023 [US2] Create TaskList component in `frontend/src/components/tasks/TaskList.tsx` composing TaskItem and EmptyState
- [ ] T024 [US2] Create `useTasks` query hook in `frontend/src/lib/api/tasks.ts` using TanStack Query
- [ ] T025 [US2] Create tasks page in `frontend/src/app/(dashboard)/tasks/page.tsx` integrating TaskList and TaskForm

**Checkpoint**: User Story 2 complete - users can view their task list

---

## Phase 5: User Story 3 - Mark Task as Complete (Priority: P1) 🎯 MVP

**Goal**: Users can toggle task completion status with a single click

**Independent Test**: Click complete on incomplete task, verify status changes; click again, verify it toggles back

### Implementation for User Story 3

- [ ] T026 [US3] Implement `toggle_task()` method in `backend/src/services/task_service.py` with ownership check and updated_at timestamp
- [ ] T027 [US3] Implement POST `/tasks/{taskId}/toggle` endpoint in `backend/src/api/v1/tasks.py`
- [ ] T028 [US3] Create `useToggleTask` mutation hook in `frontend/src/lib/api/tasks.ts` with optimistic update
- [ ] T029 [US3] Add toggle button/checkbox to TaskItem in `frontend/src/components/tasks/TaskItem.tsx` with optimistic UI
- [ ] T030 [US3] Handle toggle error rollback in TaskItem component

**Checkpoint**: User Story 3 complete - users can mark tasks complete/incomplete

---

## Phase 6: User Story 4 - Update Task Details (Priority: P2)

**Goal**: Users can edit task title and description

**Independent Test**: Edit a task's title and description, verify changes persist after refresh

### Implementation for User Story 4

- [ ] T031 [US4] Implement `update_task()` method in `backend/src/services/task_service.py` with partial update support and ownership check
- [ ] T032 [US4] Implement PATCH `/tasks/{taskId}` endpoint in `backend/src/api/v1/tasks.py`
- [ ] T033 [US4] Implement GET `/tasks/{taskId}` endpoint in `backend/src/api/v1/tasks.py` for edit form pre-population
- [ ] T034 [US4] Create `useUpdateTask` mutation hook in `frontend/src/lib/api/tasks.ts`
- [ ] T035 [US4] Create `useTask` query hook for single task in `frontend/src/lib/api/tasks.ts`
- [ ] T036 [US4] Create task edit page in `frontend/src/app/(dashboard)/tasks/[id]/edit/page.tsx` with pre-populated TaskForm
- [ ] T037 [US4] Add edit button to TaskItem linking to edit page in `frontend/src/components/tasks/TaskItem.tsx`

**Checkpoint**: User Story 4 complete - users can update task details

---

## Phase 7: User Story 5 - Delete a Task (Priority: P2)

**Goal**: Users can permanently delete tasks with confirmation

**Independent Test**: Delete a task, confirm deletion, verify task no longer appears

### Implementation for User Story 5

- [ ] T038 [US5] Implement `delete_task()` method in `backend/src/services/task_service.py` with ownership check
- [ ] T039 [US5] Implement DELETE `/tasks/{taskId}` endpoint in `backend/src/api/v1/tasks.py` returning 204
- [ ] T040 [P] [US5] Create DeleteConfirmModal component in `frontend/src/components/tasks/DeleteConfirmModal.tsx`
- [ ] T041 [US5] Create `useDeleteTask` mutation hook in `frontend/src/lib/api/tasks.ts` with cache invalidation
- [ ] T042 [US5] Add delete button to TaskItem in `frontend/src/components/tasks/TaskItem.tsx` triggering confirmation modal
- [ ] T043 [US5] Wire DeleteConfirmModal with delete mutation and close on success

**Checkpoint**: User Story 5 complete - users can delete tasks with confirmation

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T044 [P] Add structured logging for all task operations in `backend/src/services/task_service.py`
- [ ] T045 [P] Add loading states to all task components in `frontend/src/components/tasks/`
- [ ] T046 [P] Add error boundary for task components in `frontend/src/components/tasks/TaskErrorBoundary.tsx`
- [ ] T047 Ensure all error responses follow Error schema from `contracts/tasks-api.yaml`
- [ ] T048 [P] Add API route registration in `backend/src/api/v1/__init__.py` for tasks router
- [ ] T049 Run quickstart.md validation scenarios

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

| Story | Priority | Can Start After | Integrates With |
|-------|----------|-----------------|-----------------|
| US1: Create Task | P1 | Phase 2 | None |
| US2: View List | P1 | Phase 2 | US1 (shows created tasks) |
| US3: Toggle Complete | P1 | Phase 2 | US2 (toggles in list) |
| US4: Update Task | P2 | Phase 2 | US2 (edit from list) |
| US5: Delete Task | P2 | Phase 2 | US2 (delete from list) |

### Within Each User Story

1. Backend service method first
2. Backend API endpoint
3. Frontend API hooks
4. Frontend components
5. Integration and error handling

### Parallel Opportunities

**Setup Phase:**
```
T001 (backend dirs) can run with T002 (frontend dirs)
T003 (backend deps) can run with T004 (frontend deps)
```

**Foundational Phase:**
```
After T005 (Task model), all schema tasks (T006, T007, T008) can run in parallel
T010 (exceptions) and T011 (API client) can run in parallel
```

**User Story Phases:**
```
Once Foundational is complete:
- US1, US2, US3 can start in parallel (all P1)
- US4, US5 can start after any P1 story or in parallel with them
```

---

## Parallel Example: User Story 2

```bash
# After T020 (GET /tasks endpoint) completes:
# Launch all frontend components in parallel:
Task T021: "Create TaskItem component in frontend/src/components/tasks/TaskItem.tsx"
Task T022: "Create EmptyState component in frontend/src/components/tasks/EmptyState.tsx"
```

---

## Implementation Strategy

### MVP First (User Stories 1, 2, 3)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: US1 - Create Task
4. Complete Phase 4: US2 - View List
5. Complete Phase 5: US3 - Toggle Complete
6. **STOP and VALIDATE**: Test all P1 stories independently
7. Deploy/demo MVP

### Full Feature (Add P2 Stories)

8. Complete Phase 6: US4 - Update Task
9. Complete Phase 7: US5 - Delete Task
10. Complete Phase 8: Polish
11. Final validation

### Incremental Delivery

| Increment | Stories | Value Delivered |
|-----------|---------|-----------------|
| MVP | US1 + US2 + US3 | Core task management |
| v1.1 | + US4 | Task editing |
| v1.2 | + US5 | Task deletion |

---

## Summary

| Metric | Value |
|--------|-------|
| **Total Tasks** | 49 |
| **Setup Tasks** | 4 |
| **Foundational Tasks** | 8 |
| **US1 Tasks** | 6 |
| **US2 Tasks** | 7 |
| **US3 Tasks** | 5 |
| **US4 Tasks** | 7 |
| **US5 Tasks** | 6 |
| **Polish Tasks** | 6 |
| **Parallel Opportunities** | 18 tasks marked [P] |
| **MVP Scope** | US1 + US2 + US3 (18 tasks after foundation) |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Backend endpoints depend on 003-user-auth for JWT authentication (assumed ready)
