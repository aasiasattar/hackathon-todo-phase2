# Implementation Plan: Multi-Language Support (English & Urdu)

**Branch**: `004-i18n-urdu` | **Date**: 2026-02-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/004-i18n-urdu/spec.md`
**Depends On**: [001-system-architecture](../001-system-architecture/plan.md)
**Related Skill**: [i18n-voice-skill](../../skills/i18n-voice-skill/SKILL.md)

## Summary

Implement bilingual support (English and Urdu) with complete RTL layout, language persistence, and proper Urdu typography. Uses next-i18next for translations with React context for dynamic language switching. Includes comprehensive Urdu translations for all UI text and proper RTL mirroring using CSS logical properties.

## Technical Context

**Language/Version**: TypeScript/Node.js (frontend), Python 3.13+ (backend for preference storage)
**Primary Dependencies**: next-i18next, i18next, react-i18next, Noto Nastaliq Urdu font
**Storage**: User preference in PostgreSQL (authenticated), localStorage (anonymous)
**Testing**: Vitest (frontend), visual regression for RTL
**Target Platform**: Web (all modern browsers with RTL support)
**Project Type**: Web application (frontend-heavy feature)
**Performance Goals**: <1s language switch (SC-001), no page reload (FR-003)
**Constraints**: RTL layout consistency, Nastaliq font rendering, translation completeness
**Scale/Scope**: 2 languages (en, ur), ~50 translation keys

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

> **Note**: Constitution file contains template placeholders. Following established patterns:
> - Simple, minimal implementations
> - Proper observability (fallback logging for missing translations)
> - Accessibility considerations (proper lang attribute, direction)

| Gate | Status | Notes |
|------|--------|-------|
| Simplicity | PASS | Two languages, standard i18n patterns |
| Test Coverage | PASS | Translation coverage checks, RTL visual tests |
| Security | PASS | Language preference is non-sensitive |
| Observability | PASS | Missing translation fallback with logging (FR-013) |

## Project Structure

### Documentation (this feature)

```text
specs/004-i18n-urdu/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (Language preference entity)
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (Preference API)
│   └── i18n-api.yaml
└── tasks.md             # Phase 2 output (created by /sp.tasks)
```

### Source Code (repository root)

```text
frontend/
├── public/
│   └── locales/
│       ├── en/
│       │   └── common.json      # English translations
│       └── ur/
│           └── common.json      # Urdu translations
├── src/
│   ├── app/
│   │   └── [locale]/            # Locale-based routing
│   │       ├── layout.tsx       # RTL wrapper
│   │       └── ...
│   ├── components/
│   │   └── i18n/
│   │       ├── LanguageSwitcher.tsx
│   │       ├── RTLProvider.tsx
│   │       └── TranslatedText.tsx
│   ├── lib/
│   │   └── i18n/
│   │       ├── settings.ts      # Language config
│   │       ├── client.ts        # Client-side i18n
│   │       └── server.ts        # Server-side i18n
│   └── hooks/
│       └── useLanguagePreference.ts
├── next-i18next.config.js
└── middleware.ts                 # Locale detection/redirect

backend/
├── src/
│   ├── models/
│   │   └── user.py              # Add language_preference field
│   └── api/
│       └── v1/
│           └── preferences.py   # Language preference endpoint
└── tests/
    └── integration/
        └── test_preferences.py
```

**Structure Decision**: Frontend-heavy feature with minimal backend (preference storage only). Locale-based routing for SEO and shareable URLs.

## Complexity Tracking

No constitution violations requiring justification. Standard i18n implementation.

## Key Decisions

### 1. i18n Library Choice
**Decision**: next-i18next with App Router support
**Rationale**: Official Next.js i18n solution, supports Server Components, SSR-friendly
**Alternative Rejected**: Custom context-only solution - more code, less features

### 2. URL Strategy
**Decision**: Locale prefix in URL (`/en/tasks`, `/ur/tasks`)
**Rationale**: SEO-friendly, shareable URLs, clear language indicator
**Alternative Rejected**: Cookie-only detection - not SEO-friendly, hard to share

### 3. RTL Implementation
**Decision**: CSS logical properties + dir attribute on html element
**Rationale**: Native browser support, minimal JavaScript, automatic mirroring
**Alternative Rejected**: Separate RTL stylesheets - maintenance burden

### 4. Font Loading
**Decision**: next/font with Noto Nastaliq Urdu
**Rationale**: Optimized loading, supports Nastaliq ligatures, free Google Font
**Alternative Rejected**: System fonts - inconsistent rendering across platforms

### 5. Translation File Format
**Decision**: JSON namespace files (common.json)
**Rationale**: Standard i18next format, easy to edit, supports nesting
**Alternative Rejected**: ICU format - overkill for simple translations

### 6. Preference Storage
**Decision**: User table field (authenticated) + localStorage (anonymous)
**Rationale**: Syncs across devices for logged-in users, works for guests
**Alternative Rejected**: Cookie only - doesn't sync across devices

## Risk Analysis

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Missing translations | Medium | Medium | Translation coverage test, fallback to English |
| RTL layout bugs | Medium | Low | CSS logical properties, visual testing |
| Font loading issues | Low | Medium | Font fallback chain, preload critical text |
| Hydration mismatch | Low | Low | Consistent locale detection SSR/client |

## Phase 0 Output

See [research.md](./research.md) for detailed technology research.

## Phase 1 Output

See:
- [data-model.md](./data-model.md) - Language preference storage
- [contracts/i18n-api.yaml](./contracts/i18n-api.yaml) - Preference API specification
- [quickstart.md](./quickstart.md) - Developer setup for i18n

## Translation Checklist

From spec, all these require Urdu translations:
- [ ] Navigation labels (Home, Tasks, Settings, etc.)
- [ ] Task management UI (Add, Edit, Delete, Complete, etc.)
- [ ] Form labels and placeholders
- [ ] Success/Error messages
- [ ] Empty states
- [ ] Authentication forms

## Next Steps

After `/sp.plan` completes:
1. Run `/sp.tasks` to generate implementation tasks
2. Set up next-i18next configuration
3. Create translation files with all keys
4. Implement RTLProvider and LanguageSwitcher
5. Add preference storage (backend + localStorage)
6. Visual testing for RTL layout
