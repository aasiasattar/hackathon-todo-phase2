---
name: i18n-voice-skill
description: |
  This skill implements multi-language support (English + Urdu) with voice commands for Next.js 16 applications.
  This skill should be used when: (1) adding internationalization/i18n to Next.js, (2) implementing RTL layout
  for Urdu/Arabic, (3) adding voice input/commands using Web Speech API, (4) building multilingual applications.
  Triggers: "add i18n", "urdu support", "voice commands", "speech recognition", "RTL layout",
  "language switcher", "multilingual", "internationalization", "voice input"
---

# i18n Voice Skill

Implements multi-language support (English + Urdu) with voice commands for Next.js 16 applications using next-i18next and Web Speech API.

## Official Documentation

| Resource | URL | Use For |
|----------|-----|---------|
| next-i18next | https://github.com/i18next/next-i18next | App Router integration, config options |
| i18next | https://www.i18next.com/ | Translation features, pluralization, interpolation |
| react-i18next | https://react.i18next.com/ | React hooks, components |
| Web Speech API | https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API | Browser support, SpeechRecognition API |
| SpeechRecognition | https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition | Recognition events, language codes |

## Out of Scope

This skill does NOT provide:
- Translation service integration (Google Translate, DeepL, AWS Translate)
- Server-side speech synthesis (TTS)
- Real-time translation during voice input
- Machine learning-based language detection
- Translation management platforms (Crowdin, Lokalise)
- More than two languages without customization

## Before Implementation

| Source | Gather |
|--------|--------|
| Project | Existing Next.js config, layout components, app structure |
| Conversation | Target languages, voice command patterns, UI preferences |
| Skill References | i18n-patterns.md, voice-patterns.md, rtl-patterns.md |

## Clarifications

### Required
- Is this App Router or Pages Router Next.js?
- What voice commands should be supported? (e.g., create, update, delete, list, navigate)
- Should language preference persist across sessions?

### Optional
- Custom voice command patterns beyond defaults?
- Additional languages beyond English and Urdu?
- Voice feedback preferences (visual, audio, both)?
- What domain-specific terminology needs translation? (provide key terms)

## Inputs / Outputs

### Inputs
- Next.js 16 project with App Router
- Target languages (default: English, Urdu)
- Voice command mappings
- Domain-specific translation keys (app-specific terms)

### Outputs
- Configured next-i18next setup
- RTL layout wrapper component
- Language switcher component
- Voice input button with recording UI
- Translation file templates (en.json, ur.json) with common keys
- Voice command parser utility (customizable patterns)
- Language preference persistence

## Version Requirements

Verify these minimum versions before implementation:

```bash
# Check Node.js version (requires 18+)
node --version

# Check Next.js version (requires 14+)
npm list next

# Check package versions after install
npm list next-i18next i18next react-i18next
```

| Package | Min Version | Notes |
|---------|-------------|-------|
| Next.js | 14.0.0 | App Router support |
| next-i18next | 15.0.0 | App Router compatibility |
| i18next | 23.0.0 | Modern API |
| react-i18next | 14.0.0 | React 18 support |
| Node.js | 18.0.0 | Required by Next.js 14+ |

## Tech Stack

| Technology | Purpose |
|------------|---------|
| next-i18next | Internationalization framework |
| i18next | Core i18n library |
| react-i18next | React bindings for i18next |
| Web Speech API | Speech recognition |
| next/font | Urdu font loading |
| localStorage | Language preference persistence |

## Quick Commands

```bash
# Setup i18n configuration
./scripts/setup-i18n.sh

# Setup voice recognition
./scripts/setup-voice.sh

# Generate translation files
./scripts/generate-translations.sh
```

## Implementation Steps

### Step 1: Install Dependencies
```bash
npm install next-i18next i18next react-i18next i18next-http-backend i18next-browser-languagedetector
```

### Step 2: Configure next-i18next
Create `next-i18next.config.js` in project root.

### Step 3: Create Translation Files
Generate `public/locales/en/common.json` and `public/locales/ur/common.json`.

### Step 4: Implement RTL Layout
Create RTL-aware layout wrapper that switches direction based on locale.

### Step 5: Create Language Switcher
Build accessible language toggle component.

### Step 6: Implement Voice Input
Integrate Web Speech API with visual feedback and language-aware recognition.

### Step 7: Create Voice Command Parser
Build parser that handles commands in both English and Urdu.

### Step 8: Add Persistence
Store language preference in localStorage with SSR-safe access.

## Must Follow

1. Use App Router patterns (app/ directory)
2. Handle SSR hydration mismatch for language detection
3. Provide visual feedback during voice recording
4. Support offline fallback for voice recognition
5. Use semantic HTML for accessibility
6. Implement proper error handling for Speech API
7. Test RTL layout thoroughly
8. Ensure Urdu fonts load correctly

## Must Avoid

1. Don't use Pages Router patterns
2. Don't access localStorage during SSR
3. Don't assume Web Speech API availability
4. Don't hardcode language strings
5. Don't forget RTL-specific CSS adjustments
6. Don't ignore browser compatibility for Speech API

## Output Checklist

### Implementation
- [ ] next-i18next.config.js created
- [ ] Translation files for en and ur created
- [ ] RTLLayoutWrapper component implemented
- [ ] LanguageSwitcher component implemented
- [ ] VoiceInputButton component implemented
- [ ] Voice command parser utility created
- [ ] Language persistence hook created
- [ ] All UI text uses translation keys

### Testing - RTL Layout
- [ ] Test RTL layout in Chrome DevTools (Elements → `<html dir="rtl">`)
- [ ] Verify text alignment switches correctly (right-aligned for Urdu)
- [ ] Confirm flexbox/grid layouts reverse appropriately
- [ ] Check icons that should NOT mirror (checkmarks, numbers) remain correct
- [ ] Validate form inputs (email, tel, number) stay LTR
- [ ] Test Urdu font rendering (Noto Nastaliq Urdu loads correctly)

### Testing - Voice Recognition
- [ ] Test in Chrome desktop (full support)
- [ ] Test in Edge (full support)
- [ ] Verify Safari behavior (partial support, macOS 14.1+/iOS 14.5+)
- [ ] Confirm Firefox fallback UI displays (no support)
- [ ] Test microphone permission flow (grant, deny, prompt states)
- [ ] Verify error messages display correctly for each error type
- [ ] Test voice commands in English recognition mode
- [ ] Test voice commands in Urdu recognition mode (ur-PK)

### Testing - Integration
- [ ] Language switch persists across page reload (cookie + localStorage)
- [ ] No SSR hydration mismatch errors in console
- [ ] Voice input works after language switch without page reload
