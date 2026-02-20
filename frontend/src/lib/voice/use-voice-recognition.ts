'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Language, speechLanguageMap } from '@/lib/i18n/settings'

// Type definitions for Web Speech API
interface SpeechRecognitionEvent {
  resultIndex: number
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEvent {
  error: string
  message?: string
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  maxAlternatives: number
  start(): void
  stop(): void
  abort(): void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognition
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
}

export type VoiceError =
  | 'not-supported'
  | 'not-allowed'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'aborted'
  | 'language-not-supported'
  | null

export interface VoiceRecognitionState {
  isListening: boolean
  transcript: string
  interimTranscript: string
  error: VoiceError
  isSupported: boolean
}

export interface UseVoiceRecognitionOptions {
  language?: Language
  continuous?: boolean
  interimResults?: boolean
  onResult?: (transcript: string) => void
  onError?: (error: VoiceError) => void
  onEnd?: () => void
}

export function useVoiceRecognition(options: UseVoiceRecognitionOptions = {}) {
  const {
    language = 'en',
    continuous = false,
    interimResults = true,
    onResult,
    onError,
    onEnd,
  } = options

  const [state, setState] = useState<VoiceRecognitionState>({
    isListening: false,
    transcript: '',
    interimTranscript: '',
    error: null,
    isSupported: false,
  })

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const isInitializedRef = useRef(false)

  // Check for browser support
  useEffect(() => {
    const SpeechRecognitionAPI =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : undefined

    if (SpeechRecognitionAPI) {
      setState((prev) => ({ ...prev, isSupported: true }))
    } else {
      setState((prev) => ({ ...prev, isSupported: false, error: 'not-supported' }))
    }
  }, [])

  // Initialize recognition
  useEffect(() => {
    if (!state.isSupported || isInitializedRef.current) return

    const SpeechRecognitionAPI =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognitionAPI) return

    const recognition = new SpeechRecognitionAPI()
    recognition.continuous = continuous
    recognition.interimResults = interimResults
    recognition.lang = speechLanguageMap[language] || 'en-US'
    recognition.maxAlternatives = 1

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      setState((prev) => ({
        ...prev,
        transcript: prev.transcript + finalTranscript,
        interimTranscript,
      }))

      if (finalTranscript && onResult) {
        onResult(finalTranscript.trim())
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const errorType = event.error as VoiceError
      setState((prev) => ({ ...prev, error: errorType, isListening: false }))
      onError?.(errorType)
    }

    recognition.onend = () => {
      setState((prev) => ({ ...prev, isListening: false, interimTranscript: '' }))
      onEnd?.()
    }

    recognition.onstart = () => {
      setState((prev) => ({ ...prev, isListening: true, error: null }))
    }

    recognitionRef.current = recognition
    isInitializedRef.current = true

    return () => {
      recognition.abort()
      recognitionRef.current = null
      isInitializedRef.current = false
    }
  }, [state.isSupported, language, continuous, interimResults, onResult, onError, onEnd])

  // Update language when it changes
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = speechLanguageMap[language] || 'en-US'
    }
  }, [language])

  const startListening = useCallback(() => {
    if (!recognitionRef.current || state.isListening) return

    // Clear previous transcript
    setState((prev) => ({
      ...prev,
      transcript: '',
      interimTranscript: '',
      error: null,
    }))

    try {
      recognitionRef.current.start()
    } catch (err) {
      // Recognition might already be running
      console.error('Failed to start recognition:', err)
    }
  }, [state.isListening])

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return
    recognitionRef.current.stop()
  }, [])

  const resetTranscript = useCallback(() => {
    setState((prev) => ({
      ...prev,
      transcript: '',
      interimTranscript: '',
    }))
  }, [])

  return {
    ...state,
    startListening,
    stopListening,
    resetTranscript,
  }
}

// Error message helper
export function getVoiceErrorMessage(error: VoiceError, language: Language = 'en'): string {
  const messages: Record<Language, Record<string, string>> = {
    en: {
      'not-supported': 'Voice input not supported in this browser',
      'not-allowed': 'Microphone access denied',
      'no-speech': 'No speech detected',
      'audio-capture': 'Microphone not available',
      'network': 'Network error',
      'aborted': 'Recognition aborted',
      'language-not-supported': 'Language not supported',
    },
    ur: {
      'not-supported': 'اس براؤزر میں آواز ان پٹ سپورٹ نہیں ہے',
      'not-allowed': 'مائیکروفون رسائی مسترد',
      'no-speech': 'کوئی تقریر نہیں ملی',
      'audio-capture': 'مائیکروفون دستیاب نہیں ہے',
      'network': 'نیٹ ورک خرابی',
      'aborted': 'شناخت منسوخ',
      'language-not-supported': 'زبان سپورٹ نہیں ہے',
    },
  }

  if (!error) return ''
  return messages[language][error] || messages.en[error] || `Error: ${error}`
}
