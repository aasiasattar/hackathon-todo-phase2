'use client'

import { useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Language, languages, isRtl } from '@/lib/i18n/settings'

interface LanguageSwitcherProps {
  currentLanguage: Language
  className?: string
}

const languageLabels: Record<Language, { native: string; english: string }> = {
  en: { native: 'English', english: 'English' },
  ur: { native: 'اردو', english: 'Urdu' },
}

export function LanguageSwitcher({ currentLanguage, className = '' }: LanguageSwitcherProps) {
  const router = useRouter()
  const pathname = usePathname()
  const rtl = isRtl(currentLanguage)

  const handleLanguageChange = useCallback((newLanguage: Language) => {
    if (newLanguage === currentLanguage) return

    // Replace the language segment in the pathname
    const segments = pathname.split('/')
    segments[1] = newLanguage
    const newPathname = segments.join('/')

    // Store preference
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', newLanguage)
      document.cookie = `i18next=${newLanguage};path=/;max-age=31536000`
    }

    router.push(newPathname)
  }, [currentLanguage, pathname, router])

  return (
    <div className={`language-switcher ${className}`} dir={rtl ? 'rtl' : 'ltr'}>
      <label className="sr-only" id="language-label">
        {currentLanguage === 'ur' ? 'زبان منتخب کریں' : 'Select language'}
      </label>

      <div className="language-buttons" role="radiogroup" aria-labelledby="language-label">
        {languages.map((lang) => (
          <button
            key={lang}
            onClick={() => handleLanguageChange(lang)}
            className={`language-button ${lang === currentLanguage ? 'active' : ''}`}
            role="radio"
            aria-checked={lang === currentLanguage}
            aria-label={`Switch to ${languageLabels[lang].english}`}
            type="button"
          >
            <span className="language-native">{languageLabels[lang].native}</span>
          </button>
        ))}
      </div>

      <style jsx>{`
        .language-switcher {
          display: inline-flex;
          align-items: center;
        }

        .language-buttons {
          display: flex;
          gap: 0.25rem;
          padding: 0.25rem;
          background-color: #f3f4f6;
          border-radius: 0.5rem;
        }

        .language-button {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 0.375rem;
          background-color: transparent;
          cursor: pointer;
          font-size: 0.875rem;
          font-weight: 500;
          color: #6b7280;
          transition: all 0.15s ease;
        }

        .language-button:hover {
          background-color: #e5e7eb;
          color: #374151;
        }

        .language-button.active {
          background-color: white;
          color: #111827;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }

        .language-native {
          display: block;
        }

        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>
    </div>
  )
}

export default LanguageSwitcher
