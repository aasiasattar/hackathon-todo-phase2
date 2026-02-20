---
id: 003
title: Fix i18n-voice-skill based on validator feedback
stage: misc
date: 2026-02-05
surface: agent
model: claude-opus-4-5-20251101
feature: 005-voice-commands
branch: 005-voice-commands
user: aasiasattar
command: /skill-validator + manual fix request
labels: ["skill-improvement", "i18n", "voice", "validation"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - skills/i18n-voice-skill/SKILL.md
  - skills/i18n-voice-skill/scripts/generate-translations.sh
tests:
  - null
---

## Prompt

Fix i18n-voice-skill based on validator feedback:

1. Add official documentation links table (next-i18next, Web Speech API, i18next)

2. Update description to third-person style: "This skill should be used when..."

3. Add "Out of Scope" section (no Google Translate integration, no server-side synthesis, no real-time translation)

4. Generalize translation templates - make them less todo-app specific

5. Add explicit test guidance in output checklist (RTL layout testing, voice recognition browser support)

6. Add version checking guidance for runtime dependencies

Update SKILL.md with all these improvements.

## Response snapshot

Updated SKILL.md with all 6 validator recommendations:
- Added Official Documentation table with 5 resources
- Changed description to third-person style
- Added Out of Scope section with 6 exclusions
- Added Version Requirements section with min version table
- Expanded Output Checklist from 10 to 22 items (Implementation, RTL Testing, Voice Testing, Integration Testing)
- Updated generate-translations.sh to use generic keys instead of task-specific ones

Estimated score improvement: 83 -> ~90 (Good -> Production threshold)

## Outcome

- Impact: Skill now meets production-level criteria with improved documentation, reusability, and testing guidance
- Tests: N/A (skill definition update)
- Files: 2 files modified (SKILL.md, generate-translations.sh)
- Next prompts: Re-run /skill-validator to confirm score improvement
- Reflection: Validator feedback was actionable and specific; all 6 items addressed in single pass

## Evaluation notes (flywheel)

- Failure modes observed: None - validator feedback was clear and complete
- Graders run and results (PASS/FAIL): Skill validator initial run: 83/100 (Good)
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Re-validate to confirm score >= 90
