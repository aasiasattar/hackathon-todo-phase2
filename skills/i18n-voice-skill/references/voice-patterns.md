# Voice Recognition Patterns

## Web Speech API Overview

The Web Speech API provides speech recognition capabilities in browsers. It consists of:
- `SpeechRecognition` - Converts speech to text
- `SpeechSynthesis` - Converts text to speech (TTS)

## Browser Support

| Browser | Support |
|---------|---------|
| Chrome | Full support (desktop & mobile) |
| Edge | Full support |
| Safari | Partial (macOS 14.1+, iOS 14.5+) |
| Firefox | No support |

## Basic Implementation

### Feature Detection

```typescript
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

if (!SpeechRecognition) {
  console.log('Speech recognition not supported')
  return
}
```

### Basic Usage

```typescript
const recognition = new SpeechRecognition()

// Configuration
recognition.continuous = false    // Stop after first result
recognition.interimResults = true // Show partial results
recognition.lang = 'en-US'       // Recognition language
recognition.maxAlternatives = 1  // Number of alternatives

// Event handlers
recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript
  console.log('Result:', transcript)
}

recognition.onerror = (event) => {
  console.error('Error:', event.error)
}

recognition.onend = () => {
  console.log('Recognition ended')
}

// Start/Stop
recognition.start()
recognition.stop()
recognition.abort()
```

## Language Codes for Urdu

```typescript
const languageMap = {
  en: 'en-US',      // English (US)
  'en-gb': 'en-GB', // English (UK)
  ur: 'ur-PK',      // Urdu (Pakistan)
  'ur-in': 'ur-IN', // Urdu (India)
}
```

## React Hook Pattern

```typescript
'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

export function useVoiceRecognition(options = {}) {
  const {
    language = 'en-US',
    continuous = false,
    interimResults = true,
    onResult,
    onError,
  } = options

  const [state, setState] = useState({
    isListening: false,
    transcript: '',
    interimTranscript: '',
    error: null,
    isSupported: false,
  })

  const recognitionRef = useRef(null)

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
    recognition.lang = language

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
      setState(prev => ({ ...prev, error: event.error }))
      onError?.(event.error)
    }

    recognition.onend = () => {
      setState(prev => ({ ...prev, isListening: false }))
    }

    recognitionRef.current = recognition

    return () => recognition.abort()
  }, [language, continuous, interimResults, onResult, onError])

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return
    setState(prev => ({ ...prev, isListening: true, error: null }))
    recognitionRef.current.start()
  }, [])

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return
    recognitionRef.current.stop()
  }, [])

  return { ...state, startListening, stopListening }
}
```

## Command Parsing Pattern

```typescript
interface Command {
  type: 'create' | 'complete' | 'delete' | 'list' | 'unknown'
  payload?: string
}

const patterns = {
  create: [
    /^(create|add|new)\s+(task\s+)?(.+)/i,
    /^task\s+(.+)/i,
  ],
  complete: [
    /^(complete|finish|done)\s+(task\s+)?(.+)/i,
  ],
  delete: [
    /^(delete|remove)\s+(task\s+)?(.+)/i,
  ],
  list: [
    /^(list|show|display)\s+(my\s+)?tasks/i,
  ],
}

function parseCommand(text: string): Command {
  for (const [type, regexList] of Object.entries(patterns)) {
    for (const regex of regexList) {
      const match = text.match(regex)
      if (match) {
        return {
          type: type as Command['type'],
          payload: match[match.length - 1],
        }
      }
    }
  }
  return { type: 'unknown', payload: text }
}
```

## Error Handling

```typescript
const errorMessages = {
  'no-speech': 'No speech detected',
  'audio-capture': 'Microphone not available',
  'not-allowed': 'Microphone access denied',
  'network': 'Network error',
  'aborted': 'Recognition aborted',
  'language-not-supported': 'Language not supported',
}

function handleError(error: string) {
  return errorMessages[error] || `Error: ${error}`
}
```

## Visual Feedback Pattern

```tsx
function VoiceButton({ isListening, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`voice-btn ${isListening ? 'listening' : ''}`}
    >
      <MicrophoneIcon />
      {isListening && <PulseAnimation />}
    </button>
  )
}

// CSS
.voice-btn.listening {
  background: red;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 0, 0, 0.4); }
  50% { box-shadow: 0 0 0 10px rgba(255, 0, 0, 0); }
}
```

## Accessibility Considerations

1. Provide visual feedback during recording
2. Show transcription in real-time
3. Support keyboard activation
4. Include ARIA labels
5. Provide fallback for unsupported browsers

```tsx
<button
  aria-label={isListening ? 'Stop recording' : 'Start voice input'}
  aria-pressed={isListening}
  role="switch"
>
  <span className="sr-only">
    {isListening ? 'Recording in progress' : 'Click to record'}
  </span>
</button>
```

## Permissions API

```typescript
async function checkMicrophonePermission() {
  try {
    const result = await navigator.permissions.query({ name: 'microphone' })

    switch (result.state) {
      case 'granted':
        return true
      case 'denied':
        return false
      case 'prompt':
        // Will show permission prompt when used
        return null
    }
  } catch {
    // Permissions API not supported
    return null
  }
}
```
