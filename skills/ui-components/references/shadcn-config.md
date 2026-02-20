# shadcn/ui Configuration

Setup and customization guide for shadcn/ui with Next.js 16+.

## Table of Contents
1. [Installation](#installation)
2. [Required Components](#required-components)
3. [Theme Configuration](#theme-configuration)
4. [Dark Mode Setup](#dark-mode-setup)
5. [Component Variants](#component-variants)
6. [Utility Functions](#utility-functions)

---

## Installation

### Initialize shadcn/ui

```bash
npx shadcn@latest init
```

Configuration options:
```
Style: Default
Base color: Slate
CSS variables: Yes
Tailwind config: tailwind.config.ts
Components path: @/components
Utils path: @/lib/utils
React Server Components: Yes
```

### Install Components

```bash
# Essential components
npx shadcn@latest add button card input label

# Form components
npx shadcn@latest add form select textarea checkbox

# Feedback components
npx shadcn@latest add alert badge toast

# Navigation components
npx shadcn@latest add dropdown-menu navigation-menu sheet

# Data display
npx shadcn@latest add avatar separator table

# Overlay components
npx shadcn@latest add dialog popover tooltip

# Date components
npx shadcn@latest add calendar
```

---

## Required Components

For the task management app, install these components:

```bash
npx shadcn@latest add \
  button \
  card \
  input \
  label \
  textarea \
  checkbox \
  select \
  badge \
  avatar \
  dropdown-menu \
  popover \
  calendar \
  separator \
  sheet \
  dialog \
  toast
```

---

## Theme Configuration

### CSS Variables (globals.css)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}
```

### Custom Colors

Add custom status colors:

```css
@layer base {
  :root {
    /* Status colors */
    --status-pending: 220 13% 91%;
    --status-in-progress: 217 91% 60%;
    --status-completed: 142 71% 45%;

    /* Priority colors */
    --priority-low: 142 71% 45%;
    --priority-medium: 45 93% 47%;
    --priority-high: 0 84% 60%;
  }

  .dark {
    --status-pending: 217 32% 17%;
    --status-in-progress: 217 91% 40%;
    --status-completed: 142 71% 35%;

    --priority-low: 142 71% 35%;
    --priority-medium: 45 93% 37%;
    --priority-high: 0 62% 40%;
  }
}
```

---

## Dark Mode Setup

### Install next-themes

```bash
npm install next-themes
```

### Theme Provider

```tsx
// components/providers/theme-provider.tsx
"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

### Root Layout

```tsx
// app/layout.tsx
import { ThemeProvider } from "@/components/providers/theme-provider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### Theme Toggle Component

```tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
```

---

## Component Variants

### Button Variants

```tsx
// Custom button with status variants
import { cva } from "class-variance-authority";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        success: "bg-green-600 text-white hover:bg-green-700",
        warning: "bg-yellow-500 text-white hover:bg-yellow-600",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
```

### Badge Variants

```tsx
const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground",
        // Status variants
        pending: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
        inProgress: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
        completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
        // Priority variants
        low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
        medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
        high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);
```

---

## Utility Functions

### cn() Utility

```tsx
// lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### Format Date

```tsx
// lib/utils.ts
import { format, formatDistanceToNow } from "date-fns";

export function formatDate(date: Date | string) {
  return format(new Date(date), "PPP");
}

export function formatRelativeDate(date: Date | string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}
```

### Status/Priority Helpers

```tsx
// lib/task-utils.ts
export const statusConfig = {
  pending: {
    label: "Pending",
    color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
    icon: "Clock",
  },
  in_progress: {
    label: "In Progress",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    icon: "Loader2",
  },
  completed: {
    label: "Completed",
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    icon: "CheckCircle2",
  },
} as const;

export const priorityConfig = {
  low: {
    label: "Low",
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    value: 1,
  },
  medium: {
    label: "Medium",
    color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    value: 2,
  },
  high: {
    label: "High",
    color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    value: 3,
  },
} as const;
```
