# RTL (Right-to-Left) Layout Patterns

## Overview

RTL layouts are required for languages like Urdu, Arabic, Hebrew, and Persian. Key considerations:
- Text direction flows from right to left
- Layout mirrors horizontally
- Some elements should NOT be mirrored (icons, numbers)

## HTML Direction Attribute

```html
<!-- Document level -->
<html dir="rtl" lang="ur">

<!-- Component level -->
<div dir="rtl">
  <p>یہ اردو متن ہے</p>
</div>

<!-- Mixed content -->
<p dir="rtl">اردو: <span dir="ltr">123-456-7890</span></p>
```

## CSS Logical Properties

Use logical properties instead of physical for automatic RTL support:

| Physical | Logical |
|----------|---------|
| margin-left | margin-inline-start |
| margin-right | margin-inline-end |
| padding-left | padding-inline-start |
| padding-right | padding-inline-end |
| border-left | border-inline-start |
| border-right | border-inline-end |
| left | inset-inline-start |
| right | inset-inline-end |
| text-align: left | text-align: start |
| text-align: right | text-align: end |

```css
/* Before (doesn't work with RTL) */
.card {
  margin-left: 1rem;
  padding-right: 2rem;
  text-align: left;
}

/* After (works with both LTR and RTL) */
.card {
  margin-inline-start: 1rem;
  padding-inline-end: 2rem;
  text-align: start;
}
```

## Flexbox and Grid

Flexbox and Grid automatically reverse with direction changes:

```css
/* This will reverse in RTL */
.container {
  display: flex;
  flex-direction: row; /* Becomes right-to-left in RTL */
}
```

For elements that should NOT reverse:

```css
.no-reverse {
  direction: ltr; /* Force LTR */
}
```

## Next.js RTL Layout Wrapper

```tsx
// components/RTLProvider.tsx
'use client'

import { useEffect, useState } from 'react'
import { Language, isRtl, getDirection } from '@/lib/i18n/settings'

interface RTLProviderProps {
  children: React.ReactNode
  locale: Language
}

export function RTLProvider({ children, locale }: RTLProviderProps) {
  const direction = getDirection(locale)
  const rtl = isRtl(locale)

  useEffect(() => {
    // Update document direction
    document.documentElement.dir = direction
    document.documentElement.lang = locale

    // Add/remove RTL class for styling hooks
    if (rtl) {
      document.body.classList.add('rtl')
    } else {
      document.body.classList.remove('rtl')
    }
  }, [direction, locale, rtl])

  return (
    <div dir={direction} className={rtl ? 'rtl-layout' : 'ltr-layout'}>
      {children}
    </div>
  )
}
```

## App Router Layout Pattern

```tsx
// app/[lng]/layout.tsx
import { Language, languages, getDirection } from '@/lib/i18n/settings'
import { RTLProvider } from '@/components/RTLProvider'
import { Noto_Nastaliq_Urdu } from 'next/font/google'

const urduFont = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-urdu',
})

export async function generateStaticParams() {
  return languages.map((lng) => ({ lng }))
}

export default function RootLayout({
  children,
  params: { lng },
}: {
  children: React.ReactNode
  params: { lng: Language }
}) {
  const direction = getDirection(lng)

  return (
    <html lang={lng} dir={direction}>
      <body className={`${lng === 'ur' ? urduFont.variable : ''}`}>
        <RTLProvider locale={lng}>
          {children}
        </RTLProvider>
      </body>
    </html>
  )
}
```

## Urdu Font Loading

```tsx
// Using next/font
import { Noto_Nastaliq_Urdu, Noto_Sans } from 'next/font/google'

const urduFont = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-urdu',
  display: 'swap',
})

const englishFont = Noto_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-english',
})

// CSS
:root {
  --font-family: var(--font-english), system-ui, sans-serif;
}

[lang="ur"] {
  --font-family: var(--font-urdu), 'Jameel Noori Nastaleeq', serif;
  font-size: 1.1em; /* Urdu often needs slightly larger size */
  line-height: 1.8; /* More line height for Nastaliq scripts */
}
```

## Conditional RTL Styling

```css
/* Using :dir() pseudo-class */
:dir(rtl) .icon {
  transform: scaleX(-1); /* Mirror icon */
}

/* Using class-based approach */
.rtl-layout .chevron {
  transform: rotate(180deg);
}

/* Using attribute selector */
[dir="rtl"] .sidebar {
  border-right: none;
  border-left: 1px solid #ccc;
}
```

## Icons That Should NOT Mirror

Some icons should remain the same in RTL:
- ✓ Checkmarks
- ✗ Close/X icons
- Play/Pause buttons
- Volume controls
- Time/clock icons
- Numbers and math symbols

```css
.icon-no-mirror {
  /* Prevent mirroring */
  transform: none !important;
}

[dir="rtl"] .icon-no-mirror {
  transform: none;
}
```

## Form Input RTL

```css
/* Input placeholder alignment */
input::placeholder {
  text-align: start;
}

/* Number inputs should remain LTR */
input[type="number"],
input[type="tel"],
input[type="email"] {
  direction: ltr;
  text-align: start;
}

/* Maintain cursor position */
input:dir(rtl) {
  text-align: right;
}
```

## Testing RTL

1. **Chrome DevTools**: Emulate RTL via Elements panel
2. **Firefox**: Toggle `layout.css.dir-content.enabled`
3. **Test checklist**:
   - [ ] Text alignment correct
   - [ ] Flexbox/Grid layouts reversed
   - [ ] Icons mirrored appropriately
   - [ ] Forms work correctly
   - [ ] Scrollbars on correct side
   - [ ] Modals/dropdowns positioned correctly

## Common RTL Bugs

1. **Hardcoded left/right values**
   - Use logical properties instead

2. **Icon direction**
   - Some icons need mirroring, some don't

3. **Animations**
   - Slide animations may need reversal

4. **Third-party components**
   - May not support RTL out of the box

5. **Numbers and phone numbers**
   - Should remain LTR even in RTL context
