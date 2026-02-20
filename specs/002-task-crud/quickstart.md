# Quickstart: Task CRUD Operations

**Feature**: 002-task-crud
**Date**: 2026-02-08
**Prerequisites**: [001-system-architecture](../001-system-architecture/quickstart.md) completed

## Overview

This guide covers implementing Task CRUD operations. By the end, you'll have:
- Backend API endpoints for task management
- Frontend components for task UI
- Full create, read, update, delete functionality

## Backend Setup

### 1. Create Task Service

```bash
# From repository root
touch backend/src/services/task_service.py
```

```python
# backend/src/services/task_service.py
from uuid import UUID
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from datetime import datetime, UTC

from models.task import Task, TaskCreate, TaskUpdate, TaskRead

class TaskNotFoundError(Exception):
    """Raised when task is not found or not owned by user."""
    pass

class TaskService:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_tasks(self, user_id: UUID) -> list[TaskRead]:
        """Get all tasks for a user, newest first."""
        statement = (
            select(Task)
            .where(Task.user_id == user_id)
            .order_by(Task.created_at.desc())
        )
        result = await self.session.exec(statement)
        return [TaskRead.model_validate(task) for task in result.all()]

    async def get_task(self, task_id: int, user_id: UUID) -> TaskRead:
        """Get a single task by ID, verifying ownership."""
        task = await self._get_task_or_raise(task_id, user_id)
        return TaskRead.model_validate(task)

    async def create_task(self, user_id: UUID, data: TaskCreate) -> TaskRead:
        """Create a new task for a user."""
        task = Task(
            user_id=user_id,
            title=data.title,
            description=data.description,
            completed=False,
        )
        self.session.add(task)
        await self.session.commit()
        await self.session.refresh(task)
        return TaskRead.model_validate(task)

    async def update_task(
        self, task_id: int, user_id: UUID, data: TaskUpdate
    ) -> TaskRead:
        """Update an existing task."""
        task = await self._get_task_or_raise(task_id, user_id)

        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(task, key, value)

        task.updated_at = datetime.now(UTC)
        await self.session.commit()
        await self.session.refresh(task)
        return TaskRead.model_validate(task)

    async def toggle_task(self, task_id: int, user_id: UUID) -> TaskRead:
        """Toggle task completion status."""
        task = await self._get_task_or_raise(task_id, user_id)
        task.completed = not task.completed
        task.updated_at = datetime.now(UTC)
        await self.session.commit()
        await self.session.refresh(task)
        return TaskRead.model_validate(task)

    async def delete_task(self, task_id: int, user_id: UUID) -> None:
        """Delete a task."""
        task = await self._get_task_or_raise(task_id, user_id)
        await self.session.delete(task)
        await self.session.commit()

    async def _get_task_or_raise(self, task_id: int, user_id: UUID) -> Task:
        """Get task with ownership check, raise if not found."""
        statement = select(Task).where(
            Task.id == task_id,
            Task.user_id == user_id
        )
        result = await self.session.exec(statement)
        task = result.first()
        if not task:
            raise TaskNotFoundError()
        return task
```

### 2. Create Task API Routes

```bash
touch backend/src/api/v1/tasks.py
```

```python
# backend/src/api/v1/tasks.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel.ext.asyncio.session import AsyncSession

from core.database import get_session
from core.auth import get_current_user
from models.user import User
from models.task import TaskCreate, TaskUpdate, TaskRead, TaskListResponse
from services.task_service import TaskService, TaskNotFoundError

router = APIRouter(prefix="/tasks", tags=["Tasks"])

def get_task_service(session: AsyncSession = Depends(get_session)) -> TaskService:
    return TaskService(session)

@router.get("", response_model=TaskListResponse)
async def list_tasks(
    user: User = Depends(get_current_user),
    service: TaskService = Depends(get_task_service),
):
    """List all tasks for the current user."""
    tasks = await service.list_tasks(user.id)
    return TaskListResponse(tasks=tasks, count=len(tasks))

@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
async def create_task(
    data: TaskCreate,
    user: User = Depends(get_current_user),
    service: TaskService = Depends(get_task_service),
):
    """Create a new task."""
    return await service.create_task(user.id, data)

@router.get("/{task_id}", response_model=TaskRead)
async def get_task(
    task_id: int,
    user: User = Depends(get_current_user),
    service: TaskService = Depends(get_task_service),
):
    """Get a specific task."""
    try:
        return await service.get_task(task_id, user.id)
    except TaskNotFoundError:
        raise HTTPException(status_code=404, detail="Task not found")

@router.patch("/{task_id}", response_model=TaskRead)
async def update_task(
    task_id: int,
    data: TaskUpdate,
    user: User = Depends(get_current_user),
    service: TaskService = Depends(get_task_service),
):
    """Update a task."""
    try:
        return await service.update_task(task_id, user.id, data)
    except TaskNotFoundError:
        raise HTTPException(status_code=404, detail="Task not found")

@router.post("/{task_id}/toggle", response_model=TaskRead)
async def toggle_task(
    task_id: int,
    user: User = Depends(get_current_user),
    service: TaskService = Depends(get_task_service),
):
    """Toggle task completion status."""
    try:
        return await service.toggle_task(task_id, user.id)
    except TaskNotFoundError:
        raise HTTPException(status_code=404, detail="Task not found")

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    user: User = Depends(get_current_user),
    service: TaskService = Depends(get_task_service),
):
    """Delete a task."""
    try:
        await service.delete_task(task_id, user.id)
    except TaskNotFoundError:
        raise HTTPException(status_code=404, detail="Task not found")
```

### 3. Register Routes

```python
# backend/src/api/v1/__init__.py
from fastapi import APIRouter
from .tasks import router as tasks_router

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(tasks_router)
```

## Frontend Setup

### 1. Create Task API Client

```bash
mkdir -p frontend/src/lib/api
touch frontend/src/lib/api/tasks.ts
```

```typescript
// frontend/src/lib/api/tasks.ts
import { Task, TaskCreate, TaskUpdate, TaskListResponse } from '@/types/task'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

async function fetchWithAuth(url: string, options: RequestInit = {}) {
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

export const tasksApi = {
  list: async (): Promise<TaskListResponse> => {
    const response = await fetchWithAuth('/api/v1/tasks')
    return response.json()
  },

  get: async (id: number): Promise<Task> => {
    const response = await fetchWithAuth(`/api/v1/tasks/${id}`)
    return response.json()
  },

  create: async (data: TaskCreate): Promise<Task> => {
    const response = await fetchWithAuth('/api/v1/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.json()
  },

  update: async (id: number, data: TaskUpdate): Promise<Task> => {
    const response = await fetchWithAuth(`/api/v1/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    return response.json()
  },

  toggle: async (id: number): Promise<Task> => {
    const response = await fetchWithAuth(`/api/v1/tasks/${id}/toggle`, {
      method: 'POST',
    })
    return response.json()
  },

  delete: async (id: number): Promise<void> => {
    await fetchWithAuth(`/api/v1/tasks/${id}`, {
      method: 'DELETE',
    })
  },
}
```

### 2. Create Task Hooks

```bash
touch frontend/src/lib/hooks/useTasks.ts
```

```typescript
// frontend/src/lib/hooks/useTasks.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tasksApi } from '@/lib/api/tasks'
import { Task, TaskCreate, TaskUpdate } from '@/types/task'

const taskKeys = {
  all: ['tasks'] as const,
  list: () => [...taskKeys.all, 'list'] as const,
  detail: (id: number) => [...taskKeys.all, 'detail', id] as const,
}

export function useTaskList() {
  return useQuery({
    queryKey: taskKeys.list(),
    queryFn: () => tasksApi.list(),
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: TaskCreate) => tasksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list() })
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: TaskUpdate }) =>
      tasksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list() })
    },
  })
}

export function useToggleTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => tasksApi.toggle(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.list() })
      const previous = queryClient.getQueryData(taskKeys.list())

      queryClient.setQueryData(taskKeys.list(), (old: { tasks: Task[] }) => ({
        ...old,
        tasks: old.tasks.map((t) =>
          t.id === id ? { ...t, completed: !t.completed } : t
        ),
      }))

      return { previous }
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(taskKeys.list(), context?.previous)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list() })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => tasksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list() })
    },
  })
}
```

## Testing

### Backend Tests

```bash
# Run task service tests
cd backend
uv run pytest tests/unit/test_task_service.py -v

# Run API integration tests
uv run pytest tests/integration/test_tasks_api.py -v
```

### Frontend Tests

```bash
# Run component tests
cd frontend
npm test -- --testPathPattern=tasks
```

## Verification Checklist

- [ ] `GET /api/v1/tasks` returns user's tasks
- [ ] `POST /api/v1/tasks` creates a new task
- [ ] `GET /api/v1/tasks/:id` returns specific task
- [ ] `PATCH /api/v1/tasks/:id` updates task
- [ ] `POST /api/v1/tasks/:id/toggle` toggles completion
- [ ] `DELETE /api/v1/tasks/:id` removes task
- [ ] Tasks are isolated by user
- [ ] Validation errors return 400 with message
- [ ] Unauthorized requests return 401
- [ ] Missing tasks return 404

## Next Steps

1. Run `/sp.tasks` to generate detailed implementation tasks
2. Implement backend service and routes
3. Add frontend components
4. Write tests for all operations
