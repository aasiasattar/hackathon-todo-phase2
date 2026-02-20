/**
 * Voice Command Parser
 * Parses voice commands in English and Urdu
 */

import { Language } from '@/lib/i18n/settings'

export type CommandType = 'create' | 'complete' | 'delete' | 'list' | 'unknown'

export interface ParsedCommand {
  type: CommandType
  payload?: string
  confidence: number
  raw: string
}

// English command patterns
const englishPatterns: Record<CommandType, RegExp[]> = {
  create: [
    /^(?:create|add|new|make)\s+(?:a\s+)?(?:task\s+)?(?:called\s+)?(.+)/i,
    /^(?:task)\s+(.+)/i,
    /^(.+)\s+(?:add|create)$/i,
  ],
  complete: [
    /^(?:complete|finish|done|mark\s+(?:as\s+)?(?:done|complete))\s+(?:task\s+)?(.+)/i,
    /^(?:check\s+off|tick)\s+(.+)/i,
    /^(.+)\s+(?:is\s+)?(?:done|complete|finished)$/i,
  ],
  delete: [
    /^(?:delete|remove|cancel)\s+(?:task\s+)?(.+)/i,
    /^(?:get\s+rid\s+of)\s+(.+)/i,
    /^(.+)\s+(?:delete|remove)$/i,
  ],
  list: [
    /^(?:list|show|display|what\s+are)\s+(?:my\s+)?(?:all\s+)?tasks?/i,
    /^(?:read|tell\s+me)\s+(?:my\s+)?tasks?/i,
  ],
  unknown: [],
}

// Urdu command patterns
const urduPatterns: Record<CommandType, RegExp[]> = {
  create: [
    /^(?:کام\s+)?(?:بنائیں|شامل\s+کریں|نیا)\s+(.+)/i,
    /^(.+)\s+(?:بنائیں|شامل\s+کریں)/i,
    /^نیا\s+کام\s+(.+)/i,
    /^(.+)\s+کا\s+کام\s+بنائیں/i,
  ],
  complete: [
    /^(?:کام\s+)?(?:مکمل\s+کریں|ختم\s+کریں|ہو\s+گیا)\s+(.+)/i,
    /^(.+)\s+(?:مکمل|ختم)$/i,
    /^(.+)\s+ہو\s+گیا$/i,
  ],
  delete: [
    /^(?:کام\s+)?(?:حذف\s+کریں|ہٹائیں|مٹائیں)\s+(.+)/i,
    /^(.+)\s+(?:حذف|ہٹا|مٹا)(?:\s+دیں)?$/i,
  ],
  list: [
    /^(?:کام\s+)?(?:دکھائیں|بتائیں)/i,
    /^(?:میرے\s+)?(?:تمام\s+)?کام(?:\s+دکھائیں)?/i,
  ],
  unknown: [],
}

/**
 * Normalize text for better matching
 */
function normalizeText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.,!?]/g, '')
}

/**
 * Calculate similarity between two strings (simple Levenshtein-based)
 */
function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2
  const shorter = str1.length > str2.length ? str2 : str1

  if (longer.length === 0) return 1.0

  // Simple check if one contains the other
  if (longer.includes(shorter)) {
    return shorter.length / longer.length
  }

  return 0
}

/**
 * Parse a voice command and extract the intent and payload
 */
export function parseCommand(text: string, language: Language = 'en'): ParsedCommand {
  const normalized = normalizeText(text)
  const patterns = language === 'ur' ? urduPatterns : englishPatterns

  // Try each command type
  for (const [type, regexList] of Object.entries(patterns) as [CommandType, RegExp[]][]) {
    if (type === 'unknown') continue

    for (const regex of regexList) {
      const match = normalized.match(regex)
      if (match) {
        return {
          type,
          payload: match[1]?.trim(),
          confidence: 0.9,
          raw: text,
        }
      }
    }
  }

  // If no pattern matched, try fuzzy matching for keywords
  const keywords = {
    en: {
      create: ['create', 'add', 'new', 'make', 'task'],
      complete: ['complete', 'finish', 'done', 'check'],
      delete: ['delete', 'remove', 'cancel'],
      list: ['list', 'show', 'tasks'],
    },
    ur: {
      create: ['بنائیں', 'شامل', 'نیا'],
      complete: ['مکمل', 'ختم', 'ہو گیا'],
      delete: ['حذف', 'ہٹائیں', 'مٹائیں'],
      list: ['دکھائیں', 'بتائیں', 'کام'],
    },
  }

  const langKeywords = keywords[language]
  const words = normalized.split(' ')

  for (const [type, kwords] of Object.entries(langKeywords) as [CommandType, string[]][]) {
    for (const kword of kwords) {
      if (words.some(w => w.includes(kword) || kword.includes(w))) {
        // Extract payload (everything except the keyword)
        const payload = words.filter(w => !kwords.some(k => w.includes(k))).join(' ')
        return {
          type,
          payload: payload || undefined,
          confidence: 0.6,
          raw: text,
        }
      }
    }
  }

  // Return as create command if it looks like just a task name
  if (normalized.length > 2 && normalized.length < 100) {
    return {
      type: 'create',
      payload: text.trim(),
      confidence: 0.4,
      raw: text,
    }
  }

  return {
    type: 'unknown',
    payload: text,
    confidence: 0,
    raw: text,
  }
}

/**
 * Find best matching task by name
 */
export function findMatchingTask<T extends { id: string; title: string }>(
  tasks: T[],
  query: string,
  threshold = 0.3
): T | null {
  if (!query) return null

  const normalizedQuery = normalizeText(query)

  // Exact match first
  const exactMatch = tasks.find(
    t => normalizeText(t.title) === normalizedQuery
  )
  if (exactMatch) return exactMatch

  // Contains match
  const containsMatch = tasks.find(
    t => normalizeText(t.title).includes(normalizedQuery) ||
        normalizedQuery.includes(normalizeText(t.title))
  )
  if (containsMatch) return containsMatch

  // Fuzzy match (simple word overlap)
  let bestMatch: T | null = null
  let bestScore = threshold

  for (const task of tasks) {
    const taskWords = new Set(normalizeText(task.title).split(' '))
    const queryWords = normalizedQuery.split(' ')

    const matchingWords = queryWords.filter(w => taskWords.has(w))
    const score = matchingWords.length / Math.max(taskWords.size, queryWords.length)

    if (score > bestScore) {
      bestScore = score
      bestMatch = task
    }
  }

  return bestMatch
}

/**
 * Get command examples for help text
 */
export function getCommandExamples(language: Language): Record<CommandType, string[]> {
  if (language === 'ur') {
    return {
      create: ['کام بنائیں خریداری', 'نیا کام میٹنگ', 'شامل کریں رپورٹ لکھیں'],
      complete: ['مکمل کریں خریداری', 'کام ہو گیا میٹنگ'],
      delete: ['حذف کریں خریداری', 'ہٹائیں میٹنگ'],
      list: ['کام دکھائیں', 'میرے کام'],
      unknown: [],
    }
  }

  return {
    create: ['Create task buy groceries', 'Add meeting tomorrow', 'New task write report'],
    complete: ['Complete buy groceries', 'Mark meeting as done', 'Finish report'],
    delete: ['Delete buy groceries', 'Remove meeting'],
    list: ['Show my tasks', 'List all tasks'],
    unknown: [],
  }
}
