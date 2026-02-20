# Tasks: User Authentication

**Input**: Design documents from `/specs/003-user-auth/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/auth-api.yaml

**Tests**: Tests are NOT explicitly requested in the specification. Test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1-US5)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`, `backend/tests/`
- **Frontend**: `frontend/src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and security infrastructure for authentication

- [ ] T001 Create backend auth directory structure: `backend/src/{services,api/v1,core}/`
- [ ] T002 [P] Create frontend auth directory structure: `frontend/src/{components/auth,lib/auth}/`
- [ ] T003 [P] Install backend dependencies (bcrypt, python-jose, slowapi) in `backend/requirements.txt`
- [ ] T004 [P] Install frontend dependencies (js-cookie for reading non-httponly cookie status) in `frontend/package.json`
- [ ] T005 [P] Add auth environment variables template to `backend/.env.example` (JWT_SECRET, JWT_ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, REFRESH_TOKEN_EXPIRE_DAYS)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core security infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T006 Create User model with SQLModel in `backend/src/models/user.py` (id UUID, email, password_hash, name, created_at)
- [ ] T007 [P] Create UserCreate schema with email normalization in `backend/src/models/user.py`
- [ ] T008 [P] Create LoginRequest schema with email normalization in `backend/src/models/user.py`
- [ ] T009 [P] Create UserRead and AuthResponse schemas in `backend/src/models/user.py`
- [ ] T010 Create password hashing utilities (hash_password, verify_password) with bcrypt cost 12 in `backend/src/core/security.py`
- [ ] T011 [P] Create JWT token utilities (create_access_token, create_refresh_token, decode_token) in `backend/src/core/jwt.py`
- [ ] T012 [P] Create cookie configuration constants in `backend/src/core/config.py` (httpOnly, secure, sameSite, paths, max_age)
- [ ] T013 Create rate limiting middleware with slowapi in `backend/src/core/rate_limit.py` (5 attempts per 15 min per IP)
- [ ] T014 Create get_current_user dependency in `backend/src/core/auth.py` for protected routes
- [ ] T015 [P] Create base auth API client in `frontend/src/lib/api/auth.ts` with cookie credentials
- [ ] T016 [P] Create auth context and useAuth hook in `frontend/src/lib/auth/context.tsx`

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - New User Registration (Priority: P1) 🎯 MVP

**Goal**: New visitors can create accounts with email, password, and name

**Independent Test**: Complete signup form with valid data, verify redirect to dashboard and user data accessible

### Implementation for User Story 1

- [ ] T017 [US1] Create AuthService class with register method in `backend/src/services/auth_service.py` (hash password, check email uniqueness, create user)
- [ ] T018 [US1] Implement POST `/auth/register` endpoint in `backend/src/api/v1/auth.py` with auto-login (sets cookies)
- [ ] T019 [US1] Add email existence check returning EMAIL_EXISTS error in `backend/src/services/auth_service.py`
- [ ] T020 [P] [US1] Create SignUpForm component in `frontend/src/components/auth/SignUpForm.tsx` with React Hook Form
- [ ] T021 [US1] Add client-side validation (email format, password min 8 chars, name required) to SignUpForm
- [ ] T022 [US1] Create signup page in `frontend/src/app/(auth)/signup/page.tsx`
- [ ] T023 [US1] Create `useRegister` mutation in `frontend/src/lib/api/auth.ts`
- [ ] T024 [US1] Integrate SignUpForm with useRegister, redirect to /tasks on success
- [ ] T025 [US1] Display server validation errors (EMAIL_EXISTS) in SignUpForm

**Checkpoint**: User Story 1 complete - new users can register

---

## Phase 4: User Story 2 - Existing User Sign In (Priority: P1) 🎯 MVP

**Goal**: Registered users can sign in with email and password

**Independent Test**: Sign in with valid credentials, verify redirect to dashboard; sign in with invalid credentials, verify generic error

### Implementation for User Story 2

- [ ] T026 [US2] Add login method to AuthService in `backend/src/services/auth_service.py` (verify password, generate tokens)
- [ ] T027 [US2] Implement POST `/auth/login` endpoint in `backend/src/api/v1/auth.py` with rate limiting decorator
- [ ] T028 [US2] Return generic "Invalid email or password" for all auth failures in login endpoint
- [ ] T029 [P] [US2] Create SignInForm component in `frontend/src/components/auth/SignInForm.tsx` with React Hook Form
- [ ] T030 [US2] Create signin page in `frontend/src/app/(auth)/signin/page.tsx`
- [ ] T031 [US2] Create `useLogin` mutation in `frontend/src/lib/api/auth.ts`
- [ ] T032 [US2] Integrate SignInForm with useLogin, redirect to /tasks on success
- [ ] T033 [US2] Display rate limit error (429) with retry countdown in SignInForm
- [ ] T034 [US2] Redirect already-authenticated users from /signin to /tasks

**Checkpoint**: User Story 2 complete - users can sign in

---

## Phase 5: User Story 3 - User Sign Out (Priority: P1) 🎯 MVP

**Goal**: Signed-in users can log out to end their session

**Independent Test**: Click sign out, verify cookies cleared and redirected to signin; try to access /tasks, verify redirect

### Implementation for User Story 3

- [ ] T035 [US3] Implement POST `/auth/logout` endpoint in `backend/src/api/v1/auth.py` that clears cookies
- [ ] T036 [US3] Create `useLogout` mutation in `frontend/src/lib/api/auth.ts`
- [ ] T037 [US3] Add sign out button to dashboard layout in `frontend/src/app/(dashboard)/layout.tsx`
- [ ] T038 [US3] Clear auth context state on logout in `frontend/src/lib/auth/context.tsx`
- [ ] T039 [US3] Redirect to /signin after successful logout

**Checkpoint**: User Story 3 complete - users can sign out

---

## Phase 6: User Story 4 - Protected Route Access (Priority: P1) 🎯 MVP

**Goal**: Only authenticated users can access protected pages

**Independent Test**: Try to access /tasks without auth, verify redirect to /signin; sign in, verify redirect back to /tasks

### Implementation for User Story 4

- [ ] T040 [US4] Implement GET `/auth/me` endpoint in `backend/src/api/v1/auth.py` using get_current_user dependency
- [ ] T041 [US4] Create `useCurrentUser` query in `frontend/src/lib/api/auth.ts`
- [ ] T042 [P] [US4] Create AuthGuard component in `frontend/src/components/auth/AuthGuard.tsx`
- [ ] T043 [US4] Create Next.js middleware for route protection in `frontend/src/middleware.ts`
- [ ] T044 [US4] Configure middleware to protect /tasks/* routes, redirect to /signin
- [ ] T045 [US4] Store intended destination in URL param (?redirect=/tasks) for post-login redirect
- [ ] T046 [US4] Create protected dashboard layout in `frontend/src/app/(dashboard)/layout.tsx` with AuthGuard
- [ ] T047 [US4] Implement redirect to intended destination after successful login

**Checkpoint**: User Story 4 complete - protected routes enforced

---

## Phase 7: User Story 5 - Session Expiration (Priority: P2)

**Goal**: Sessions expire appropriately, with automatic refresh and eventual re-authentication

**Independent Test**: Wait for access token expiry, verify auto-refresh; wait for refresh token expiry, verify redirect to signin

### Implementation for User Story 5

- [ ] T048 [US5] Implement POST `/auth/refresh` endpoint in `backend/src/api/v1/auth.py`
- [ ] T049 [US5] Create `useRefreshToken` mutation in `frontend/src/lib/api/auth.ts`
- [ ] T050 [US5] Add token refresh interceptor to API client in `frontend/src/lib/api/client.ts`
- [ ] T051 [US5] Handle 401 responses by attempting refresh, then redirecting to signin on failure
- [ ] T052 [US5] Display "Session expired" message on forced logout in `frontend/src/app/(auth)/signin/page.tsx`
- [ ] T053 [US5] Clear auth state and redirect when refresh fails in `frontend/src/lib/auth/context.tsx`

**Checkpoint**: User Story 5 complete - session management working

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Security hardening and improvements that affect multiple user stories

- [ ] T054 [P] Add structured logging for auth events (login, logout, register, failed attempts) in `backend/src/services/auth_service.py`
- [ ] T055 [P] Create auth layout with centered forms in `frontend/src/app/(auth)/layout.tsx`
- [ ] T056 [P] Add loading states to SignInForm and SignUpForm components
- [ ] T057 [P] Add link between signin and signup pages ("Don't have an account?" / "Already have an account?")
- [ ] T058 Ensure all error responses follow Error schema from `contracts/auth-api.yaml`
- [ ] T059 [P] Add API route registration in `backend/src/api/v1/__init__.py` for auth router
- [ ] T060 Run quickstart.md validation scenarios
- [ ] T061 [P] Verify security checklist from plan.md (bcrypt cost 12, httpOnly cookies, generic errors, rate limiting)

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
| US1: Registration | P1 | Phase 2 | None |
| US2: Sign In | P1 | Phase 2 | US1 (needs registered users) |
| US3: Sign Out | P1 | Phase 2 | US2 (needs signed-in users) |
| US4: Protected Routes | P1 | Phase 2 | US2 (auth state check) |
| US5: Session Expiration | P2 | Phase 2 | US2, US4 (token refresh) |

### Within Each User Story

1. Backend service method first
2. Backend API endpoint
3. Frontend API hooks/mutations
4. Frontend components
5. Integration and error handling

### Parallel Opportunities

**Setup Phase:**
```
T001 (backend dirs) can run with T002 (frontend dirs)
T003, T004, T005 can all run in parallel
```

**Foundational Phase:**
```
After T006 (User model), all schema tasks (T007, T008, T009) can run in parallel
T010, T011, T012 can run in parallel (security utilities)
T015, T016 can run in parallel (frontend setup)
```

**User Story Phases:**
```
Once Foundational is complete:
- US1, US2, US3, US4 can be worked in sequence (logical flow)
- Within each story, [P] marked tasks can run in parallel
```

---

## Parallel Example: Foundational Phase

```bash
# After T006 (User model) completes:
# Launch all schema tasks in parallel:
Task T007: "Create UserCreate schema with email normalization"
Task T008: "Create LoginRequest schema with email normalization"
Task T009: "Create UserRead and AuthResponse schemas"

# Launch security utilities in parallel:
Task T010: "Create password hashing utilities"
Task T011: "Create JWT token utilities"
Task T012: "Create cookie configuration constants"
```

---

## Implementation Strategy

### MVP First (User Stories 1-4)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: US1 - Registration
4. Complete Phase 4: US2 - Sign In
5. Complete Phase 5: US3 - Sign Out
6. Complete Phase 6: US4 - Protected Routes
7. **STOP and VALIDATE**: Test complete auth flow
8. Deploy/demo MVP

### Full Feature (Add P2 Story)

9. Complete Phase 7: US5 - Session Expiration
10. Complete Phase 8: Polish
11. Final validation

### Incremental Delivery

| Increment | Stories | Value Delivered |
|-----------|---------|-----------------|
| MVP | US1 + US2 + US3 + US4 | Complete auth flow |
| v1.1 | + US5 | Session management |

---

## Security Checklist (from plan.md)

Track these during implementation:

- [ ] Passwords hashed with bcrypt (cost 12+)
- [ ] JWT secret from environment variable
- [ ] HTTP-only, Secure, SameSite=Strict cookies
- [ ] Generic error messages (no email enumeration)
- [ ] Rate limiting on login endpoint (5/15min)
- [ ] HTTPS enforced in production
- [ ] No sensitive data in JWT payload
- [ ] Token validation on every protected request

---

## Summary

| Metric | Value |
|--------|-------|
| **Total Tasks** | 61 |
| **Setup Tasks** | 5 |
| **Foundational Tasks** | 11 |
| **US1 Tasks** | 9 |
| **US2 Tasks** | 9 |
| **US3 Tasks** | 5 |
| **US4 Tasks** | 8 |
| **US5 Tasks** | 6 |
| **Polish Tasks** | 8 |
| **Parallel Opportunities** | 22 tasks marked [P] |
| **MVP Scope** | US1 + US2 + US3 + US4 (31 tasks after foundation) |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Security is paramount - follow security checklist throughout
