# i18n Patterns for Next.js 16 App Router

## Configuration Pattern

### next-i18next with App Router

```typescript
// lib/i18n/settings.ts
export const fallbackLng = 'en'
export const languages = ['en', 'ur'] as const
export type Language = typeof languages[number]

export const defaultNS = 'common'
export const cookieName = 'i18next'
```

### Translation Loading (Server Components)

```typescript
// lib/i18n/server.ts
import { createInstance } from 'i18next'
import resourcesToBackend from 'i18next-resources-to-backend'
import { initReactI18next } from 'react-i18next/initReactI18next'
import { getOptions, Language } from './settings'

const initI18next = async (lng: Language, ns?: string) => {
  const i18nInstance = createInstance()
  await i18nInstance
    .use(initReactI18next)
    .use(resourcesToBackend((language: string, namespace: string) =>
      import(`../../public/locales/${language}/${namespace}.json`)
    ))
    .init(getOptions(lng, ns))
  return i18nInstance
}

export async function getTranslation(lng: Language, ns?: string) {
  const i18nextInstance = await initI18next(lng, ns)
  return {
    t: i18nextInstance.getFixedT(lng, Array.isArray(ns) ? ns[0] : ns),
    i18n: i18nextInstance,
  }
}
```

### Translation Loading (Client Components)

```typescript
// lib/i18n/client.ts
'use client'

import i18next from 'i18next'
import { initReactI18next, useTranslation as useTranslationOrg } from 'react-i18next'
import resourcesToBackend from 'i18next-resources-to-backend'
import LanguageDetector from 'i18next-browser-languagedetector'
import { getOptions, languages, Language } from './settings'

i18next
  .use(initReactI18next)
  .use(LanguageDetector)
  .use(resourcesToBackend((language: string, namespace: string) =>
    import(`../../public/locales/${language}/${namespace}.json`)
  ))
  .init({
    ...getOptions(),
    lng: undefined,
    detection: {
      order: ['cookie', 'localStorage', 'navigator'],
      caches: ['cookie', 'localStorage'],
    },
  })

export function useTranslation(lng: Language, ns?: string) {
  const ret = useTranslationOrg(ns)
  return ret
}
```

## Usage Patterns

### Server Component

```typescript
// app/[lng]/page.tsx
import { getTranslation } from '@/lib/i18n/server'
import { Language } from '@/lib/i18n/settings'

export default async function Home({ params: { lng } }: { params: { lng: Language } }) {
  const { t } = await getTranslation(lng)

  return (
    <main>
      <h1>{t('app.title')}</h1>
      <p>{t('app.description')}</p>
    </main>
  )
}
```

### Client Component

```typescript
'use client'

import { useTranslation } from '@/lib/i18n/client'
import { Language } from '@/lib/i18n/settings'

export function TaskList({ lng }: { lng: Language }) {
  const { t } = useTranslation(lng)

  return (
    <div>
      <h2>{t('tasks.title')}</h2>
      <p>{t('tasks.empty')}</p>
    </div>
  )
}
```

### Pluralization

```json
{
  "itemsLeft": "{{count}} item left",
  "itemsLeft_plural": "{{count}} items left"
}
```

```typescript
t('tasks.itemsLeft', { count: 5 }) // "5 items left"
t('tasks.itemsLeft', { count: 1 }) // "1 item left"
```

### Interpolation

```json
{
  "welcome": "Welcome, {{name}}!"
}
```

```typescript
t('welcome', { name: 'John' }) // "Welcome, John!"
```

## Language Persistence

### Cookie-based (recommended for SSR)

```typescript
import Cookies from 'js-cookie'
import { cookieName } from '@/lib/i18n/settings'

export function setLanguage(lng: Language) {
  Cookies.set(cookieName, lng, { expires: 365 })
  window.location.reload()
}
```

### LocalStorage (client-only apps)

```typescript
export function useLanguagePreference() {
  const [language, setLanguage] = useState<Language>('en')

  useEffect(() => {
    const stored = localStorage.getItem('language') as Language
    if (stored) setLanguage(stored)
  }, [])

  const updateLanguage = (lng: Language) => {
    localStorage.setItem('language', lng)
    setLanguage(lng)
  }

  return { language, updateLanguage }
}
```

## Directory Structure

```
public/
  locales/
    en/
      common.json
      tasks.json
    ur/
      common.json
      tasks.json
lib/
  i18n/
    settings.ts
    client.ts
    server.ts
app/
  [lng]/
    layout.tsx
    page.tsx
```

## Middleware for Language Detection

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server'
import { languages, fallbackLng, cookieName } from './lib/i18n/settings'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Check if pathname already has a locale
  const pathnameHasLocale = languages.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathnameHasLocale) return

  // Detect locale from cookie or accept-language header
  const cookieLocale = request.cookies.get(cookieName)?.value
  const locale = cookieLocale && languages.includes(cookieLocale as any)
    ? cookieLocale
    : fallbackLng

  // Redirect to locale-prefixed path
  return NextResponse.redirect(
    new URL(`/${locale}${pathname}`, request.url)
  )
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
```
