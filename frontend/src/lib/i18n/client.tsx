'use client'

import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react'

// Types
export type Language = 'en' | 'ur'

interface I18nContextValue {
  language: Language
  setLanguage: (lng: Language) => void
  t: (key: string, params?: Record<string, string | number>) => string
  isRtl: boolean
  direction: 'ltr' | 'rtl'
}

// English translations
const en: Record<string, string> = {
  'app.title': 'TaskFlow',
  'app.tagline': 'Your personal task manager',
  'app.description': 'Manage your tasks efficiently with voice commands',
  'nav.home': 'Home',
  'nav.tasks': 'Tasks',
  'nav.signIn': 'Sign In',
  'nav.signUp': 'Sign Up',
  'nav.signOut': 'Sign Out',
  'tasks.title': 'My Tasks',
  'tasks.subtitle': 'Stay organized, stay productive',
  'tasks.addTask': 'Add Task',
  'tasks.addTaskPlaceholder': 'What needs to be done?',
  'tasks.editTask': 'Edit Task',
  'tasks.taskTitle': 'Title',
  'tasks.taskTitlePlaceholder': 'Task title...',
  'tasks.save': 'Save',
  'tasks.cancel': 'Cancel',
  'tasks.delete': 'Delete',
  'tasks.edit': 'Edit',
  'tasks.complete': 'Complete',
  'tasks.emptyTitle': 'No tasks found',
  'tasks.emptyDescription': 'Add your first task to get started!',
  'tasks.loading': 'Loading tasks...',
  'tasks.all': 'All',
  'tasks.pending': 'Pending',
  'tasks.completed': 'Done',
  'tasks.searchPlaceholder': 'Search tasks...',
  'tasks.clearFilters': 'Clear',
  'tasks.taskCount': '{{count}} task',
  'voice.startListening': 'Start voice input',
  'voice.stopListening': 'Stop listening',
  'voice.listening': 'Listening...',
  'voice.speakNow': 'Speak now...',
  'voice.commandHint': 'Say: Create task, Complete task, or Delete task',
  'voice.commandFailed': 'Could not understand command',
  'voice.commands.create': 'Create task',
  'voice.commands.complete': 'Complete task',
  'voice.commands.delete': 'Delete task',
  'language.select': 'Select language',
  'common.loading': 'Loading...',
  'common.close': 'Close',
  'home.hero.title': 'Master Your Tasks',
  'home.hero.titleHighlight': 'With Voice',
  'home.hero.subtitle': 'The intelligent todo app that listens to you.',
  'home.hero.cta': 'Get Started',
  'home.hero.ctaSecondary': 'Learn More',
  'home.features.title': 'Why TaskFlow?',
  'home.features.voice.title': 'Voice Commands',
  'home.features.voice.description': 'Create and manage tasks hands-free',
  'home.features.multilingual.title': 'Multilingual',
  'home.features.multilingual.description': 'Full support for English and Urdu',
  'home.features.sync.title': 'Cloud Sync',
  'home.features.sync.description': 'Your tasks stay synced across devices',
}

// Urdu translations
const ur: Record<string, string> = {
  'app.title': 'ٹاسک فلو',
  'app.tagline': 'آپ کا ذاتی کام منتظم',
  'app.description': 'آواز کی کمانڈز کے ساتھ اپنے کاموں کو منظم کریں',
  'nav.home': 'ہوم',
  'nav.tasks': 'کام',
  'nav.signIn': 'سائن ان',
  'nav.signUp': 'سائن اپ',
  'nav.signOut': 'سائن آؤٹ',
  'tasks.title': 'میرے کام',
  'tasks.subtitle': 'منظم رہیں، فعال رہیں',
  'tasks.addTask': 'کام شامل کریں',
  'tasks.addTaskPlaceholder': 'کیا کرنا ہے؟',
  'tasks.editTask': 'کام میں ترمیم',
  'tasks.taskTitle': 'عنوان',
  'tasks.taskTitlePlaceholder': 'کام کا عنوان...',
  'tasks.save': 'محفوظ کریں',
  'tasks.cancel': 'منسوخ',
  'tasks.delete': 'حذف کریں',
  'tasks.edit': 'ترمیم',
  'tasks.complete': 'مکمل',
  'tasks.emptyTitle': 'کوئی کام نہیں ملا',
  'tasks.emptyDescription': 'شروع کرنے کے لیے اپنا پہلا کام شامل کریں!',
  'tasks.loading': 'کام لوڈ ہو رہے ہیں...',
  'tasks.all': 'تمام',
  'tasks.pending': 'زیر التواء',
  'tasks.completed': 'مکمل',
  'tasks.searchPlaceholder': 'کام تلاش کریں...',
  'tasks.clearFilters': 'صاف کریں',
  'tasks.taskCount': '{{count}} کام',
  'voice.startListening': 'آواز ان پٹ شروع کریں',
  'voice.stopListening': 'سننا بند کریں',
  'voice.listening': 'سن رہا ہوں...',
  'voice.speakNow': 'اب بولیں...',
  'voice.commandHint': 'کہیں: کام بنائیں، کام مکمل کریں، یا کام حذف کریں',
  'voice.commandFailed': 'کمانڈ سمجھ نہیں آئی',
  'voice.commands.create': 'کام بنائیں',
  'voice.commands.complete': 'کام مکمل کریں',
  'voice.commands.delete': 'کام حذف کریں',
  'language.select': 'زبان منتخب کریں',
  'common.loading': 'لوڈ ہو رہا ہے...',
  'common.close': 'بند کریں',
  'home.hero.title': 'اپنے کاموں میں مہارت حاصل کریں',
  'home.hero.titleHighlight': 'آواز کے ساتھ',
  'home.hero.subtitle': 'ذہین ٹوڈو ایپ جو آپ کی سنتی ہے۔',
  'home.hero.cta': 'شروع کریں',
  'home.hero.ctaSecondary': 'مزید جانیں',
  'home.features.title': 'ٹاسک فلو کیوں؟',
  'home.features.voice.title': 'آواز کی کمانڈز',
  'home.features.voice.description': 'ہینڈز فری کام بنائیں اور منظم کریں',
  'home.features.multilingual.title': 'کثیر لسانی',
  'home.features.multilingual.description': 'انگریزی اور اردو کی مکمل سپورٹ',
  'home.features.sync.title': 'کلاؤڈ سنک',
  'home.features.sync.description': 'آپ کے کام تمام آلات میں مطابقت پذیر',
}

const translations: Record<Language, Record<string, string>> = { en, ur }

// Create context with default value
const I18nContext = createContext<I18nContextValue | null>(null)

// Hook to use translations
export function useTranslation(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useTranslation must be used within I18nProvider')
  }
  return context
}

// Provider component
export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')

  // Load saved language on mount
  useEffect(() => {
    const saved = localStorage.getItem('language') as Language
    if (saved === 'en' || saved === 'ur') {
      setLanguageState(saved)
    }
  }, [])

  // Update document direction when language changes
  useEffect(() => {
    const dir = language === 'ur' ? 'rtl' : 'ltr'
    document.documentElement.dir = dir
    document.documentElement.lang = language
  }, [language])

  // Set language and persist
  const setLanguage = useCallback((lng: Language) => {
    setLanguageState(lng)
    localStorage.setItem('language', lng)
  }, [])

  // Translation function
  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    let text = translations[language][key] || translations.en[key] || key

    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(`{{${k}}}`, String(v))
      })
    }

    return text
  }, [language])

  const value: I18nContextValue = {
    language,
    setLanguage,
    t,
    isRtl: language === 'ur',
    direction: language === 'ur' ? 'rtl' : 'ltr',
  }

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

