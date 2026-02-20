# Tasks: Voice Commands

**Input**: Design documents from `/specs/005-voice-commands/`
**Prerequisites**: spec.md (plan.md not yet completed)

**Tests**: Tests are NOT explicitly requested in the specification. Test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

**Bonus Points**: +200 for Voice Commands (this feature)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1-US6)
- Include exact file paths in descriptions

## Path Conventions

- **Frontend**: `frontend/src/`
- **Components**: `frontend/src/components/voice/`
- **Hooks**: `frontend/src/hooks/`
- **Types**: `frontend/src/types/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization for voice command support

- [ ] T001 Create voice components directory structure: `frontend/src/components/voice/`
- [ ] T002 [P] Create voice hooks directory: `frontend/src/hooks/`
- [ ] T003 [P] Create voice types file: `frontend/src/types/voice.ts`
- [ ] T004 [P] Add voice command constants file: `frontend/src/lib/voice/constants.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core voice recognition infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create VoiceCommand type definition in `frontend/src/types/voice.ts` (transcript, action, params, confidence)
- [ ] T006 [P] Create VoiceState type definition in `frontend/src/types/voice.ts` (isListening, transcript, error, isSupported)
- [ ] T007 [P] Create CommandPattern type in `frontend/src/types/voice.ts` (pattern, action, extractParams)
- [ ] T008 Create command patterns registry in `frontend/src/lib/voice/patterns.ts` (add, view, complete, delete, cancel patterns)
- [ ] T009 [P] Create useSpeechRecognition hook in `frontend/src/hooks/use-speech-recognition.ts` (Web Speech API wrapper)
- [ ] T010 Create command parser utility in `frontend/src/lib/voice/parser.ts` (match transcript to command pattern)
- [ ] T011 [P] Create voice feedback utilities in `frontend/src/lib/voice/feedback.ts` (audio/visual confirmation helpers)
- [ ] T012 Create browser support detection in `frontend/src/lib/voice/support.ts` (check SpeechRecognition API)

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 5 - Activate and Deactivate Voice Mode (Priority: P1) 🎯 MVP

**Goal**: Users can enable and disable voice listening through a clear interface control

**Independent Test**: Click the microphone button and verify the listening state changes with visual indicator

**Note**: Implementing US5 first as it provides the core UI control needed by all other voice stories

### Implementation for User Story 5

- [ ] T013 [US5] Create MicrophoneButton component in `frontend/src/components/voice/MicrophoneButton.tsx` with active/inactive states
- [ ] T014 [US5] Add pulsing animation styles for active listening state in `frontend/src/components/voice/MicrophoneButton.tsx`
- [ ] T015 [US5] Create VoiceIndicator component in `frontend/src/components/voice/VoiceIndicator.tsx` for real-time transcript display
- [ ] T016 [US5] Create useVoiceMode hook in `frontend/src/hooks/use-voice-mode.ts` (isListening, startListening, stopListening)
- [ ] T017 [US5] Implement 10-second silence auto-stop in `frontend/src/hooks/use-voice-mode.ts`
- [ ] T018 [US5] Add microphone permission request flow in `frontend/src/hooks/use-speech-recognition.ts`
- [ ] T019 [US5] Integrate MicrophoneButton into task list header in `frontend/src/app/(dashboard)/tasks/page.tsx`
- [ ] T020 [US5] Display real-time recognized words in VoiceIndicator while listening

**Checkpoint**: User Story 5 complete - voice mode activation works

---

## Phase 4: User Story 1 - Add Task by Voice (Priority: P1) 🎯 MVP

**Goal**: Users can create tasks using voice commands

**Independent Test**: Click microphone, say "Add task buy groceries", verify task appears in list

### Implementation for User Story 1

- [ ] T021 [US1] Add "add task" command patterns to `frontend/src/lib/voice/patterns.ts` (Add task, Create task, New task)
- [ ] T022 [US1] Implement task title extraction from voice command in `frontend/src/lib/voice/parser.ts`
- [ ] T023 [US1] Create useVoiceTaskCreate hook in `frontend/src/hooks/use-voice-task-create.ts`
- [ ] T024 [US1] Connect voice command to existing useCreateTask mutation in `frontend/src/hooks/use-voice-task-create.ts`
- [ ] T025 [US1] Add visual feedback showing recognized text before execution in VoiceIndicator
- [ ] T026 [US1] Add audio/visual confirmation after task creation in `frontend/src/lib/voice/feedback.ts`
- [ ] T027 [US1] Handle alternative phrasings: "Add [title]" without "task" keyword
- [ ] T028 [US1] Verify task creation within 3 seconds of speaking (SC-001)

**Checkpoint**: User Story 1 complete - voice task creation works

---

## Phase 5: User Story 2 - View Tasks by Voice (Priority: P1) 🎯 MVP

**Goal**: Users can view and filter tasks using voice commands

**Independent Test**: Say "Show my tasks", verify task list is displayed and scrolled to top

### Implementation for User Story 2

- [ ] T029 [US2] Add "view tasks" command patterns to `frontend/src/lib/voice/patterns.ts` (Show my tasks, Show tasks, What are my tasks)
- [ ] T030 [US2] Add filter patterns: "Show pending tasks", "Show completed tasks"
- [ ] T031 [US2] Create useVoiceTaskView hook in `frontend/src/hooks/use-voice-task-view.ts`
- [ ] T032 [US2] Implement scroll to top on "Show my tasks" command
- [ ] T033 [US2] Implement filter highlighting for pending/completed tasks
- [ ] T034 [US2] Add audio feedback confirming the view action ("Showing your tasks")
- [ ] T035 [US2] Connect to existing task filter state if available

**Checkpoint**: User Story 2 complete - voice task viewing works

---

## Phase 6: User Story 3 - Mark Task Complete by Voice (Priority: P1) 🎯 MVP

**Goal**: Users can mark tasks complete using voice commands

**Independent Test**: Say "Complete buy groceries", verify the task is marked as complete

### Implementation for User Story 3

- [ ] T036 [US3] Add "complete task" command patterns to `frontend/src/lib/voice/patterns.ts` (Complete [name], Mark [name] as complete, Done [name])
- [ ] T037 [US3] Create task name matching utility in `frontend/src/lib/voice/matcher.ts` (partial match, case-insensitive)
- [ ] T038 [US3] Create useVoiceTaskComplete hook in `frontend/src/hooks/use-voice-task-complete.ts`
- [ ] T039 [US3] Connect voice command to existing useToggleTask mutation
- [ ] T040 [US3] Handle "Complete task 1" (by position) command pattern
- [ ] T041 [US3] Implement disambiguation UI when multiple tasks match in `frontend/src/components/voice/TaskDisambiguation.tsx`
- [ ] T042 [US3] Add audio feedback confirming "Task completed"
- [ ] T043 [US3] Handle case when no matching task is found

**Checkpoint**: User Story 3 complete - voice task completion works

---

## Phase 7: User Story 4 - Delete Task by Voice (Priority: P2)

**Goal**: Users can delete tasks using voice commands with confirmation

**Independent Test**: Say "Delete old task", verify confirmation is requested, say "Yes", verify task is deleted

### Implementation for User Story 4

- [ ] T044 [US4] Add "delete task" command patterns to `frontend/src/lib/voice/patterns.ts` (Delete [name], Remove [name])
- [ ] T045 [US4] Create VoiceConfirmation component in `frontend/src/components/voice/VoiceConfirmation.tsx` for delete confirmation
- [ ] T046 [US4] Create useVoiceTaskDelete hook in `frontend/src/hooks/use-voice-task-delete.ts`
- [ ] T047 [US4] Implement voice confirmation flow (Yes/Confirm vs No/Cancel)
- [ ] T048 [US4] Connect voice command to existing useDeleteTask mutation
- [ ] T049 [US4] Handle "Delete all completed tasks" command with bulk confirmation
- [ ] T050 [US4] Add audio feedback after successful deletion

**Checkpoint**: User Story 4 complete - voice task deletion works

---

## Phase 8: User Story 6 - Handle Voice Recognition Errors (Priority: P2)

**Goal**: System gracefully handles voice recognition failures

**Independent Test**: Speak unclearly or unrecognized command, verify helpful error message is displayed

### Implementation for User Story 6

- [ ] T051 [US6] Create VoiceError component in `frontend/src/components/voice/VoiceError.tsx` for error display
- [ ] T052 [US6] Add error messages for recognition failures in `frontend/src/lib/voice/constants.ts`
- [ ] T053 [US6] Display "Sorry, I didn't catch that" on recognition failure
- [ ] T054 [US6] Show recognized text with command suggestions when no pattern matches
- [ ] T055 [US6] Create BrowserNotSupported component in `frontend/src/components/voice/BrowserNotSupported.tsx`
- [ ] T056 [US6] Create MicrophonePermissionDenied component in `frontend/src/components/voice/MicrophonePermissionDenied.tsx`
- [ ] T057 [US6] Add retry mechanism after recognition errors
- [ ] T058 [US6] Display help with available commands on "Help" voice command

**Checkpoint**: User Story 6 complete - error handling works

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final integration, i18n support, and quality assurance

- [ ] T059 [P] Create VoiceCommandProvider context in `frontend/src/components/voice/VoiceCommandProvider.tsx`
- [ ] T060 [P] Add voice command event dispatcher for cross-component communication
- [ ] T061 Integrate VoiceCommandProvider at app level in `frontend/src/app/(dashboard)/layout.tsx`
- [ ] T062 [P] Add voice feedback sounds (optional) in `frontend/public/sounds/`
- [ ] T063 Add voice-related translations to `frontend/public/locales/en/common.json`
- [ ] T064 [P] Add Urdu voice command patterns if i18n enabled in `frontend/src/lib/voice/patterns.ts`
- [ ] T065 Follow UI language setting for SpeechRecognition lang attribute (FR-018)
- [ ] T066 Run quickstart.md validation scenarios
- [ ] T067 [P] Verify SC-001: Voice command recognized and executed within 3 seconds
- [ ] T068 Verify SC-008: Auto-stop listening after exactly 10 seconds of silence

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 5 (Phase 3)**: First user story - provides core UI control
- **User Stories 1-3 (Phase 4-6)**: Depend on US5 (voice activation control)
- **User Stories 4, 6 (Phase 7-8)**: Depend on Foundational phase, can parallelize with MVP stories
- **Polish (Phase 9)**: Depends on all user stories being complete

### User Story Dependencies

| Story | Priority | Can Start After | Integrates With |
|-------|----------|-----------------|-----------------|
| US5: Voice Activation | P1 | Phase 2 | None (provides core control) |
| US1: Add Task | P1 | US5 | Task CRUD (useCreateTask) |
| US2: View Tasks | P1 | US5 | Task CRUD (useTasks) |
| US3: Mark Complete | P1 | US5 | Task CRUD (useToggleTask) |
| US4: Delete Task | P2 | US5 | Task CRUD (useDeleteTask) |
| US6: Error Handling | P2 | Phase 2 | All voice components |

### Within Each User Story

1. Command patterns first
2. Parser/matching utilities
3. React hooks
4. Components
5. Integration with existing mutations
6. Audio/visual feedback

### Parallel Opportunities

**Setup Phase:**
```
All setup tasks (T001-T004) can run in parallel
```

**Foundational Phase:**
```
After T005 (VoiceCommand type):
T006, T007 can run in parallel (type definitions)
T009, T011, T012 can run in parallel (hooks/utilities)
```

**User Story Phases:**
```
Once US5 is complete:
- US1, US2, US3 can be worked in parallel (different command types)
- US4, US6 can be worked in parallel with P1 stories
```

---

## Implementation Strategy

### MVP First (User Stories 5, 1, 2, 3)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: US5 - Voice Activation (provides core control)
4. Complete Phase 4: US1 - Add Task by Voice
5. Complete Phase 5: US2 - View Tasks by Voice
6. Complete Phase 6: US3 - Mark Task Complete by Voice
7. **STOP and VALIDATE**: Test complete voice MVP flow
8. Deploy/demo MVP (+200 bonus points earned)

### Full Feature (Add P2 Stories)

9. Complete Phase 7: US4 - Delete Task by Voice
10. Complete Phase 8: US6 - Error Handling
11. Complete Phase 9: Polish
12. Final validation

### Incremental Delivery

| Increment | Stories | Value Delivered |
|-----------|---------|-----------------|
| MVP | US5 + US1 + US2 + US3 | Voice add, view, complete tasks (+200 pts) |
| v1.1 | + US4 | Voice delete with confirmation |
| v1.2 | + US6 | Complete error handling |

---

## Browser Support Tracking

| Browser | SpeechRecognition Support | Notes |
|---------|--------------------------|-------|
| Chrome | ✅ Yes | Full support |
| Edge | ✅ Yes | Full support |
| Safari | ⚠️ Partial | May require webkit prefix |
| Firefox | ❌ No | Show BrowserNotSupported |

---

## Success Criteria Checklist (from spec.md)

Track these during implementation:

- [ ] SC-001: Voice command recognized within 3 seconds
- [ ] SC-002: 90% accuracy for clearly spoken commands
- [ ] SC-003: Task creation faster than typing (< 5 seconds)
- [ ] SC-004: 100% of actions provide confirmation feedback
- [ ] SC-005: Error messages for 100% of failure cases
- [ ] SC-006: All core operations available via voice
- [ ] SC-007: Microphone button accessible within 1 click
- [ ] SC-008: Auto-stop after 10 seconds of silence

---

## Summary

| Metric | Value |
|--------|-------|
| **Total Tasks** | 68 |
| **Setup Tasks** | 4 |
| **Foundational Tasks** | 8 |
| **US5 Tasks** | 8 |
| **US1 Tasks** | 8 |
| **US2 Tasks** | 7 |
| **US3 Tasks** | 8 |
| **US4 Tasks** | 7 |
| **US6 Tasks** | 8 |
| **Polish Tasks** | 10 |
| **Parallel Opportunities** | 16 tasks marked [P] |
| **MVP Scope** | US5 + US1 + US2 + US3 (31 tasks after foundation) |
| **Bonus Points** | +200 for Voice Commands |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Web Speech API requires HTTPS in production
- Voice commands follow current UI language (FR-018)
- Voice is a progressive enhancement - app works without it
- US5 implemented first as it provides the core activation control
