# Research: Multi-Language Support (English & Urdu)

**Feature**: 004-i18n-urdu
**Date**: 2026-02-08
**Status**: Complete
**Related Skill**: [i18n-voice-skill](../../skills/i18n-voice-skill/SKILL.md) (contains detailed patterns)

## Research Topics

### 1. next-i18next with App Router

**Decision**: Use next-i18next with i18next-resources-to-backend for dynamic loading

**Rationale**:
- Works with Next.js App Router and Server Components
- Supports both server and client translation loading
- Automatic locale detection and routing

**Alternatives Considered**:
- react-intl: More complex API, less Next.js integration
- Custom solution: More code, reinventing the wheel
- lingui: Good but smaller ecosystem

**Configuration Pattern**:
```typescript
// lib/i18n/settings.ts
export const fallbackLng = 'en'
export const languages = ['en', 'ur'] as const
export type Language = typeof languages[number]

export const defaultNS = 'common'

export function getDirection(locale: Language): 'ltr' | 'rtl' {
  return locale === 'ur' ? 'rtl' : 'ltr'
}
```

### 2. RTL Layout with CSS Logical Properties

**Decision**: Use CSS logical properties exclusively for layout

**Rationale**:
- Native browser support in all modern browsers
- Single codebase handles both LTR and RTL
- No JavaScript overhead for layout switching

**Alternatives Considered**:
- RTLCSS: Adds build complexity
- Separate stylesheets: Maintenance burden
- direction-aware Tailwind: Good complement, use with logical properties

**Key Property Mappings**:
| Physical | Logical |
|----------|---------|
| margin-left | margin-inline-start |
| margin-right | margin-inline-end |
| padding-left | padding-inline-start |
| text-align: left | text-align: start |
| left | inset-inline-start |

**Implementation**:
```css
/* Use logical properties everywhere */
.card {
  margin-inline-start: 1rem;  /* Works in both LTR and RTL */
  padding-inline-end: 0.5rem;
  text-align: start;
}

/* Set direction on html element */
html[dir="rtl"] {
  direction: rtl;
}
```

### 3. Noto Nastaliq Urdu Font

**Decision**: Use Noto Nastaliq Urdu from Google Fonts via next/font

**Rationale**:
- Free, high-quality Nastaliq typeface
- Supports proper Urdu ligatures and character connections
- Optimized loading with next/font

**Alternatives Considered**:
- Jameel Noori Nastaleeq: Higher quality but licensing unclear
- System fonts: Inconsistent across platforms
- Mehr Nastaliq: Good but less web-optimized

**Implementation**:
```typescript
// app/[locale]/layout.tsx
import { Noto_Nastaliq_Urdu, Inter } from 'next/font/google'

const urduFont = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-urdu',
  display: 'swap',
})

const englishFont = Inter({
  subsets: ['latin'],
  variable: '--font-english',
})

// CSS
:root {
  --font-family: var(--font-english), system-ui, sans-serif;
}

[lang="ur"] {
  --font-family: var(--font-urdu), 'Jameel Noori Nastaleeq', serif;
  font-size: 1.1em; /* Urdu often needs larger size */
  line-height: 2;   /* More line height for Nastaliq */
}
```

### 4. Next.js Middleware for Locale Detection

**Decision**: Use middleware for locale detection and redirect

**Rationale**:
- Runs at edge, fast redirect before page loads
- Can detect from cookie, URL, or Accept-Language header
- Preserves original URL for language switch

**Implementation**:
```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server'
import { languages, fallbackLng } from './lib/i18n/settings'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Check if pathname has locale
  const pathnameHasLocale = languages.some(
    locale => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathnameHasLocale) return NextResponse.next()

  // Detect locale from cookie or Accept-Language
  const cookieLocale = request.cookies.get('i18next')?.value
  const locale = cookieLocale && languages.includes(cookieLocale as any)
    ? cookieLocale
    : fallbackLng

  // Redirect to locale-prefixed path
  return NextResponse.redirect(
    new URL(`/${locale}${pathname}`, request.url)
  )
}
```

### 5. Language Preference Persistence

**Decision**: Dual storage: User table for authenticated, localStorage for anonymous

**Rationale**:
- Authenticated users get preference synced across devices (FR-006)
- Anonymous users get local persistence (FR-007)
- Preference migrated to account on signup (spec scenario 3.4)

**Backend Schema Addition**:
```python
# Add to User model
class User(SQLModel, table=True):
    # ... existing fields
    language_preference: str = Field(default="en", max_length=5)
```

**Frontend Pattern**:
```typescript
// hooks/useLanguagePreference.ts
export function useLanguagePreference() {
  const { user } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const setLanguage = async (lang: Language) => {
    // Update URL
    const newPath = `/${lang}${pathname.replace(/^\/[a-z]{2}/, '')}`
    router.push(newPath)

    // Persist locally
    localStorage.setItem('language', lang)
    document.cookie = `i18next=${lang};path=/;max-age=31536000`

    // Sync to server if authenticated
    if (user) {
      await api.preferences.setLanguage(lang)
    }
  }

  return { setLanguage }
}
```

### 6. Translation File Structure

**Decision**: Single namespace (common.json) with nested keys

**Rationale**:
- ~50 translation keys is manageable in one file
- Nested structure for organization
- Easy to validate completeness

**Structure**:
```json
{
  "nav": {
    "home": "Home",
    "tasks": "Tasks",
    "signIn": "Sign In",
    "signOut": "Sign Out"
  },
  "tasks": {
    "add": "Add Task",
    "title": "Task Title",
    "complete": "Complete",
    "delete": "Delete",
    "empty": "No tasks yet"
  },
  "auth": {
    "email": "Email",
    "password": "Password",
    "signIn": "Sign In",
    "createAccount": "Create Account"
  },
  "messages": {
    "taskCreated": "Task created successfully",
    "taskDeleted": "Task deleted",
    "error": "Something went wrong"
  }
}
```

### 7. Icon Mirroring for RTL

**Decision**: Use CSS transform for directional icons, preserve non-directional

**Rationale**:
- FR-012 requires directional icon mirroring
- Not all icons should mirror (checkmarks, play buttons)
- CSS-based, no duplicate icons needed

**Implementation**:
```css
/* Icons that should mirror in RTL */
[dir="rtl"] .icon-directional {
  transform: scaleX(-1);
}

/* Icons that should NOT mirror */
.icon-static {
  /* checkmarks, play buttons, etc. */
}
```

**Icons to Mirror**:
- Arrows (left/right)
- Chevrons
- Navigation icons
- Progress indicators

**Icons to Preserve**:
- Checkmarks
- Close/X icons
- Play/Pause
- Volume controls

### 8. Form Element RTL Alignment

**Decision**: Use CSS logical properties + proper input direction

**Rationale**:
- FR-015 requires proper RTL form alignment
- Inputs should be RTL but email/numbers stay LTR
- Labels align to start (right in RTL)

**Implementation**:
```css
/* Form container */
.form-group {
  text-align: start;
}

/* Labels */
.form-label {
  display: block;
  margin-block-end: 0.25rem;
}

/* Inputs that should stay LTR even in RTL */
input[type="email"],
input[type="tel"],
input[type="number"],
input[type="url"] {
  direction: ltr;
  text-align: start;
}
```

## Resolved Clarifications

| Item | Resolution |
|------|------------|
| i18n library | next-i18next with App Router |
| URL strategy | Locale prefix (/en/, /ur/) |
| RTL approach | CSS logical properties + dir attribute |
| Font | Noto Nastaliq Urdu via next/font |
| Translation format | JSON namespace files |
| Preference storage | User table + localStorage |
| Number format | Western Arabic (0-9) per FR-014 |

## References

- [i18n-voice-skill references](../../skills/i18n-voice-skill/references/) - Detailed implementation patterns
- [next-i18next App Router](https://github.com/i18next/next-i18next)
- [CSS Logical Properties MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Logical_Properties)
- [Noto Nastaliq Urdu](https://fonts.google.com/noto/specimen/Noto+Nastaliq+Urdu)
