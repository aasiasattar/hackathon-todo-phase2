---
name: nextjs-setup-skill
description: This skill initializes and configures Next.js 16 App Router projects with TypeScript and Tailwind CSS. This skill should be used when setting up a new Next.js frontend, creating a React web application, initializing a monorepo frontend directory, or configuring Next.js environment variables. Triggers on requests like "set up Next.js", "create frontend", "initialize Next.js project", or "configure Next.js environment".
---

# Next.js Setup Skill

Initialize production-ready Next.js 16 projects with App Router, TypeScript, and Tailwind CSS.

## Before Implementation

Gather context before proceeding:

| Source | Gather |
|--------|--------|
| **Codebase** | Existing monorepo structure, package manager (npm/yarn/pnpm), existing frontend directories |
| **Conversation** | User's project requirements, API URL, naming preferences |
| **Skill References** | Structure patterns from `references/project-structure.md` |

## Clarifications

### Required
1. **Project path**: Where to create the project? (e.g., `./frontend`, `./apps/web`)
2. **Project name**: Name for the Next.js app? (e.g., `my-app`, `todo-frontend`)
3. **API URL**: Backend API base URL for environment config? (e.g., `http://localhost:8000/api/v1`)

### Optional (if relevant)
4. **Additional packages**: Need shadcn/ui, next-auth, or other packages?
5. **Custom theme**: Specific Tailwind colors or theme configuration?
6. **Package manager**: Prefer npm, yarn, or pnpm? (default: npm)

Note: Avoid asking too many questions at once. Start with required clarifications.

## Quick Start

For standard project setup, run:

```bash
scripts/init-nextjs.sh <project-path> [project-name]
```

Example:
```bash
scripts/init-nextjs.sh ./frontend my-app
```

## Workflow

### 1. Project Initialization

Run the initialization script or manually execute:

```bash
npx create-next-app@latest <project-name> \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"
```

**Standard options:**
- TypeScript: Yes
- Tailwind CSS: Yes
- ESLint: Yes
- App Router: Yes
- `src/` directory: Yes
- Import alias: `@/*`

### 2. Environment Setup

Run the environment setup script:

```bash
scripts/setup-env.sh <project-path>
```

This creates:
- `.env.local.example` - Template with required variables
- `.env.local` - Local development config (gitignored)

**Required variables:**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 3. Project Structure

After setup, the project structure should be:

```
frontend/
├── src/
│   ├── app/                 # App Router pages
│   │   ├── layout.tsx       # Root layout
│   │   ├── page.tsx         # Home page
│   │   └── globals.css      # Global styles
│   ├── components/          # Reusable UI components
│   │   └── ui/              # Base UI components
│   ├── lib/                 # Utilities
│   │   └── api.ts           # API client
│   └── services/            # API integration layer
├── public/                  # Static assets
├── .env.local.example       # Environment template
├── next.config.ts           # Next.js configuration
├── tailwind.config.ts       # Tailwind configuration
├── tsconfig.json            # TypeScript configuration
└── package.json
```

See [references/project-structure.md](references/project-structure.md) for detailed file organization.

### 4. API Client Setup

Create `src/lib/api.ts`:

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error?.message || 'API request failed');
  }

  return res.json();
}
```

### 5. Verification

Verify setup:

```bash
cd <project-path>
npm run dev
# Open http://localhost:3000
```

Check:
- [ ] Dev server starts without errors
- [ ] Page renders at localhost:3000
- [ ] No TypeScript errors
- [ ] Tailwind styles apply

## Must Avoid (Anti-patterns)

| Anti-pattern | Why | Do Instead |
|--------------|-----|------------|
| Using Pages Router | Legacy, fewer features | Use App Router (`app/` directory) |
| Components outside `src/` | Breaks import aliases | Keep all code in `src/` |
| Hardcoding API URLs | Breaks across environments | Use `NEXT_PUBLIC_*` env vars |
| Using `any` types | Defeats TypeScript benefits | Define proper interfaces |
| `'use client'` everywhere | Loses SSR benefits | Default to Server Components |
| Fetching in `useEffect` | Causes waterfalls | Use Server Components or React Query |

## Troubleshooting

| Error | Cause | Fix |
|-------|-------|-----|
| `EACCES: permission denied` | Insufficient permissions | Check directory permissions or use `sudo` |
| `Port 3000 already in use` | Another process on port | Kill process: `lsof -ti:3000 \| xargs kill` or use `--port 3001` |
| `Module not found: @/*` | Import alias misconfigured | Verify `tsconfig.json` has `"@/*": ["./src/*"]` |
| `NEXT_PUBLIC_* undefined` | Env var not loaded | Restart dev server after `.env.local` changes |
| `Hydration mismatch` | Server/client render differs | Check for browser-only code in Server Components |
| `npm ERR! ERESOLVE` | Dependency conflicts | Delete `node_modules` and `package-lock.json`, reinstall |

## Scripts

| Script | Purpose |
|--------|---------|
| `scripts/init-nextjs.sh` | Initialize Next.js project with standard config |
| `scripts/setup-env.sh` | Create environment file templates |

## Documentation

| Resource | URL | Use For |
|----------|-----|---------|
| Next.js Docs | https://nextjs.org/docs | App Router, routing, data fetching |
| Tailwind CSS | https://tailwindcss.com/docs | Utility classes, configuration |
| TypeScript | https://www.typescriptlang.org/docs | Type patterns, generics |
| Next.js Examples | https://github.com/vercel/next.js/tree/canary/examples | Reference implementations |

## References

- [Project Structure Guide](references/project-structure.md) - Detailed folder organization and patterns
