---
name: ui-components
description: |
  Creates production-ready React components with TypeScript for Next.js 16+.
  This skill should be used when: (1) Building UI components with shadcn/ui,
  (2) Adding Framer Motion animations, (3) Implementing Lucide React icons,
  (4) Creating dark theme components with glassmorphism effects,
  (5) Building task management UI (TaskCard, TaskForm, TaskFilters),
  (6) Creating auth flows (signin/signup forms), (7) Building layouts and navigation,
  (8) Applying purple gradient CTAs and blur effects.
  Triggers on: "create component", "build UI", "add animation", "task card",
  "auth form", "navbar", "hero section", "dark theme", "glassmorphism", or component-related requests.
---

# UI Components

Creates React components with TypeScript, shadcn/ui, Framer Motion, and Tailwind CSS.

## Before Implementation

| Source | Gather |
|--------|--------|
| **Project** | Existing components in `components/`, Tailwind config, shadcn setup |
| **Conversation** | Component requirements, variants needed, animation preferences |
| **Skill References** | Component patterns, animation presets, shadcn configs |

## Clarifications

### Required
- Component name and purpose?
- Which variants/states needed? (loading, error, empty, etc.)

### Optional
- Custom animations beyond defaults?
- Specific shadcn components to integrate?
- Mobile-specific behavior?

Note: Use component patterns from references for standard components.

## Inputs / Outputs

| Input | Output |
|-------|--------|
| Component name + requirements | TypeScript React component file |
| "setup ui libraries" | Installed deps + configured shadcn |
| Component type (TaskCard, AuthForm, etc.) | Full component with patterns applied |

## Tech Stack

| Library | Version | Purpose |
|---------|---------|---------|
| Next.js | 16+ | App Router, Server Components |
| React | 19 | Component framework |
| TypeScript | 5.x | Type safety |
| shadcn/ui | latest | Component primitives |
| Tailwind CSS | 4.x | Styling |
| Framer Motion | 11+ | Animations |
| Lucide React | latest | Icons |
| next-themes | latest | Dark mode |

## Dark Theme Design System

Default aesthetic: Modern dark glassmorphism with purple accents.

### Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `#0a0a0f` | Page background |
| `--foreground` | `#f4f4f5` | Primary text |
| `--primary` | `#a855f7` | Accent color (purple-500) |
| `--primary-hover` | `#9333ea` | Accent hover (purple-600) |
| `--muted` | `#27272a` | Muted backgrounds |
| `--border` | `rgba(139, 92, 246, 0.15)` | Purple-tinted borders |

### Purple Gradient Variants

```css
/* Primary gradient */
bg-gradient-to-r from-purple-600 to-violet-600

/* Hover gradient */
hover:from-purple-500 hover:to-violet-500

/* Glow shadow */
shadow-lg shadow-purple-500/25

/* Border glow */
border-purple-500/20 hover:border-purple-500/40
```

### Glassmorphism Classes

```css
/* Glass card */
.glass-card {
  background: linear-gradient(
    135deg,
    rgba(139, 92, 246, 0.1) 0%,
    rgba(15, 15, 25, 0.9) 50%,
    rgba(124, 58, 237, 0.1) 100%
  );
  backdrop-filter: blur(20px);
  border: 1px solid rgba(139, 92, 246, 0.2);
  border-radius: 1rem;
}

/* Glass header */
.glass-header {
  background: rgba(10, 10, 15, 0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(139, 92, 246, 0.1);
}
```

### Animated Background Elements

```tsx
{/* Gradient orbs */}
<div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] animate-pulse" />
<div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/15 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
```

### Emoji Integration

Use emojis sparingly for visual hierarchy:
- Headers: `📋 Tasks`, `✨ Features`, `🚀 Get Started`
- Empty states: `📭 No tasks found`
- Status indicators: `✅ Done`, `⏳ Pending`, `📋 All`
- Success messages: `🎉 Account created!`

## Quick Commands

```bash
# Setup all UI libraries
./scripts/setup-ui-libraries.sh

# Generate component from template
./scripts/generate-component.sh <component-name> [--type card|form|layout]
```

## Component Catalog

### Task Management
| Component | Description | Key Features |
|-----------|-------------|--------------|
| `TaskCard` | Displays single task | Animations, status badge, actions |
| `TaskForm` | Add/edit task | Validation, date picker, priority |
| `TaskFilters` | Filter/sort tasks | Status, priority, search |
| `TaskList` | Task container | Virtual scroll, empty state |

### Authentication
| Component | Description | Key Features |
|-----------|-------------|--------------|
| `AuthForm` | Signin/signup | Mode toggle, validation, OAuth |
| `UserMenu` | User dropdown | Avatar, signout, settings |

### Layout
| Component | Description | Key Features |
|-----------|-------------|--------------|
| `Header` | Top navigation | Logo, nav links, user menu |
| `Hero` | Landing hero | CTA, animations, responsive |
| `PageLayout` | Page wrapper | Sidebar, header, content |
| `Container` | Content wrapper | Max-width, padding |

## Component Patterns

See [references/component-patterns.md](references/component-patterns.md) for:
- Base component structure
- Props interface patterns
- Composition patterns
- Error boundary integration

See [references/animation-patterns.md](references/animation-patterns.md) for:
- Entry/exit animations
- Gesture animations
- Stagger children
- Layout animations
- Dark theme glow effects

See [references/shadcn-config.md](references/shadcn-config.md) for:
- Installation and setup
- Theme customization
- Component variants

## Must Follow

- Use `"use client"` directive for interactive components
- Define Props interface with `interface ComponentNameProps`
- Export as named export: `export function ComponentName()`
- Use `cn()` utility for conditional classes
- Support `className` prop for style overrides
- Implement loading/error/empty states where applicable

## Must Avoid

- Don't use `React.FC` - use explicit return types
- Don't hardcode colors - use Tailwind theme tokens
- Don't skip dark mode - use `dark:` variants
- Don't mix CSS modules with Tailwind
- Don't forget `key` props in lists
- Don't use inline styles except for dynamic values

## Output Checklist

Before delivering component:
- [ ] TypeScript types defined and exported
- [ ] Props interface documented with JSDoc
- [ ] Dark mode variants applied
- [ ] Responsive breakpoints handled
- [ ] Accessibility attributes (aria-*, role)
- [ ] Loading state implemented (if async)
- [ ] Animation variants applied (if interactive)
