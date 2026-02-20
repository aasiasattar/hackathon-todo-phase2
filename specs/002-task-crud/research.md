# Research: Task CRUD Operations

**Feature**: 002-task-crud
**Date**: 2026-02-08
**Status**: Complete
**Depends On**: [001-system-architecture research](../001-system-architecture/research.md)

## Research Topics

### 1. FastAPI CRUD Patterns

**Decision**: Use dependency injection for user context, service layer for business logic

**Rationale**:
- Separates HTTP concerns from business logic
- Testable service layer without HTTP overhead
- User context injected via JWT dependency

**Alternatives Considered**:
- All logic in route handlers: Less testable, harder to maintain
- Repository pattern: Overkill for simple CRUD

**Best Practices**:
```python
# Dependency injection pattern
async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    # Validate JWT and return user
    pass

@router.get("/tasks")
async def list_tasks(
    user: User = Depends(get_current_user),
    service: TaskService = Depends(get_task_service)
):
    return await service.get_user_tasks(user.id)
```

### 2. SQLModel Query Patterns for User-Scoped Data

**Decision**: Always filter by user_id in WHERE clause

**Rationale**:
- Enforces FR-009 (user isolation) at database level
- Simple, auditable pattern
- No risk of data leakage

**Implementation**:
```python
# Always include user_id filter
async def get_user_tasks(session: AsyncSession, user_id: UUID) -> list[Task]:
    statement = select(Task).where(Task.user_id == user_id)
    result = await session.exec(statement)
    return result.all()

# Verify ownership before mutations
async def update_task(session: AsyncSession, task_id: int, user_id: UUID, data: TaskUpdate) -> Task:
    statement = select(Task).where(Task.id == task_id, Task.user_id == user_id)
    task = (await session.exec(statement)).first()
    if not task:
        raise TaskNotFoundError()  # Could be not found OR not owned
    # ... update logic
```

### 3. Validation Strategy

**Decision**: Pydantic validators for input, SQLModel constraints for persistence

**Rationale**:
- Pydantic catches errors early with clear messages
- Database constraints are last line of defense
- FR-010 requires title validation

**Implementation**:
```python
from pydantic import field_validator

class TaskCreate(SQLModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)

    @field_validator('title')
    @classmethod
    def title_not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError('Title cannot be empty or whitespace only')
        return v.strip()
```

**Error Response Format** (from 001 research):
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title is required",
    "field": "title"
  }
}
```

### 4. TanStack Query (React Query) Integration

**Decision**: Use TanStack Query v5 for server state management

**Rationale**:
- Automatic caching and cache invalidation
- Built-in loading/error states
- Optimistic update support for toggle
- Works well with Next.js App Router

**Alternatives Considered**:
- SWR: Less features for mutations
- fetch + useState: Manual cache management
- Redux: Overkill for server state

**Best Practices**:
```typescript
// Query key factory
const taskKeys = {
  all: ['tasks'] as const,
  list: () => [...taskKeys.all, 'list'] as const,
  detail: (id: number) => [...taskKeys.all, 'detail', id] as const,
}

// List query
function useTaskList() {
  return useQuery({
    queryKey: taskKeys.list(),
    queryFn: () => api.tasks.list(),
  })
}

// Optimistic toggle
function useToggleTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.tasks.toggle(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.list() })
      const previous = queryClient.getQueryData(taskKeys.list())
      queryClient.setQueryData(taskKeys.list(), (old: Task[]) =>
        old.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
      )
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
```

### 5. React Hook Form for Task Forms

**Decision**: Use React Hook Form with Zod validation

**Rationale**:
- Minimal re-renders
- Native form validation integration
- Zod schema can match backend Pydantic models

**Implementation**:
```typescript
const taskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  description: z.string().max(2000, "Description too long").optional(),
})

function TaskForm({ onSubmit }: TaskFormProps) {
  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
  })

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <input {...form.register("title")} />
      {form.formState.errors.title && (
        <span>{form.formState.errors.title.message}</span>
      )}
    </form>
  )
}
```

### 6. Delete Confirmation Modal Pattern

**Decision**: Headless UI Dialog for accessible modal

**Rationale**:
- FR-008 requires confirmation before delete
- Headless UI provides accessibility out of the box
- Works with Tailwind CSS

**Implementation**:
```typescript
function DeleteConfirmModal({ isOpen, onClose, onConfirm, taskTitle }: Props) {
  return (
    <Dialog open={isOpen} onClose={onClose}>
      <Dialog.Panel>
        <Dialog.Title>Delete Task</Dialog.Title>
        <Dialog.Description>
          Are you sure you want to delete "{taskTitle}"? This action cannot be undone.
        </Dialog.Description>
        <div className="flex gap-2">
          <button onClick={onClose}>Cancel</button>
          <button onClick={onConfirm} className="bg-red-600">Delete</button>
        </div>
      </Dialog.Panel>
    </Dialog>
  )
}
```

### 7. Empty State Pattern

**Decision**: Dedicated EmptyState component with CTA

**Rationale**:
- FR-013 requires empty state message
- Good UX guides user to create first task

**Implementation**:
```typescript
function EmptyState() {
  return (
    <div className="text-center py-12">
      <CheckCircleIcon className="h-12 w-12 mx-auto text-gray-400" />
      <h3>No tasks yet</h3>
      <p>Get started by creating your first task</p>
      <button>Add Task</button>
    </div>
  )
}
```

### 8. Timestamp Handling

**Decision**: Server generates timestamps, client displays in local timezone

**Rationale**:
- FR-011, FR-012 require automatic timestamps
- Avoids timezone confusion
- SQLModel handles UTC storage

**Implementation**:
```python
# Backend: Always use UTC
class Task(SQLModel, table=True):
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

    def update(self, **kwargs):
        for key, value in kwargs.items():
            setattr(self, key, value)
        self.updated_at = datetime.now(UTC)
```

```typescript
// Frontend: Display in local time
function TaskItem({ task }: { task: Task }) {
  const createdAt = new Date(task.created_at).toLocaleDateString()
  // ...
}
```

## Resolved Clarifications

| Item | Resolution |
|------|------------|
| Task ID type | SERIAL integer (simpler URLs, sufficient for scope) |
| Pagination strategy | No pagination in MVP (100 task limit sufficient) |
| Optimistic updates | Toggle only; create/delete await server |
| Confirmation UX | Modal for delete only |
| Form library | React Hook Form + Zod |
| State management | TanStack Query (server state only) |

## References

- [FastAPI Dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/)
- [SQLModel Relationships](https://sqlmodel.tiangolo.com/tutorial/relationship-attributes/)
- [TanStack Query v5](https://tanstack.com/query/latest)
- [React Hook Form](https://react-hook-form.com/)
- [Headless UI Dialog](https://headlessui.com/react/dialog)
