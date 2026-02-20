/**
 * i18n Settings - Core configuration for internationalization
 */

export const fallbackLng = 'en'
export const languages = ['en', 'ur'] as const
export type Language = typeof languages[number]

export const defaultNS = 'common'
export const cookieName = 'i18next'

// RTL language detection
const rtlLanguages = ['ur', 'ar', 'he', 'fa']

export function isRtl(locale: Language): boolean {
  return rtlLanguages.includes(locale)
}

export function getDirection(locale: Language): 'ltr' | 'rtl' {
  return isRtl(locale) ? 'rtl' : 'ltr'
}

// Speech recognition language codes
export const speechLanguageMap: Record<Language, string> = {
  en: 'en-US',
  ur: 'ur-PK',
}

// Get i18next options
export function getOptions(lng: Language = fallbackLng, ns: string | string[] = defaultNS) {
  return {
    supportedLngs: languages,
    fallbackLng,
    lng,
    fallbackNS: defaultNS,
    defaultNS,
    ns: Array.isArray(ns) ? ns : [ns],
  }
}

// Language display names
export const languageLabels: Record<Language, { native: string; english: string; flag: string }> = {
  en: { native: 'English', english: 'English', flag: '🇺🇸' },
  ur: { native: 'اردو', english: 'Urdu', flag: '🇵🇰' },
}
