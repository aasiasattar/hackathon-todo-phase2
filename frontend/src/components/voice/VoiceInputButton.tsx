'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, AlertCircle, X } from 'lucide-react'
import { useVoiceRecognition, getVoiceErrorMessage } from '@/lib/voice/use-voice-recognition'
import { parseCommand, ParsedCommand } from '@/lib/voice/command-parser'
import { useTranslation } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface VoiceInputButtonProps {
  onCommand?: (command: ParsedCommand) => void
  onTranscript?: (transcript: string) => void
  className?: string
  variant?: 'default' | 'minimal' | 'fab'
}

export function VoiceInputButton({
  onCommand,
  onTranscript,
  className,
  variant = 'default',
}: VoiceInputButtonProps) {
  const { language, t } = useTranslation()
  const [showFeedback, setShowFeedback] = useState(false)
  const [lastCommand, setLastCommand] = useState<ParsedCommand | null>(null)

  const handleResult = useCallback((transcript: string) => {
    // Parse the command
    const command = parseCommand(transcript, language)
    setLastCommand(command)
    setShowFeedback(true)

    // Notify parent
    onTranscript?.(transcript)
    if (command.type !== 'unknown') {
      onCommand?.(command)
    }

    // Hide feedback after delay
    setTimeout(() => setShowFeedback(false), 3000)
  }, [language, onCommand, onTranscript])

  const {
    isListening,
    isSupported,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
  } = useVoiceRecognition({
    language,
    onResult: handleResult,
  })

  const handleToggle = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  const errorMessage = error ? getVoiceErrorMessage(error, language) : null

  // FAB variant (floating action button)
  if (variant === 'fab') {
    return (
      <>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleToggle}
          disabled={!isSupported}
          className={cn(
            'fixed bottom-6 right-6 z-50',
            'w-14 h-14 rounded-full',
            'flex items-center justify-center',
            'shadow-lg transition-all',
            isListening
              ? 'bg-red-500 shadow-red-500/50'
              : 'bg-gradient-to-r from-purple-600 to-violet-600 shadow-purple-500/30',
            !isSupported && 'opacity-50 cursor-not-allowed',
            className
          )}
          aria-label={isListening ? t('voice.stopListening') : t('voice.startListening')}
        >
          {isListening ? (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <MicOff className="h-6 w-6 text-white" />
            </motion.div>
          ) : (
            <Mic className="h-6 w-6 text-white" />
          )}

          {/* Pulse animation when listening */}
          {isListening && (
            <motion.div
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 2, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="absolute inset-0 rounded-full bg-red-500"
            />
          )}
        </motion.button>

        {/* Transcript popup */}
        <AnimatePresence>
          {(isListening || interimTranscript || showFeedback) && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="fixed bottom-24 right-6 z-50 w-72"
            >
              <div className="rounded-xl bg-[#0f0f18]/95 border border-purple-500/20 p-4 shadow-2xl backdrop-blur-xl">
                {isListening && (
                  <div className="flex items-center gap-2 text-purple-400 mb-2">
                    <motion.div
                      animate={{ opacity: [1, 0.5, 1] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="w-2 h-2 rounded-full bg-red-500"
                    />
                    <span className="text-sm">{t('voice.listening')}</span>
                  </div>
                )}

                {(interimTranscript || transcript) && (
                  <p className="text-white text-sm">
                    {interimTranscript || transcript}
                  </p>
                )}

                {lastCommand && showFeedback && (
                  <div className={cn(
                    'mt-2 p-2 rounded-lg text-sm',
                    lastCommand.type !== 'unknown'
                      ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                      : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                  )}>
                    {lastCommand.type !== 'unknown' ? (
                      <span>✓ {t(`voice.commands.${lastCommand.type}`)}: {lastCommand.payload}</span>
                    ) : (
                      <span>{t('voice.commandFailed')}</span>
                    )}
                  </div>
                )}

                {!isListening && !transcript && !showFeedback && (
                  <p className="text-zinc-500 text-sm">{t('voice.commandHint')}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    )
  }

  // Minimal variant (just an icon button)
  if (variant === 'minimal') {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={handleToggle}
        disabled={!isSupported}
        className={cn(
          'relative',
          isListening && 'text-red-400 bg-red-500/10',
          !isSupported && 'opacity-50',
          className
        )}
        aria-label={isListening ? t('voice.stopListening') : t('voice.startListening')}
      >
        {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        {isListening && (
          <motion.span
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="absolute inset-0 rounded-md bg-red-500"
          />
        )}
      </Button>
    )
  }

  // Default variant (full button with feedback)
  return (
    <div className={cn('relative', className)}>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleToggle}
        disabled={!isSupported}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all',
          isListening
            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
            : 'bg-purple-500/20 text-purple-400 border border-purple-500/30 hover:bg-purple-500/30',
          !isSupported && 'opacity-50 cursor-not-allowed'
        )}
        aria-label={isListening ? t('voice.stopListening') : t('voice.startListening')}
        aria-pressed={isListening}
      >
        {isListening ? (
          <>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
            >
              <MicOff className="h-5 w-5" />
            </motion.div>
            <span>{t('voice.stopListening')}</span>
          </>
        ) : (
          <>
            <Mic className="h-5 w-5" />
            <span>{t('voice.startListening')}</span>
          </>
        )}
      </motion.button>

      {/* Error message */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-2 left-0 right-0"
          >
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
              <button
                onClick={() => {}}
                className="ml-auto hover:text-white"
                aria-label={t('common.close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transcript display */}
      <AnimatePresence>
        {(isListening || interimTranscript) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3"
          >
            <div className="p-3 rounded-lg bg-white/5 border border-purple-500/10">
              <div className="flex items-center gap-2 text-zinc-400 text-sm mb-1">
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="w-2 h-2 rounded-full bg-red-500"
                />
                {t('voice.speakNow')}
              </div>
              <p className="text-white min-h-[1.5em]">
                {interimTranscript || transcript || '...'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default VoiceInputButton
