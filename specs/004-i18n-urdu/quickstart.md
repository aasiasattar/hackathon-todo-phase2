# Quickstart: Multi-Language Support (English & Urdu)

**Feature**: 004-i18n-urdu
**Date**: 2026-02-08
**Prerequisites**: [001-system-architecture](../001-system-architecture/quickstart.md) completed

## Overview

This guide covers implementing bilingual support with English and Urdu. By the end, you'll have:
- Language switching with RTL support
- Complete Urdu translations
- Preference persistence (authenticated + anonymous)
- Proper Urdu typography

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install next-i18next i18next react-i18next i18next-resources-to-backend
```

### 2. Create i18n Configuration

```bash
mkdir -p src/lib/i18n
touch src/lib/i18n/settings.ts
```

```typescript
// src/lib/i18n/settings.ts
export const fallbackLng = 'en'
export const languages = ['en', 'ur'] as const
export type Language = typeof languages[number]

export const defaultNS = 'common'
export const cookieName = 'i18next'

export const rtlLanguages: Language[] = ['ur']

export function isRtl(locale: Language): boolean {
  return rtlLanguages.includes(locale)
}

export function getDirection(locale: Language): 'ltr' | 'rtl' {
  return isRtl(locale) ? 'rtl' : 'ltr'
}

export function getOptions(lng: Language = fallbackLng, ns: string = defaultNS) {
  return {
    supportedLngs: languages,
    fallbackLng,
    lng,
    fallbackNS: defaultNS,
    defaultNS,
    ns,
  }
}
```

### 3. Create Translation Files

```bash
mkdir -p public/locales/en public/locales/ur
touch public/locales/en/common.json public/locales/ur/common.json
```

```json
// public/locales/en/common.json
{
  "nav": {
    "home": "Home",
    "tasks": "Tasks",
    "signIn": "Sign In",
    "signUp": "Sign Up",
    "signOut": "Sign Out",
    "settings": "Settings",
    "language": "Language"
  },
  "tasks": {
    "add": "Add Task",
    "title": "Task Title",
    "description": "Task Description",
    "complete": "Complete",
    "incomplete": "Incomplete",
    "delete": "Delete",
    "edit": "Edit",
    "save": "Save",
    "cancel": "Cancel",
    "empty": "No tasks yet"
  },
  "auth": {
    "email": "Email",
    "password": "Password",
    "name": "Name",
    "signIn": "Sign In",
    "signUp": "Sign Up",
    "createAccount": "Create Account",
    "alreadyHaveAccount": "Already have an account?",
    "dontHaveAccount": "Don't have an account?"
  },
  "messages": {
    "taskCreated": "Task created successfully",
    "taskUpdated": "Task updated successfully",
    "taskDeleted": "Task deleted",
    "confirmDelete": "Are you sure?",
    "error": "Something went wrong",
    "invalidCredentials": "Invalid email or password",
    "emailExists": "Email already registered",
    "fillRequired": "Please fill all required fields"
  }
}
```

```json
// public/locales/ur/common.json
{
  "nav": {
    "home": "ہوم",
    "tasks": "کام",
    "signIn": "سائن ان",
    "signUp": "سائن اپ",
    "signOut": "سائن آؤٹ",
    "settings": "ترتیبات",
    "language": "زبان"
  },
  "tasks": {
    "add": "کام شامل کریں",
    "title": "کام کا عنوان",
    "description": "کام کی تفصیل",
    "complete": "مکمل",
    "incomplete": "نامکمل",
    "delete": "حذف کریں",
    "edit": "ترمیم",
    "save": "محفوظ کریں",
    "cancel": "منسوخ",
    "empty": "ابھی کوئی کام نہیں"
  },
  "auth": {
    "email": "ای میل",
    "password": "پاس ورڈ",
    "name": "نام",
    "signIn": "سائن ان",
    "signUp": "سائن اپ",
    "createAccount": "اکاؤنٹ بنائیں",
    "alreadyHaveAccount": "پہلے سے اکاؤنٹ ہے؟",
    "dontHaveAccount": "اکاؤنٹ نہیں ہے؟"
  },
  "messages": {
    "taskCreated": "کام کامیابی سے بنایا گیا",
    "taskUpdated": "کام کامیابی سے اپ ڈیٹ ہوا",
    "taskDeleted": "کام حذف ہو گیا",
    "confirmDelete": "کیا آپ کو یقین ہے؟",
    "error": "کچھ غلط ہو گیا",
    "invalidCredentials": "غلط ای میل یا پاس ورڈ",
    "emailExists": "ای میل پہلے سے رجسٹرڈ ہے",
    "fillRequired": "براہ کرم تمام ضروری فیلڈز بھریں"
  }
}
```

### 4. Create RTL Provider

```bash
mkdir -p src/components/i18n
touch src/components/i18n/RTLProvider.tsx
```

```typescript
// src/components/i18n/RTLProvider.tsx
'use client'

import { useEffect } from 'react'
import { Language, isRtl, getDirection } from '@/lib/i18n/settings'

interface RTLProviderProps {
  children: React.ReactNode
  locale: Language
}

export function RTLProvider({ children, locale }: RTLProviderProps) {
  const direction = getDirection(locale)
  const rtl = isRtl(locale)

  useEffect(() => {
    document.documentElement.dir = direction
    document.documentElement.lang = locale

    if (rtl) {
      document.body.classList.add('rtl')
      document.body.classList.remove('ltr')
    } else {
      document.body.classList.add('ltr')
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

### 5. Create Language Switcher

```bash
touch src/components/i18n/LanguageSwitcher.tsx
```

```typescript
// src/components/i18n/LanguageSwitcher.tsx
'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Language, languages } from '@/lib/i18n/settings'

const languageLabels: Record<Language, string> = {
  en: 'English',
  ur: 'اردو',
}

export function LanguageSwitcher({ currentLanguage }: { currentLanguage: Language }) {
  const router = useRouter()
  const pathname = usePathname()

  const handleLanguageChange = (newLanguage: Language) => {
    if (newLanguage === currentLanguage) return

    // Replace locale in pathname
    const segments = pathname.split('/')
    segments[1] = newLanguage
    const newPathname = segments.join('/')

    // Persist preference
    localStorage.setItem('language', newLanguage)
    document.cookie = `i18next=${newLanguage};path=/;max-age=31536000`

    router.push(newPathname)
  }

  return (
    <div className="language-switcher">
      {languages.map((lang) => (
        <button
          key={lang}
          onClick={() => handleLanguageChange(lang)}
          className={lang === currentLanguage ? 'active' : ''}
          aria-label={`Switch to ${languageLabels[lang]}`}
        >
          {languageLabels[lang]}
        </button>
      ))}
    </div>
  )
}
```

### 6. Create Locale Layout

```bash
mkdir -p src/app/[locale]
touch src/app/[locale]/layout.tsx
```

```typescript
// src/app/[locale]/layout.tsx
import { Noto_Nastaliq_Urdu, Inter } from 'next/font/google'
import { Language, languages, getDirection } from '@/lib/i18n/settings'
import { RTLProvider } from '@/components/i18n/RTLProvider'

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

export async function generateStaticParams() {
  return languages.map((lng) => ({ locale: lng }))
}

export default function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode
  params: { locale: Language }
}) {
  const direction = getDirection(locale)

  return (
    <html lang={locale} dir={direction}>
      <body className={`${englishFont.variable} ${urduFont.variable}`}>
        <RTLProvider locale={locale}>
          {children}
        </RTLProvider>
      </body>
    </html>
  )
}
```

### 7. Add RTL Styles

```css
/* globals.css */

/* Base font family */
:root {
  --font-family: var(--font-english), system-ui, sans-serif;
}

[lang="ur"] {
  --font-family: var(--font-urdu), 'Jameel Noori Nastaleeq', serif;
  font-size: 1.1em;
  line-height: 2;
}

body {
  font-family: var(--font-family);
}

/* RTL-aware layout using logical properties */
.rtl-layout {
  text-align: start;
}

/* Form inputs that should stay LTR */
input[type="email"],
input[type="tel"],
input[type="number"],
input[type="url"] {
  direction: ltr;
  text-align: start;
}

/* Directional icon mirroring */
[dir="rtl"] .icon-directional {
  transform: scaleX(-1);
}

/* Use logical properties everywhere */
.card {
  margin-inline-start: 1rem;
  padding-inline-end: 0.5rem;
}

.nav-item {
  margin-inline-end: 1rem;
}
```

## Backend Setup

### 1. Add Language Preference to User Model

```python
# backend/src/models/user.py
class User(SQLModel, table=True):
    # ... existing fields ...

    language_preference: str = Field(
        default="en",
        max_length=5,
        description="User's preferred UI language (en or ur)"
    )
```

### 2. Create Preference Endpoint

```bash
touch backend/src/api/v1/preferences.py
```

```python
# backend/src/api/v1/preferences.py
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Literal

from core.auth import get_current_user
from models.user import User

router = APIRouter(prefix="/preferences", tags=["Preferences"])

class LanguagePreferenceUpdate(BaseModel):
    language: Literal['en', 'ur']

class LanguagePreferenceResponse(BaseModel):
    language: str
    direction: Literal['ltr', 'rtl']

def get_direction(lang: str) -> str:
    return 'rtl' if lang == 'ur' else 'ltr'

@router.get("/language", response_model=LanguagePreferenceResponse)
async def get_language_preference(user: User = Depends(get_current_user)):
    return LanguagePreferenceResponse(
        language=user.language_preference,
        direction=get_direction(user.language_preference)
    )

@router.patch("/language", response_model=LanguagePreferenceResponse)
async def update_language_preference(
    data: LanguagePreferenceUpdate,
    user: User = Depends(get_current_user),
    session = Depends(get_session)
):
    user.language_preference = data.language
    session.add(user)
    await session.commit()
    await session.refresh(user)

    return LanguagePreferenceResponse(
        language=user.language_preference,
        direction=get_direction(user.language_preference)
    )
```

### 3. Run Database Migration

```bash
cd backend
# Add migration for language_preference column
alembic revision --autogenerate -m "add_language_preference"
alembic upgrade head
```

## Testing

### Translation Coverage Test

```bash
# Add to package.json scripts
"check:translations": "tsx scripts/check-translations.ts"
```

```typescript
// scripts/check-translations.ts
import en from '../public/locales/en/common.json'
import ur from '../public/locales/ur/common.json'

function getKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object'
      ? getKeys(value as object, `${prefix}${key}.`)
      : [`${prefix}${key}`]
  )
}

const enKeys = getKeys(en)
const urKeys = getKeys(ur)

const missingInUr = enKeys.filter(k => !urKeys.includes(k))
const extraInUr = urKeys.filter(k => !enKeys.includes(k))

if (missingInUr.length > 0) {
  console.error('Missing Urdu translations:', missingInUr)
}
if (extraInUr.length > 0) {
  console.warn('Extra keys in Urdu:', extraInUr)
}

if (missingInUr.length > 0) process.exit(1)
console.log('✓ All translations present')
```

## Verification Checklist

- [ ] Language switcher visible on all pages
- [ ] Clicking "اردو" switches all UI to Urdu
- [ ] RTL layout applies when Urdu selected
- [ ] Urdu font renders correctly (Nastaliq ligatures)
- [ ] Form inputs (email, tel) stay LTR in RTL mode
- [ ] Language preference persists across page refresh
- [ ] Authenticated users sync preference to server
- [ ] No English text visible in Urdu mode (except user content)
- [ ] Directional icons mirror in RTL mode

## Next Steps

1. Run `/sp.tasks` to generate detailed implementation tasks
2. Implement i18n configuration
3. Create all translation files
4. Build RTLProvider and LanguageSwitcher components
5. Add preference sync for authenticated users
6. Visual testing for RTL layout
