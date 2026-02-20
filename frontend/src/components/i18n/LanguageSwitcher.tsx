'use client'

import { motion } from 'framer-motion'
import { Globe } from 'lucide-react'
import { useTranslation, languageLabels, Language, languages } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface LanguageSwitcherProps {
  className?: string
  variant?: 'default' | 'compact'
}

export function LanguageSwitcher({ className, variant = 'default' }: LanguageSwitcherProps) {
  const { language, setLanguage, t, isRtl } = useTranslation()

  const handleLanguageChange = (newLanguage: Language) => {
    if (newLanguage !== language) {
      setLanguage(newLanguage)
    }
  }

  if (variant === 'compact') {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        {languages.map((lang) => (
          <motion.button
            key={lang}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleLanguageChange(lang)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
              lang === language
                ? 'bg-purple-500/20 text-white border border-purple-500/40'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            )}
            aria-pressed={lang === language}
            aria-label={`Switch to ${languageLabels[lang].english}`}
          >
            {languageLabels[lang].flag}
          </motion.button>
        ))}
      </div>
    )
  }

  return (
    <div
      className={cn('relative', className)}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <label className="sr-only" id="language-label">
        {t('language.select')}
      </label>

      <div
        className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-purple-500/20"
        role="radiogroup"
        aria-labelledby="language-label"
      >
        <Globe className="h-4 w-4 text-zinc-500 mx-2" />

        {languages.map((lang) => (
          <motion.button
            key={lang}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleLanguageChange(lang)}
            className={cn(
              'relative px-4 py-2 rounded-lg text-sm font-medium transition-all',
              lang === language
                ? 'text-white'
                : 'text-zinc-400 hover:text-white'
            )}
            role="radio"
            aria-checked={lang === language}
            aria-label={`Switch to ${languageLabels[lang].english}`}
            type="button"
          >
            {/* Active background */}
            {lang === language && (
              <motion.div
                layoutId="activeLanguage"
                className="absolute inset-0 bg-gradient-to-r from-purple-600/50 to-violet-600/50 rounded-lg border border-purple-500/30"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}

            <span className="relative flex items-center gap-2">
              <span>{languageLabels[lang].flag}</span>
              <span className="hidden sm:inline">{languageLabels[lang].native}</span>
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

export default LanguageSwitcher
