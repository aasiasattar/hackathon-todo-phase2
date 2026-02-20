---
id: 002
title: Create i18n Voice Skill
stage: misc
date: 2026-02-04
surface: agent
model: claude-opus-4-5-20251101
feature: 005-voice-commands
branch: 005-voice-commands
user: aasiasattar
command: skill-creator
labels: ["i18n", "voice", "urdu", "rtl", "skill-creation"]
links:
  spec: specs/005-voice-commands/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - skills/i18n-voice-skill/SKILL.md
  - skills/i18n-voice-skill/scripts/setup-i18n.sh
  - skills/i18n-voice-skill/scripts/setup-voice.sh
  - skills/i18n-voice-skill/scripts/generate-translations.sh
  - skills/i18n-voice-skill/references/i18n-patterns.md
  - skills/i18n-voice-skill/references/voice-patterns.md
  - skills/i18n-voice-skill/references/rtl-patterns.md
  - skills/i18n-voice-skill/assets/agent.json
  - skills/i18n-voice-skill/assets/templates/LanguageSwitcher.tsx
  - skills/i18n-voice-skill/assets/templates/RTLProvider.tsx
  - skills/i18n-voice-skill/assets/templates/use-language-preference.ts
  - i18n-voice-skill.skill
tests:
  - null
---

## Prompt

skill-creator Use skill-creator to create i18n-voice-skill that:

1. Implements multi-language support (English + Urdu) for Next.js 16
2. Sets up next-i18next for internationalization
3. Implements RTL (Right-to-Left) layout for Urdu
4. Integrates Web Speech API for voice commands
5. Handles voice-to-text for task operations
6. Manages language preference persistence

Include components:
- Language switcher component
- Voice input button with recording UI
- RTL layout wrapper
- Translation utilities
- Voice command parser

Include translations:
- Complete Urdu translations for all UI text
- Voice command patterns in both languages

Include scripts:
- setup-i18n.sh (configure next-i18next)
- setup-voice.sh (Web Speech API setup)
- generate-translations.sh (create translation files)

Tech stack: next-i18next, Web Speech API, Next.js 16, TypeScript

Include agent.json for i18n-Voice Agent

This is for Hackathon Phase II bonus features (+100 for Urdu, +200 for Voice = 300 points!)

## Response snapshot

Created comprehensive i18n-voice-skill with:

**SKILL.md** - Main skill definition with triggers, tech stack, implementation steps, and checklists

**Scripts:**
- `setup-i18n.sh` - Installs dependencies, creates i18n config for Next.js App Router
- `setup-voice.sh` - Creates voice recognition hook and VoiceInputButton component
- `generate-translations.sh` - Creates en/ur translation files with complete UI text

**References:**
- `i18n-patterns.md` - Server/client component patterns, middleware, persistence
- `voice-patterns.md` - Web Speech API hook, command parsing, error handling
- `rtl-patterns.md` - CSS logical properties, layout mirroring, Urdu fonts

**Assets:**
- `agent.json` - MCP server config for Next.js, i18next, Web Speech API docs
- `LanguageSwitcher.tsx` - Accessible language toggle component
- `RTLProvider.tsx` - RTL context provider with automatic direction switching
- `use-language-preference.ts` - Hook for persisting language preference

**Translations:**
- English: Complete UI text for todo app
- Urdu: Complete translations including voice command patterns

**Packaged:** i18n-voice-skill.skill (ZIP archive)

## Outcome

- ✅ Impact: Created reusable skill for i18n + voice features (300 hackathon points)
- 🧪 Tests: Not applicable - skill templates
- 📁 Files: 12 files created across skill structure
- 🔁 Next prompts: Execute skill to implement in project, add more languages
- 🧠 Reflection: Skill combines two bonus features efficiently with shared components

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): Skill validation PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Add voice synthesis for feedback
