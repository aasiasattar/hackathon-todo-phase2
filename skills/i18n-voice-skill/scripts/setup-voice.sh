#!/bin/bash
# i18n Voice Skill - Setup Voice Recognition
# Configures Web Speech API integration with i18n support

set -e

echo "🎤 Setting up voice recognition..."

# Check if we're in a Next.js project
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Run this from your Next.js project root."
    exit 1
fi

# Create voice utilities directory
mkdir -p lib/voice
mkdir -p components/voice

echo "📝 Creating voice recognition hook..."
cat > lib/voice/use-voice-recognition.ts << 'EOF'
'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Language } from '../i18n/settings'

export interface VoiceRecognitionState {
  isListening: boolean
  transcript: string
  interimTranscript: string
  error: string | null
  isSupported: boolean
}

export interface UseVoiceRecognitionOptions {
  language: Language
  continuous?: boolean
  interimResults?: boolean
  onResult?: (transcript: string) => void
  onError?: (error: string) => void
}

// Map our language codes to Web Speech API language codes
const languageMap: Record<Language, string> = {
  en: 'en-US',
  ur: 'ur-PK',
}

export function useVoiceRecognition({
  language,
  continuous = false,
  interimResults = true,
  onResult,
  onError,
}: UseVoiceRecognitionOptions) {
  const [state, setState] = useState<VoiceRecognitionState>({
    isListening: false,
    transcript: '',
    interimTranscript: '',
    error: null,
    isSupported: false,
  })

  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setState(prev => ({ ...prev, isSupported: false }))
      return
    }

    setState(prev => ({ ...prev, isSupported: true }))

    const recognition = new SpeechRecognition()
    recognition.continuous = continuous
    recognition.interimResults = interimResults
    recognition.lang = languageMap[language] || 'en-US'

    recognition.onresult = (event) => {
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

      setState(prev => ({
        ...prev,
        transcript: prev.transcript + finalTranscript,
        interimTranscript,
      }))

      if (finalTranscript && onResult) {
        onResult(finalTranscript)
      }
    }

    recognition.onerror = (event) => {
      const errorMessage = getErrorMessage(event.error)
      setState(prev => ({ ...prev, error: errorMessage, isListening: false }))
      if (onError) {
        onError(errorMessage)
      }
    }

    recognition.onend = () => {
      setState(prev => ({ ...prev, isListening: false }))
    }

    recognitionRef.current = recognition

    return () => {
      recognition.abort()
    }
  }, [language, continuous, interimResults, onResult, onError])

  // Update language when it changes
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = languageMap[language] || 'en-US'
    }
  }, [language])

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return

    setState(prev => ({
      ...prev,
      isListening: true,
      transcript: '',
      interimTranscript: '',
      error: null,
    }))

    try {
      recognitionRef.current.start()
    } catch (error) {
      // Recognition may already be started
      console.warn('Recognition start error:', error)
    }
  }, [])

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return

    recognitionRef.current.stop()
    setState(prev => ({ ...prev, isListening: false }))
  }, [])

  const resetTranscript = useCallback(() => {
    setState(prev => ({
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

function getErrorMessage(error: SpeechRecognitionErrorCode): string {
  const errorMessages: Record<string, string> = {
    'no-speech': 'No speech detected. Please try again.',
    'audio-capture': 'No microphone found. Please check your microphone.',
    'not-allowed': 'Microphone access denied. Please allow microphone access.',
    'network': 'Network error. Please check your connection.',
    'aborted': 'Recognition aborted.',
    'language-not-supported': 'Language not supported.',
    'service-not-allowed': 'Speech service not allowed.',
    'bad-grammar': 'Grammar error in speech recognition.',
  }
  return errorMessages[error] || `Speech recognition error: ${error}`
}

// Type declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}
EOF

echo "📝 Creating voice command parser..."
cat > lib/voice/command-parser.ts << 'EOF'
import { Language } from '../i18n/settings'

export type VoiceCommandType =
  | 'create_task'
  | 'complete_task'
  | 'delete_task'
  | 'list_tasks'
  | 'switch_language'
  | 'help'
  | 'unknown'

export interface ParsedCommand {
  type: VoiceCommandType
  payload?: string
  confidence: number
  rawText: string
}

// Command patterns for English
const englishPatterns: Record<VoiceCommandType, RegExp[]> = {
  create_task: [
    /^(create|add|new|make)\s+(a\s+)?task\s+(.+)/i,
    /^task\s+(.+)/i,
    /^(create|add)\s+(.+)/i,
  ],
  complete_task: [
    /^(complete|finish|done|check|mark)\s+(task\s+)?(.+)/i,
    /^(.+)\s+(is\s+)?(done|complete|finished)/i,
  ],
  delete_task: [
    /^(delete|remove|cancel)\s+(task\s+)?(.+)/i,
    /^(get rid of|trash)\s+(.+)/i,
  ],
  list_tasks: [
    /^(list|show|display|what are)\s+(my\s+)?(all\s+)?tasks/i,
    /^(show|list)\s+(me\s+)?(all|my)\s+tasks/i,
    /^what('s| is)\s+on\s+my\s+list/i,
  ],
  switch_language: [
    /^(switch|change)\s+(to\s+)?(urdu|english)/i,
    /^(urdu|english)\s+please/i,
    /^speak\s+(urdu|english)/i,
  ],
  help: [
    /^help(\s+me)?$/i,
    /^what\s+can\s+(you|i)\s+(do|say)/i,
    /^commands$/i,
  ],
  unknown: [],
}

// Command patterns for Urdu (using both Urdu script and transliteration)
const urduPatterns: Record<VoiceCommandType, RegExp[]> = {
  create_task: [
    /^(بناؤ|بنائیں|نیا|شامل کریں)\s+(کام\s+)?(.+)/i,
    /^کام\s+(.+)/i,
    /^(banao|banayen|naya)\s+(kaam\s+)?(.+)/i, // Transliteration
  ],
  complete_task: [
    /^(مکمل|ہو گیا|ختم)\s+(کام\s+)?(.+)/i,
    /^(.+)\s+(مکمل|ہو گیا)/i,
    /^(mukammal|ho gaya|khatam)\s+(kaam\s+)?(.+)/i, // Transliteration
  ],
  delete_task: [
    /^(حذف|ہٹاؤ|مٹاؤ)\s+(کام\s+)?(.+)/i,
    /^(hazf|hatao|mitao)\s+(kaam\s+)?(.+)/i, // Transliteration
  ],
  list_tasks: [
    /^(دکھاؤ|فہرست|کیا ہے)\s+(میرے\s+)?(سارے\s+)?کام/i,
    /^میرے\s+کام\s+دکھاؤ/i,
    /^(dikhao|fehrist)\s+(mere\s+)?kaam/i, // Transliteration
  ],
  switch_language: [
    /^(بدلو|تبدیل)\s+(اردو|انگریزی)/i,
    /^(انگریزی|اردو)\s+میں\s+بولو/i,
    /^(badlo|tabdeel)\s+(urdu|angrezi)/i, // Transliteration
  ],
  help: [
    /^مدد$/i,
    /^کیا\s+کر\s+سکتے\s+ہو/i,
    /^madad$/i, // Transliteration
  ],
  unknown: [],
}

export function parseVoiceCommand(text: string, language: Language): ParsedCommand {
  const normalizedText = text.trim().toLowerCase()
  const patterns = language === 'ur' ? urduPatterns : englishPatterns

  for (const [commandType, regexList] of Object.entries(patterns)) {
    if (commandType === 'unknown') continue

    for (const regex of regexList) {
      const match = normalizedText.match(regex)
      if (match) {
        // Extract payload from captured groups
        const payload = extractPayload(match, commandType as VoiceCommandType)

        return {
          type: commandType as VoiceCommandType,
          payload,
          confidence: 0.9,
          rawText: text,
        }
      }
    }
  }

  return {
    type: 'unknown',
    payload: text,
    confidence: 0,
    rawText: text,
  }
}

function extractPayload(match: RegExpMatchArray, commandType: VoiceCommandType): string | undefined {
  // Get the last captured group which typically contains the task name/content
  const groups = match.slice(1).filter(g => g !== undefined)

  if (commandType === 'switch_language') {
    // For language switch, extract the language name
    const lastGroup = groups[groups.length - 1]?.toLowerCase()
    if (lastGroup?.includes('urdu') || lastGroup?.includes('اردو')) return 'ur'
    if (lastGroup?.includes('english') || lastGroup?.includes('انگریزی') || lastGroup?.includes('angrezi')) return 'en'
    return undefined
  }

  // For other commands, return the last meaningful group
  return groups[groups.length - 1]?.trim()
}

export function getCommandSuggestions(language: Language): string[] {
  if (language === 'ur') {
    return [
      'نیا کام [کام کا نام]',
      'کام مکمل [کام کا نام]',
      'کام حذف [کام کا نام]',
      'میرے کام دکھاؤ',
      'انگریزی میں بولو',
      'مدد',
    ]
  }

  return [
    'Create task [task name]',
    'Complete task [task name]',
    'Delete task [task name]',
    'Show my tasks',
    'Switch to Urdu',
    'Help',
  ]
}
EOF

echo "📝 Creating VoiceInputButton component..."
cat > components/voice/VoiceInputButton.tsx << 'EOF'
'use client'

import { useState, useCallback } from 'react'
import { useVoiceRecognition } from '@/lib/voice/use-voice-recognition'
import { parseVoiceCommand, ParsedCommand, getCommandSuggestions } from '@/lib/voice/command-parser'
import { Language, isRtl } from '@/lib/i18n/settings'

interface VoiceInputButtonProps {
  language: Language
  onCommand: (command: ParsedCommand) => void
  className?: string
}

export function VoiceInputButton({ language, onCommand, className = '' }: VoiceInputButtonProps) {
  const [showHelp, setShowHelp] = useState(false)

  const handleResult = useCallback((transcript: string) => {
    const command = parseVoiceCommand(transcript, language)
    onCommand(command)
  }, [language, onCommand])

  const {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceRecognition({
    language,
    continuous: false,
    interimResults: true,
    onResult: handleResult,
  })

  const rtl = isRtl(language)

  if (!isSupported) {
    return (
      <div className={`voice-input-unsupported ${className}`} dir={rtl ? 'rtl' : 'ltr'}>
        <p className="text-sm text-gray-500">
          {language === 'ur'
            ? 'آواز کی شناخت اس براؤزر میں دستیاب نہیں ہے'
            : 'Voice recognition is not available in this browser'}
        </p>
      </div>
    )
  }

  return (
    <div className={`voice-input-container ${className}`} dir={rtl ? 'rtl' : 'ltr'}>
      {/* Main Voice Button */}
      <button
        onClick={isListening ? stopListening : startListening}
        className={`voice-button ${isListening ? 'listening' : ''}`}
        aria-label={isListening
          ? (language === 'ur' ? 'سننا بند کریں' : 'Stop listening')
          : (language === 'ur' ? 'بولنا شروع کریں' : 'Start speaking')
        }
        type="button"
      >
        {/* Microphone Icon */}
        <svg
          className={`w-6 h-6 ${isListening ? 'animate-pulse' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
          />
        </svg>

        {/* Recording Indicator */}
        {isListening && (
          <span className="recording-indicator">
            <span className="recording-dot" />
          </span>
        )}
      </button>

      {/* Help Toggle */}
      <button
        onClick={() => setShowHelp(!showHelp)}
        className="help-button"
        aria-label={language === 'ur' ? 'مدد' : 'Help'}
        type="button"
      >
        ?
      </button>

      {/* Transcript Display */}
      {(transcript || interimTranscript) && (
        <div className="transcript-display">
          <p className="transcript-text">
            {transcript}
            <span className="interim-text">{interimTranscript}</span>
          </p>
          <button
            onClick={resetTranscript}
            className="clear-button"
            type="button"
          >
            {language === 'ur' ? 'صاف کریں' : 'Clear'}
          </button>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="error-display" role="alert">
          <p className="text-red-500 text-sm">{error}</p>
        </div>
      )}

      {/* Help Panel */}
      {showHelp && (
        <div className="help-panel">
          <h4 className="help-title">
            {language === 'ur' ? 'آواز کے حکم' : 'Voice Commands'}
          </h4>
          <ul className="help-list">
            {getCommandSuggestions(language).map((suggestion, index) => (
              <li key={index} className="help-item">{suggestion}</li>
            ))}
          </ul>
        </div>
      )}

      <style jsx>{`
        .voice-input-container {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          align-items: ${rtl ? 'flex-end' : 'flex-start'};
        }

        .voice-button {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 3rem;
          height: 3rem;
          border-radius: 50%;
          background-color: #3b82f6;
          color: white;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }

        .voice-button:hover {
          background-color: #2563eb;
        }

        .voice-button.listening {
          background-color: #ef4444;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          50% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
        }

        .recording-indicator {
          position: absolute;
          top: -2px;
          right: -2px;
        }

        .recording-dot {
          display: block;
          width: 12px;
          height: 12px;
          background-color: #ef4444;
          border-radius: 50%;
          border: 2px solid white;
          animation: blink 1s infinite;
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .help-button {
          width: 1.5rem;
          height: 1.5rem;
          border-radius: 50%;
          background-color: #e5e7eb;
          border: none;
          cursor: pointer;
          font-size: 0.75rem;
          font-weight: bold;
        }

        .transcript-display {
          background-color: #f3f4f6;
          padding: 0.75rem;
          border-radius: 0.5rem;
          max-width: 300px;
        }

        .transcript-text {
          margin: 0 0 0.5rem 0;
          font-size: 0.875rem;
        }

        .interim-text {
          color: #9ca3af;
        }

        .clear-button {
          font-size: 0.75rem;
          color: #6b7280;
          background: none;
          border: none;
          cursor: pointer;
          text-decoration: underline;
        }

        .error-display {
          padding: 0.5rem;
          background-color: #fef2f2;
          border-radius: 0.25rem;
        }

        .help-panel {
          background-color: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
          padding: 1rem;
          max-width: 300px;
        }

        .help-title {
          font-weight: 600;
          margin: 0 0 0.5rem 0;
          font-size: 0.875rem;
        }

        .help-list {
          margin: 0;
          padding-${rtl ? 'right' : 'left'}: 1rem;
          font-size: 0.75rem;
        }

        .help-item {
          margin-bottom: 0.25rem;
          color: #4b5563;
        }
      `}</style>
    </div>
  )
}

export default VoiceInputButton
EOF

echo "✅ Voice recognition setup complete!"
echo ""
echo "Components created:"
echo "  - lib/voice/use-voice-recognition.ts (React hook)"
echo "  - lib/voice/command-parser.ts (Command parser)"
echo "  - components/voice/VoiceInputButton.tsx (UI component)"
echo ""
echo "Usage:"
echo "  import { VoiceInputButton } from '@/components/voice/VoiceInputButton'"
echo "  <VoiceInputButton language='en' onCommand={handleCommand} />"
EOF
