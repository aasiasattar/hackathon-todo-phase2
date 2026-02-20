---
id: 0002
title: Create i18n-Urdu Implementation Plan
stage: plan
date: 2026-02-08
surface: agent
model: claude-opus-4-5-20251101
feature: 004-i18n-urdu
branch: 005-voice-commands
user: aasiasattar
command: /sp.plan 004-i18n-urdu
labels: ["i18n", "urdu", "rtl", "localization", "planning"]
links:
  spec: specs/004-i18n-urdu/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/004-i18n-urdu/plan.md
  - specs/004-i18n-urdu/research.md
  - specs/004-i18n-urdu/data-model.md
  - specs/004-i18n-urdu/quickstart.md
  - specs/004-i18n-urdu/contracts/i18n-api.yaml
tests:
  - N/A (planning phase)
---

## Prompt

/sp.plan 004-i18n-urdu

## Response snapshot

Generated complete Phase 0 (Research) and Phase 1 (Design) artifacts for multi-language support (English & Urdu):

**Research (Phase 0)**:
- next-i18next with App Router for translations
- CSS logical properties for RTL layout
- Noto Nastaliq Urdu font via next/font
- Next.js middleware for locale detection
- Dual storage: User table (authenticated) + localStorage (anonymous)

**Key Decisions**:
1. i18n Library: next-i18next with App Router support
2. URL Strategy: Locale prefix in URL (`/en/tasks`, `/ur/tasks`)
3. RTL Implementation: CSS logical properties + dir attribute
4. Font Loading: next/font with Noto Nastaliq Urdu
5. Translation Format: JSON namespace files (common.json)
6. Preference Storage: User table field + localStorage

**API Contract**:
- GET /api/v1/preferences/language - Get user's language preference
- PATCH /api/v1/preferences/language - Update language preference

**Data Model Extension**:
- Added `language_preference` VARCHAR(5) column to users table
- Complete translation files for en and ur (~50 keys each)

## Outcome

- ✅ Impact: Complete planning artifacts ready for task generation
- 🧪 Tests: N/A (planning phase - tests defined in plan for implementation)
- 📁 Files: 5 files created (plan.md, research.md, data-model.md, quickstart.md, i18n-api.yaml)
- 🔁 Next prompts: /sp.tasks 004-i18n-urdu to generate implementation tasks
- 🧠 Reflection: Leveraged i18n-voice-skill patterns for implementation guidance; CSS logical properties eliminate need for separate RTL stylesheets

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
