'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Language, languages, fallbackLng, cookieName } from '@/lib/i18n/settings'

interface UseLanguagePreferenceReturn {
  language: Language
  setLanguage: (lang: Language) => void
  isLoading: boolean
}

/**
 * Hook for managing language preference with persistence
 *
 * Features:
 * - Syncs with URL, cookies, and localStorage
 * - SSR-safe (no hydration mismatch)
 * - Persists preference across sessions
 *
 * @param initialLanguage - The initial language from the URL or server
 */
export function useLanguagePreference(initialLanguage: Language): UseLanguagePreferenceReturn {
  const [language, setLanguageState] = useState<Language>(initialLanguage)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  // Sync with URL on mount (client-side only)
  useEffect(() => {
    const pathLang = pathname.split('/')[1] as Language
    if (languages.includes(pathLang) && pathLang !== language) {
      setLanguageState(pathLang)
    }
  }, [pathname, language])

  const setLanguage = useCallback((newLang: Language) => {
    if (!languages.includes(newLang) || newLang === language) return

    setIsLoading(true)

    // Persist to localStorage
    try {
      localStorage.setItem('language', newLang)
    } catch (e) {
      console.warn('Failed to save language to localStorage:', e)
    }

    // Persist to cookie (for SSR)
    try {
      document.cookie = `${cookieName}=${newLang};path=/;max-age=31536000;SameSite=Lax`
    } catch (e) {
      console.warn('Failed to save language to cookie:', e)
    }

    // Update state
    setLanguageState(newLang)

    // Navigate to new language path
    const segments = pathname.split('/')
    if (languages.includes(segments[1] as Language)) {
      segments[1] = newLang
    } else {
      segments.splice(1, 0, newLang)
    }
    const newPath = segments.join('/') || `/${newLang}`

    router.push(newPath)
    setIsLoading(false)
  }, [language, pathname, router])

  return {
    language,
    setLanguage,
    isLoading,
  }
}

/**
 * Get stored language preference (for use in middleware or server components)
 */
export function getStoredLanguage(cookies: { get: (name: string) => { value: string } | undefined }): Language {
  const cookieValue = cookies.get(cookieName)?.value

  if (cookieValue && languages.includes(cookieValue as Language)) {
    return cookieValue as Language
  }

  return fallbackLng
}

/**
 * Detect browser language preference
 */
export function detectBrowserLanguage(): Language {
  if (typeof navigator === 'undefined') return fallbackLng

  const browserLang = navigator.language.split('-')[0]

  if (languages.includes(browserLang as Language)) {
    return browserLang as Language
  }

  // Check for Urdu variants
  if (navigator.language.startsWith('ur')) {
    return 'ur'
  }

  return fallbackLng
}

export default useLanguagePreference
