# Tasks: Multi-Language Support (English & Urdu)

**Input**: Design documents from `/specs/004-i18n-urdu/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/i18n-api.yaml

**Tests**: Tests are NOT explicitly requested in the specification. Test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

**Bonus Points**: +100 for Urdu support (this feature)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1-US5)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`
- **Frontend**: `frontend/src/`, `frontend/public/locales/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization for i18n and RTL support

- [ ] T001 Install frontend i18n dependencies (next-i18next, i18next, react-i18next, i18next-resources-to-backend) in `frontend/package.json`
- [ ] T002 [P] Create i18n configuration directory structure: `frontend/src/lib/i18n/`
- [ ] T003 [P] Create translation files directory structure: `frontend/public/locales/{en,ur}/`
- [ ] T004 [P] Create i18n components directory: `frontend/src/components/i18n/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core i18n infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create i18n settings configuration in `frontend/src/lib/i18n/settings.ts` (languages array, fallbackLng, defaultNS, rtlLanguages, isRtl, getDirection functions)
- [ ] T006 [P] Create next-i18next.config.js in `frontend/next-i18next.config.js`
- [ ] T007 [P] Create i18n client initialization in `frontend/src/lib/i18n/client.ts`
- [ ] T008 [P] Create i18n server initialization in `frontend/src/lib/i18n/server.ts`
- [ ] T009 Create Next.js middleware for locale detection in `frontend/src/middleware.ts` (check cookie, redirect to locale prefix)
- [ ] T010 [P] Add language_preference column migration to User model in `backend/src/models/user.py`
- [ ] T011 [P] Create LanguagePreferenceUpdate and LanguagePreferenceResponse schemas in `backend/src/api/v1/preferences.py`

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Switch Language to Urdu (Priority: P1) 🎯 MVP

**Goal**: Users can switch between English and Urdu, with immediate UI text change and RTL layout

**Independent Test**: Click language selector, select "اردو", verify all text changes to Urdu and layout flips to RTL

### Implementation for User Story 1

- [ ] T012 [P] [US1] Create English translation file in `frontend/public/locales/en/common.json` with all UI strings
- [ ] T013 [P] [US1] Create Urdu translation file in `frontend/public/locales/ur/common.json` with all UI strings
- [ ] T014 [US1] Create RTLProvider component in `frontend/src/components/i18n/RTLProvider.tsx` (sets dir attribute, adds RTL class)
- [ ] T015 [US1] Create LanguageSwitcher component in `frontend/src/components/i18n/LanguageSwitcher.tsx` with English/اردو options
- [ ] T016 [US1] Create useLanguagePreference hook in `frontend/src/hooks/use-language-preference.ts`
- [ ] T017 [US1] Create locale layout in `frontend/src/app/[locale]/layout.tsx` wrapping children with RTLProvider
- [ ] T018 [US1] Load Noto Nastaliq Urdu font via next/font in `frontend/src/app/[locale]/layout.tsx`
- [ ] T019 [US1] Add LanguageSwitcher to header/navigation component
- [ ] T020 [US1] Update URL pathname on language change (replace locale segment)
- [ ] T021 [US1] Verify immediate text switch without page reload

**Checkpoint**: User Story 1 complete - language switching works

---

## Phase 4: User Story 2 - Persist Language Preference (Priority: P1) 🎯 MVP

**Goal**: Language preference persists across sessions for both authenticated and anonymous users

**Independent Test**: Switch to Urdu, close browser, reopen, verify Urdu still selected

### Implementation for User Story 2

- [ ] T022 [US2] Implement GET `/preferences/language` endpoint in `backend/src/api/v1/preferences.py`
- [ ] T023 [US2] Implement PATCH `/preferences/language` endpoint in `backend/src/api/v1/preferences.py`
- [ ] T024 [US2] Create useLanguageSync hook in `frontend/src/hooks/use-language-sync.ts` to sync preference to server for authenticated users
- [ ] T025 [US2] Save language to localStorage for anonymous users in LanguageSwitcher
- [ ] T026 [US2] Save language to cookie (i18next) for middleware detection in LanguageSwitcher
- [ ] T027 [US2] Load saved preference on app initialization (localStorage or API)
- [ ] T028 [US2] Migrate localStorage preference to account on user registration/login

**Checkpoint**: User Story 2 complete - preference persists

---

## Phase 5: User Story 3 - View Complete Urdu Translations (Priority: P1) 🎯 MVP

**Goal**: 100% of static UI text has Urdu translations

**Independent Test**: Navigate all pages in Urdu mode, verify no English text visible (except user content)

### Implementation for User Story 3

- [ ] T029 [US3] Add navigation translations to `frontend/public/locales/ur/common.json` (Home, Tasks, Sign In, etc.)
- [ ] T030 [P] [US3] Add task management translations to `frontend/public/locales/ur/common.json` (Add Task, Complete, Delete, etc.)
- [ ] T031 [P] [US3] Add authentication translations to `frontend/public/locales/ur/common.json` (Email, Password, Sign Up, etc.)
- [ ] T032 [P] [US3] Add message translations to `frontend/public/locales/ur/common.json` (success, error, empty states)
- [ ] T033 [US3] Replace all hardcoded strings in task components with translation keys using useTranslation hook
- [ ] T034 [US3] Replace all hardcoded strings in auth components with translation keys
- [ ] T035 [US3] Replace all hardcoded strings in layout/navigation with translation keys
- [ ] T036 [US3] Add missing translation fallback with console warning in `frontend/src/lib/i18n/settings.ts`
- [ ] T037 [US3] Create translation coverage check script in `frontend/scripts/check-translations.ts`

**Checkpoint**: User Story 3 complete - all UI translated

---

## Phase 6: User Story 4 - Proper Urdu Typography and Rendering (Priority: P2)

**Goal**: Urdu text displays with proper Nastaliq typography and readable font size

**Independent Test**: Visual inspection of Urdu text - verify ligatures connect properly and text is legible

### Implementation for User Story 4

- [ ] T038 [US4] Configure Noto Nastaliq Urdu font with correct weights (400, 700) in `frontend/src/app/[locale]/layout.tsx`
- [ ] T039 [US4] Add CSS font-family variable (--font-urdu) in `frontend/src/app/globals.css`
- [ ] T040 [US4] Set font-family based on lang attribute in `frontend/src/app/globals.css`
- [ ] T041 [US4] Increase line-height for Urdu (line-height: 2) in globals.css
- [ ] T042 [US4] Increase font-size slightly for Urdu (1.1em) for readability
- [ ] T043 [US4] Test long Urdu text in buttons/labels for overflow handling

**Checkpoint**: User Story 4 complete - Urdu typography correct

---

## Phase 7: User Story 5 - RTL Layout Consistency (Priority: P2)

**Goal**: All UI elements mirror correctly for RTL layout

**Independent Test**: Switch to Urdu, verify navigation on right, forms aligned right, icons mirrored

### Implementation for User Story 5

- [ ] T044 [US5] Add CSS logical properties throughout codebase (margin-inline-start instead of margin-left) in components
- [ ] T045 [US5] Create RTL-aware layout styles using `[dir="rtl"]` selector in `frontend/src/app/globals.css`
- [ ] T046 [US5] Keep form inputs LTR for email, tel, number types in `frontend/src/app/globals.css`
- [ ] T047 [US5] Add icon mirroring class `.icon-directional` with scaleX(-1) transform for RTL
- [ ] T048 [US5] Apply icon mirroring to arrow/chevron icons in components
- [ ] T049 [US5] Verify flexbox/grid layouts reverse correctly with dir attribute
- [ ] T050 [US5] Test navigation alignment in RTL mode
- [ ] T051 [US5] Test form element alignment in RTL mode

**Checkpoint**: User Story 5 complete - RTL layout consistent

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final integration and quality assurance

- [ ] T052 [P] Add API route registration in `backend/src/api/v1/__init__.py` for preferences router
- [ ] T053 [P] Run database migration for language_preference column
- [ ] T054 Ensure all pages support locale prefix routing (`/en/tasks`, `/ur/tasks`)
- [ ] T055 [P] Add language metadata to HTML head (lang attribute, dir attribute)
- [ ] T056 Run translation coverage script and fix any missing translations
- [ ] T057 [P] Visual regression testing for RTL layout
- [ ] T058 Run quickstart.md validation scenarios
- [ ] T059 Verify SC-001: Language switch < 1 second with no page reload

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

| Story | Priority | Can Start After | Integrates With |
|-------|----------|-----------------|-----------------|
| US1: Switch Language | P1 | Phase 2 | None |
| US2: Persist Preference | P1 | Phase 2 | US1 (language switcher) |
| US3: Complete Translations | P1 | Phase 2 | US1 (translation files) |
| US4: Typography | P2 | Phase 2 | US1 (font loading) |
| US5: RTL Consistency | P2 | Phase 2 | US1 (RTL provider) |

### Within Each User Story

1. Translation files/backend first
2. React components
3. Hooks and state management
4. Integration and styling

### Parallel Opportunities

**Setup Phase:**
```
All setup tasks (T001-T004) can run in parallel
```

**Foundational Phase:**
```
After T005 (i18n settings):
T006, T007, T008 can run in parallel (config files)
T010, T011 can run in parallel (backend)
```

**User Story Phases:**
```
Once Foundational is complete:
- US1, US2, US3 can start (core functionality)
- US4, US5 can start after US1 basics are in place

Within US3, translation tasks (T030, T031, T032) can run in parallel
```

---

## Parallel Example: User Story 3

```bash
# After T029 (navigation translations) completes:
# Launch remaining translation tasks in parallel:
Task T030: "Add task management translations"
Task T031: "Add authentication translations"
Task T032: "Add message translations"
```

---

## Implementation Strategy

### MVP First (User Stories 1, 2, 3)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: US1 - Language Switch
4. Complete Phase 4: US2 - Persist Preference
5. Complete Phase 5: US3 - Complete Translations
6. **STOP and VALIDATE**: Test complete i18n flow
7. Deploy/demo MVP (+100 bonus points earned)

### Full Feature (Add P2 Stories)

8. Complete Phase 6: US4 - Typography
9. Complete Phase 7: US5 - RTL Consistency
10. Complete Phase 8: Polish
11. Final validation

### Incremental Delivery

| Increment | Stories | Value Delivered |
|-----------|---------|-----------------|
| MVP | US1 + US2 + US3 | Language switching + persistence + translations (+100 pts) |
| v1.1 | + US4 | Proper Urdu typography |
| v1.2 | + US5 | Complete RTL layout |

---

## Bonus Points Tracking

| Requirement | Tasks | Status |
|-------------|-------|--------|
| Language switching | US1 (T012-T021) | Required |
| RTL layout | US1 (T014, T017), US5 (T044-T051) | Required |
| Urdu translations | US3 (T029-T037) | Required |
| Preference persistence | US2 (T022-T028) | Required |
| **Total: +100 points** | | When MVP complete |

---

## Summary

| Metric | Value |
|--------|-------|
| **Total Tasks** | 59 |
| **Setup Tasks** | 4 |
| **Foundational Tasks** | 7 |
| **US1 Tasks** | 10 |
| **US2 Tasks** | 7 |
| **US3 Tasks** | 9 |
| **US4 Tasks** | 6 |
| **US5 Tasks** | 8 |
| **Polish Tasks** | 8 |
| **Parallel Opportunities** | 18 tasks marked [P] |
| **MVP Scope** | US1 + US2 + US3 (26 tasks after foundation) |
| **Bonus Points** | +100 for Urdu support |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Translation files can be extended incrementally
- CSS logical properties enable RTL without separate stylesheets
- Noto Nastaliq Urdu font required for proper Urdu rendering
