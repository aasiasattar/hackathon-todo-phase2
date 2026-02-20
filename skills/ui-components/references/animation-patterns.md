# Animation Patterns

Framer Motion animation presets for consistent, performant animations.

## Table of Contents
1. [Animation Variants](#animation-variants)
2. [Entry/Exit Animations](#entryexit-animations)
3. [Gesture Animations](#gesture-animations)
4. [Stagger Children](#stagger-children)
5. [Layout Animations](#layout-animations)
6. [Page Transitions](#page-transitions)
7. [Dark Theme Animations](#dark-theme-animations)

---

## Animation Variants

### Fade In

```tsx
const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

// Usage
<motion.div {...fadeIn}>Content</motion.div>
```

### Slide Up

```tsx
const slideUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3 },
};
```

### Slide In From Side

```tsx
const slideInLeft = {
  initial: { opacity: 0, x: -100 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -100 },
};

const slideInRight = {
  initial: { opacity: 0, x: 100 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 100 },
};
```

### Scale

```tsx
const scaleIn = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 },
};

const popIn = {
  initial: { opacity: 0, scale: 0.5 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 20 }
  },
};
```

---

## Entry/Exit Animations

### AnimatePresence Wrapper

```tsx
import { AnimatePresence, motion } from "framer-motion";

function List({ items }) {
  return (
    <AnimatePresence mode="popLayout">
      {items.map((item) => (
        <motion.div
          key={item.id}
          layout
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.2 }}
        >
          {item.content}
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
```

### Modal/Dialog Animation

```tsx
const modalVariants = {
  overlay: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  content: {
    initial: { opacity: 0, scale: 0.95, y: 20 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95, y: 20 },
    transition: { type: "spring", damping: 25, stiffness: 300 },
  },
};

function Modal({ isOpen, onClose, children }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50"
            {...modalVariants.overlay}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-0 flex items-center justify-center"
            {...modalVariants.content}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
```

---

## Gesture Animations

### Hover & Tap

```tsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  transition={{ type: "spring", stiffness: 400, damping: 17 }}
>
  Click me
</motion.button>
```

### Card Hover Effect

```tsx
<motion.div
  whileHover={{
    scale: 1.02,
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  }}
  transition={{ duration: 0.2 }}
  className="rounded-lg bg-card p-4"
>
  Card content
</motion.div>
```

### Drag

```tsx
<motion.div
  drag
  dragConstraints={{ left: 0, right: 300, top: 0, bottom: 300 }}
  dragElastic={0.1}
  whileDrag={{ scale: 1.1 }}
>
  Drag me
</motion.div>
```

### Swipe to Dismiss

```tsx
<motion.div
  drag="x"
  dragConstraints={{ left: 0, right: 0 }}
  onDragEnd={(_, info) => {
    if (Math.abs(info.offset.x) > 100) {
      onDismiss();
    }
  }}
>
  Swipe to dismiss
</motion.div>
```

---

## Stagger Children

### Basic Stagger

```tsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

function StaggeredList({ items }) {
  return (
    <motion.ul
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {items.map((item) => (
        <motion.li key={item.id} variants={itemVariants}>
          {item.content}
        </motion.li>
      ))}
    </motion.ul>
  );
}
```

### Grid Stagger

```tsx
const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

const gridItemVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  },
};
```

### Reverse Stagger (for exit)

```tsx
const exitContainerVariants = {
  exit: {
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1, // Reverse order
    },
  },
};
```

---

## Layout Animations

### Shared Layout

```tsx
import { LayoutGroup, motion } from "framer-motion";

function Tabs({ tabs, activeTab, setActiveTab }) {
  return (
    <LayoutGroup>
      <div className="flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="relative px-4 py-2"
          >
            {tab.label}
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 bg-primary/10 rounded-md"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}
```

### Reorder Animation

```tsx
<motion.div layout>
  {/* Content will animate when position changes */}
</motion.div>
```

### Accordion

```tsx
function AccordionItem({ title, isOpen, onToggle, children }) {
  return (
    <div>
      <button onClick={onToggle}>{title}</button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

---

## Page Transitions

### Next.js App Router

```tsx
// app/template.tsx
"use client";

import { motion } from "framer-motion";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}
```

### Route Transitions

```tsx
const pageVariants = {
  initial: { opacity: 0, x: -20 },
  in: { opacity: 1, x: 0 },
  out: { opacity: 0, x: 20 },
};

const pageTransition = {
  type: "tween",
  ease: "anticipate",
  duration: 0.4,
};

function Page({ children }) {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      {children}
    </motion.div>
  );
}
```

---

## Performance Tips

1. **Use `layout` prop sparingly** - Only on elements that need layout animation
2. **Prefer `transform` properties** - scale, x, y, rotate are GPU-accelerated
3. **Avoid animating `width`/`height`** - Use scale or layout animations instead
4. **Use `will-change`** - Framer Motion handles this, but be aware of it
5. **Reduce motion for accessibility**:

```tsx
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const variants = prefersReducedMotion
  ? {} // No animation
  : { initial: { opacity: 0 }, animate: { opacity: 1 } };
```

---

## Dark Theme Animations

Animation patterns optimized for dark backgrounds with purple accent glows.

### Gradient Orb Background

Floating ambient orbs that create depth on dark backgrounds.

```tsx
// Pulsing gradient orbs
<div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] animate-pulse" />
<div
  className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/15 rounded-full blur-[100px] animate-pulse"
  style={{ animationDelay: '1s' }}
/>

// Custom CSS for slower pulse
@keyframes slow-pulse {
  0%, 100% { opacity: 0.15; transform: scale(1); }
  50% { opacity: 0.25; transform: scale(1.05); }
}
.animate-slow-pulse {
  animation: slow-pulse 4s ease-in-out infinite;
}
```

### Purple Glow Card Hover

Card hover effect with purple glow shadow.

```tsx
<motion.div
  whileHover={{
    scale: 1.02,
    boxShadow: "0 20px 40px rgba(139, 92, 246, 0.15)",
  }}
  transition={{ duration: 0.2 }}
  className="rounded-xl bg-white/5 border border-purple-500/10 hover:border-purple-500/30"
>
  Card content
</motion.div>
```

### Button Glow Effect

Gradient button with animated glow on hover.

```tsx
<motion.button
  whileHover={{
    scale: 1.02,
    boxShadow: "0 0 30px rgba(139, 92, 246, 0.4)",
  }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: "spring", stiffness: 400, damping: 17 }}
  className="bg-gradient-to-r from-purple-600 to-violet-600 shadow-lg shadow-purple-500/25"
>
  Click me
</motion.button>
```

### Emoji Bounce Animation

Floating emoji for empty states or decorative elements.

```tsx
<motion.div
  animate={{ y: [0, -10, 0] }}
  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
  className="text-6xl"
>
  📭
</motion.div>
```

### Dark Modal Overlay

Modal with dark blur backdrop.

```tsx
const darkModalVariants = {
  overlay: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  content: {
    initial: { opacity: 0, scale: 0.95, y: 20 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95, y: 20 },
    transition: { duration: 0.2 },
  },
};

function DarkModal({ isOpen, onClose, children }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Dark blur backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            {...darkModalVariants.overlay}
            onClick={onClose}
          />
          {/* Modal content */}
          <motion.div
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 px-4"
            {...darkModalVariants.content}
          >
            <div className="rounded-2xl bg-gradient-to-b from-purple-500/10 to-[#0f0f18] border border-purple-500/20 p-6 shadow-2xl shadow-purple-500/10 backdrop-blur-xl">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
```

### Task Card Swipe Delete

Swipe animation with red glow on delete.

```tsx
<motion.div
  layout
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{
    opacity: 0,
    x: -100,
    scale: 0.8,
    transition: { duration: 0.2 }
  }}
  whileHover={{ scale: 1.02 }}
  className="bg-white/5 border border-purple-500/10 hover:border-purple-500/30"
>
  Task content
</motion.div>
```

### Purple Border Glow

Animated border that glows on interaction.

```tsx
const borderGlowVariants = {
  idle: {
    boxShadow: "inset 0 0 0 1px rgba(139, 92, 246, 0.2)",
  },
  hover: {
    boxShadow: "inset 0 0 0 1px rgba(139, 92, 246, 0.5), 0 0 20px rgba(139, 92, 246, 0.1)",
  },
  focus: {
    boxShadow: "inset 0 0 0 2px rgba(139, 92, 246, 0.6), 0 0 30px rgba(139, 92, 246, 0.15)",
  },
};

<motion.input
  variants={borderGlowVariants}
  initial="idle"
  whileHover="hover"
  whileFocus="focus"
  className="bg-black/30 rounded-lg px-4 py-2 text-white"
/>
```

### Logo Glow Animation

Logo icon with background glow effect.

```tsx
<Link href="/" className="flex items-center gap-2 group">
  <div className="relative">
    <motion.div
      whileHover={{ scale: 1.1 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      <CheckSquare className="h-8 w-8 text-purple-500" />
    </motion.div>
    {/* Glow effect */}
    <div className="absolute inset-0 blur-lg bg-purple-500/30 -z-10" />
  </div>
  <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-purple-500 bg-clip-text text-transparent">
    TaskFlow
  </span>
</Link>
```

### Stagger with Purple Glow

List stagger animation with glow effect.

```tsx
const darkContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const darkItemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    boxShadow: "0 0 0 rgba(139, 92, 246, 0)",
  },
  visible: {
    opacity: 1,
    y: 0,
    boxShadow: "0 4px 20px rgba(139, 92, 246, 0.1)",
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24,
    },
  },
};
```
