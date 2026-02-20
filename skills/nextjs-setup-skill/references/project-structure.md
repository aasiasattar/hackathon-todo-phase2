# Next.js Project Structure Guide

## Directory Organization

```
frontend/
├── src/
│   ├── app/                     # App Router (pages and layouts)
│   │   ├── (auth)/              # Route group for auth pages
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/         # Route group for authenticated pages
│   │   │   ├── layout.tsx       # Dashboard layout with nav
│   │   │   ├── tasks/
│   │   │   │   └── page.tsx
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   ├── api/                 # API routes (if needed)
│   │   ├── layout.tsx           # Root layout
│   │   ├── page.tsx             # Home page
│   │   ├── loading.tsx          # Loading UI
│   │   ├── error.tsx            # Error UI
│   │   ├── not-found.tsx        # 404 page
│   │   └── globals.css          # Global styles
│   │
│   ├── components/              # React components
│   │   ├── ui/                  # Base UI components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   └── modal.tsx
│   │   ├── forms/               # Form components
│   │   │   ├── task-form.tsx
│   │   │   └── login-form.tsx
│   │   └── layout/              # Layout components
│   │       ├── header.tsx
│   │       ├── sidebar.tsx
│   │       └── footer.tsx
│   │
│   ├── lib/                     # Utilities and helpers
│   │   ├── api.ts               # API client
│   │   ├── utils.ts             # General utilities
│   │   └── cn.ts                # Tailwind class merger
│   │
│   ├── services/                # API integration layer
│   │   ├── tasks.ts             # Task API calls
│   │   ├── auth.ts              # Auth API calls
│   │   └── types.ts             # Shared TypeScript types
│   │
│   ├── hooks/                   # Custom React hooks
│   │   ├── use-tasks.ts
│   │   └── use-auth.ts
│   │
│   └── context/                 # React context providers
│       └── auth-context.tsx
│
├── public/                      # Static assets
│   ├── favicon.ico
│   └── images/
│
├── .env.local.example           # Environment template
├── .env.local                   # Local environment (gitignored)
├── next.config.ts               # Next.js configuration
├── tailwind.config.ts           # Tailwind configuration
├── tsconfig.json                # TypeScript configuration
├── postcss.config.mjs           # PostCSS configuration
└── package.json
```

## File Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Pages | `page.tsx` | `app/tasks/page.tsx` |
| Layouts | `layout.tsx` | `app/(dashboard)/layout.tsx` |
| Components | kebab-case | `task-card.tsx` |
| Utilities | kebab-case | `api-client.ts` |
| Hooks | `use-*.ts` | `use-tasks.ts` |
| Types | PascalCase | `Task`, `User` |

## Route Groups

Use `(folder)` syntax for logical grouping without affecting URL:

```
app/
├── (auth)/           # /login, /register
│   ├── login/
│   └── register/
├── (dashboard)/      # /tasks, /settings
│   ├── tasks/
│   └── settings/
```

## Server vs Client Components

**Server Components (default):**
- Data fetching
- Backend access
- Sensitive operations
- Large dependencies

**Client Components (`'use client'`):**
- Interactivity (onClick, onChange)
- Browser APIs
- State (useState, useReducer)
- Effects (useEffect)

## Component Organization

```typescript
// src/components/ui/button.tsx
'use client';

import { cn } from '@/lib/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'rounded font-medium transition-colors',
        // variant styles
        variant === 'primary' && 'bg-blue-600 text-white hover:bg-blue-700',
        variant === 'secondary' && 'bg-gray-200 text-gray-900 hover:bg-gray-300',
        variant === 'danger' && 'bg-red-600 text-white hover:bg-red-700',
        // size styles
        size === 'sm' && 'px-3 py-1.5 text-sm',
        size === 'md' && 'px-4 py-2',
        size === 'lg' && 'px-6 py-3 text-lg',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
```

## API Service Pattern

```typescript
// src/services/tasks.ts
import { fetchApi } from '@/lib/api';

export interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
}

export const tasksService = {
  list: () => fetchApi<{ tasks: Task[]; total: number }>('/tasks'),

  get: (id: number) => fetchApi<Task>(`/tasks/${id}`),

  create: (data: CreateTaskInput) =>
    fetchApi<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Partial<Task>) =>
    fetchApi<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    fetchApi<void>(`/tasks/${id}`, { method: 'DELETE' }),
};
```
