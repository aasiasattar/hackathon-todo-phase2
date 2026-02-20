'use client'

import { useEffect, createContext, useContext, useMemo } from 'react'
import { Language, isRtl, getDirection } from '@/lib/i18n/settings'

interface RTLContextValue {
  locale: Language
  direction: 'ltr' | 'rtl'
  isRtl: boolean
}

const RTLContext = createContext<RTLContextValue>({
  locale: 'en',
  direction: 'ltr',
  isRtl: false,
})

export function useRTL() {
  const context = useContext(RTLContext)
  if (!context) {
    throw new Error('useRTL must be used within an RTLProvider')
  }
  return context
}

interface RTLProviderProps {
  children: React.ReactNode
  locale: Language
}

export function RTLProvider({ children, locale }: RTLProviderProps) {
  const direction = getDirection(locale)
  const rtl = isRtl(locale)

  useEffect(() => {
    // Update document attributes
    document.documentElement.dir = direction
    document.documentElement.lang = locale

    // Add RTL class for styling hooks
    if (rtl) {
      document.body.classList.add('rtl')
      document.body.classList.remove('ltr')
    } else {
      document.body.classList.add('ltr')
      document.body.classList.remove('rtl')
    }

    // Set CSS custom property for conditional styling
    document.documentElement.style.setProperty('--direction', direction)
  }, [direction, locale, rtl])

  const value = useMemo<RTLContextValue>(() => ({
    locale,
    direction,
    isRtl: rtl,
  }), [locale, direction, rtl])

  return (
    <RTLContext.Provider value={value}>
      <div
        dir={direction}
        className={`rtl-wrapper ${rtl ? 'rtl-layout' : 'ltr-layout'}`}
        data-locale={locale}
      >
        {children}
      </div>

      <style jsx global>{`
        /* RTL-aware base styles */
        .rtl-layout {
          text-align: right;
        }

        .ltr-layout {
          text-align: left;
        }

        /* Urdu-specific typography */
        [data-locale="ur"] {
          font-family: var(--font-urdu, 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif);
          line-height: 1.8;
        }

        /* Logical properties for automatic RTL support */
        .rtl-margin-start {
          margin-inline-start: 1rem;
        }

        .rtl-margin-end {
          margin-inline-end: 1rem;
        }

        .rtl-padding-start {
          padding-inline-start: 1rem;
        }

        .rtl-padding-end {
          padding-inline-end: 1rem;
        }

        /* Elements that should NOT be mirrored */
        .no-rtl-mirror {
          direction: ltr;
        }

        /* Numbers and codes should remain LTR */
        .ltr-content {
          direction: ltr;
          unicode-bidi: isolate;
        }

        /* Icons that need mirroring in RTL */
        [dir="rtl"] .rtl-mirror {
          transform: scaleX(-1);
        }

        /* Form inputs */
        [dir="rtl"] input[type="email"],
        [dir="rtl"] input[type="tel"],
        [dir="rtl"] input[type="number"],
        [dir="rtl"] input[type="url"] {
          direction: ltr;
          text-align: left;
        }

        /* Scrollbar position */
        [dir="rtl"] ::-webkit-scrollbar {
          direction: rtl;
        }
      `}</style>
    </RTLContext.Provider>
  )
}

export default RTLProvider
