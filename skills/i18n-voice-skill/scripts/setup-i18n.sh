#!/bin/bash
# i18n Voice Skill - Setup i18n Configuration
# Configures next-i18next for English and Urdu with RTL support

set -e

echo "🌍 Setting up i18n configuration..."

# Check if we're in a Next.js project
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Run this from your Next.js project root."
    exit 1
fi

# Install dependencies
echo "📦 Installing i18n dependencies..."
npm install next-i18next i18next react-i18next i18next-http-backend i18next-browser-languagedetector

# Create next-i18next config
echo "📝 Creating next-i18next.config.js..."
cat > next-i18next.config.js << 'EOF'
/** @type {import('next-i18next').UserConfig} */
module.exports = {
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ur'],
    localeDetection: true,
  },
  fallbackLng: 'en',
  localePath: typeof window === 'undefined'
    ? require('path').resolve('./public/locales')
    : '/locales',
  reloadOnPrerender: process.env.NODE_ENV === 'development',
}
EOF

# Create i18n configuration for App Router
echo "📝 Creating i18n configuration for App Router..."
mkdir -p lib/i18n

cat > lib/i18n/settings.ts << 'EOF'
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
EOF

cat > lib/i18n/client.ts << 'EOF'
'use client'

import i18next from 'i18next'
import { initReactI18next, useTranslation as useTranslationOrg } from 'react-i18next'
import resourcesToBackend from 'i18next-resources-to-backend'
import LanguageDetector from 'i18next-browser-languagedetector'
import { getOptions, languages, Language } from './settings'

const runsOnServerSide = typeof window === 'undefined'

i18next
  .use(initReactI18next)
  .use(LanguageDetector)
  .use(resourcesToBackend((language: string, namespace: string) =>
    import(`../../public/locales/${language}/${namespace}.json`)
  ))
  .init({
    ...getOptions(),
    lng: undefined, // detect language on client
    detection: {
      order: ['cookie', 'localStorage', 'navigator'],
      caches: ['cookie', 'localStorage'],
    },
    preload: runsOnServerSide ? languages : [],
  })

export function useTranslation(lng: Language, ns?: string, options?: { keyPrefix?: string }) {
  const ret = useTranslationOrg(ns, options)
  const { i18n } = ret

  if (runsOnServerSide && lng && i18n.resolvedLanguage !== lng) {
    i18n.changeLanguage(lng)
  }

  return ret
}
EOF

cat > lib/i18n/server.ts << 'EOF'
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

export async function getTranslation(lng: Language, ns?: string, options?: { keyPrefix?: string }) {
  const i18nextInstance = await initI18next(lng, ns)
  return {
    t: i18nextInstance.getFixedT(lng, Array.isArray(ns) ? ns[0] : ns, options?.keyPrefix),
    i18n: i18nextInstance,
  }
}
EOF

# Create locale directories
echo "📁 Creating locale directories..."
mkdir -p public/locales/en
mkdir -p public/locales/ur

echo "✅ i18n configuration complete!"
echo ""
echo "Next steps:"
echo "  1. Run ./scripts/generate-translations.sh to create translation files"
echo "  2. Import and use useTranslation hook in your components"
echo "  3. Wrap your app with the RTL layout provider"
EOF
