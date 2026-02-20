# Agent Orchestration Workflow

**Project**: Todo App with i18n + Voice Commands
**Date**: 2026-02-09
**Total Agents**: 5
**Estimated Phases**: 6

---

## Overview of Agents

| # | Agent | Skill | Purpose | Bonus Points |
|---|-------|-------|---------|--------------|
| 1 | Next.js Setup Agent | nextjs-setup-skill | Initialize frontend project | - |
| 2 | UI Components Agent | ui-components-skill | Build React components | - |
| 3 | Auth Integration Agent | auth-integration-skill | Implement authentication | - |
| 4 | i18n Voice Agent | i18n-voice-skill | Add Urdu + voice commands | +300 |
| 5 | MCP Manager Agent | mcp-manager-skill | Manage documentation servers | - |

---

## Phase Dependency Graph

```
Phase 0: MCP Setup
    │
    ▼
Phase 1: Project Initialization
    │
    ├──────────────────┐
    ▼                  ▼
Phase 2: Backend    Phase 3: Frontend UI
    │                  │
    └────────┬─────────┘
             ▼
      Phase 4: Auth Integration
             │
             ▼
      Phase 5: i18n + Voice (Bonus)
             │
             ▼
      Phase 6: Final Verification
```

---

## Phase 0: MCP Setup (Utility)

**Agent**: `5-mcp-manager-agent`
**Duration**: Setup phase
**Dependencies**: None (run first)

### Instructions

1. **Load the MCP Manager Agent**
   ```
   Load agent config: agents/5-mcp-manager-agent.json
   ```

2. **Verify Prerequisites**
   ```bash
   node --version  # Requires 18+
   npm --version   # Requires 9+
   ```

3. **Setup All MCPs**
   ```bash
   ./skills/mcp-manager/scripts/setup-all-mcps.sh
   ```

4. **Test Connectivity**
   ```bash
   ./skills/mcp-manager/scripts/connect-mcp.sh nextjs --test
   ./skills/mcp-manager/scripts/connect-mcp.sh fastapi --test
   ./skills/mcp-manager/scripts/connect-mcp.sh better-auth --test
   ```

### Expected Outputs

- [ ] All 8 MCPs verified accessible
- [ ] Agent configs validated
- [ ] Registry loaded

### Success Criteria

| Criteria | Verification |
|----------|--------------|
| Node.js 18+ installed | `node --version` returns v18+ |
| All MCPs respond | All `--test` commands pass |
| Agent configs exist | 5 JSON files in `agents/` |

---

## Phase 1: Project Initialization

**Agent**: `1-nextjs-setup-agent`
**Duration**: First implementation phase
**Dependencies**: Phase 0 complete

### Instructions

1. **Load the Next.js Setup Agent**
   ```
   Load agent config: agents/1-nextjs-setup-agent.json
   Read skill: skills/nextjs-setup-skill/SKILL.md
   ```

2. **Gather Requirements**
   - Project path: `./frontend`
   - Project name: `todo-app`
   - API URL: `http://localhost:8000/api/v1`

3. **Execute Setup**
   ```bash
   cd skills/nextjs-setup-skill
   ./scripts/init-nextjs.sh ./frontend todo-app
   ./scripts/setup-env.sh ./frontend
   ```

4. **Create API Client**
   - Write `frontend/src/lib/api.ts` per skill instructions

5. **Verify Installation**
   ```bash
   cd frontend
   npm run dev
   # Open http://localhost:3000
   ```

### Expected Outputs

- [ ] `frontend/` directory created
- [ ] Next.js 16 with App Router configured
- [ ] TypeScript + Tailwind CSS setup
- [ ] `.env.local` with API URL
- [ ] `src/lib/api.ts` ready

### Success Criteria

| Criteria | Verification |
|----------|--------------|
| Dev server starts | `npm run dev` succeeds |
| Page renders | localhost:3000 shows content |
| No TS errors | Build completes without errors |
| Tailwind works | Utility classes apply |

---

## Phase 2: Backend Setup (Manual/Parallel)

**Agent**: None (use specs directly)
**Duration**: Can run parallel with Phase 3
**Dependencies**: Phase 0 complete

### Instructions

1. **Follow Spec Artifacts**
   ```
   Read: specs/002-task-crud/quickstart.md
   Read: specs/003-user-auth/quickstart.md
   ```

2. **Initialize Backend**
   ```bash
   mkdir -p backend/src/{api,models,core}
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install fastapi uvicorn sqlmodel python-jose bcrypt
   ```

3. **Create Models** (from specs)
   - `backend/src/models/user.py`
   - `backend/src/models/task.py`

4. **Create API Routes** (from specs)
   - `backend/src/api/v1/tasks.py`
   - `backend/src/api/v1/auth.py`

5. **Verify Backend**
   ```bash
   uvicorn src.main:app --reload
   # Open http://localhost:8000/docs
   ```

### Expected Outputs

- [ ] `backend/` directory created
- [ ] FastAPI app running
- [ ] Task CRUD endpoints working
- [ ] Auth endpoints ready (for Phase 4)

### Success Criteria

| Criteria | Verification |
|----------|--------------|
| API starts | `uvicorn` runs without errors |
| Docs render | /docs shows OpenAPI UI |
| CRUD works | Can create/read tasks via API |

---

## Phase 3: Frontend UI Components

**Agent**: `2-ui-components-agent`
**Duration**: Can run parallel with Phase 2
**Dependencies**: Phase 1 complete

### Instructions

1. **Load the UI Components Agent**
   ```
   Load agent config: agents/2-ui-components-agent.json
   Read skill: skills/ui-components/SKILL.md
   ```

2. **Setup UI Libraries**
   ```bash
   cd frontend
   ./skills/ui-components/scripts/setup-ui-libraries.sh
   ```

3. **Create Task Components**
   - `TaskCard` - displays single task
   - `TaskForm` - add/edit task
   - `TaskList` - task container
   - `TaskFilters` - filter/sort

4. **Create Layout Components**
   - `Header` - top navigation
   - `PageLayout` - page wrapper
   - `Container` - content wrapper

5. **Add Animations**
   - Entry/exit animations for tasks
   - Loading states

### Expected Outputs

- [ ] shadcn/ui configured
- [ ] Framer Motion installed
- [ ] Task management components created
- [ ] Layout components created
- [ ] Dark mode support

### Success Criteria

| Criteria | Verification |
|----------|--------------|
| Components render | Visual inspection |
| Animations work | Smooth transitions |
| Dark mode works | Theme toggle functions |
| Types defined | No TS errors |

---

## Phase 4: Authentication Integration

**Agent**: `3-auth-integration-agent`
**Duration**: After Phases 2 & 3 complete
**Dependencies**: Backend + Frontend ready

### Instructions

1. **Load the Auth Integration Agent**
   ```
   Load agent config: agents/3-auth-integration-agent.json
   Read skill: skills/auth-integration/SKILL.md
   ```

2. **Setup Better Auth (Frontend)**
   ```bash
   cd frontend
   ./skills/auth-integration/scripts/setup-better-auth.sh
   ```

3. **Configure JWT (Backend)**
   - Create `backend/src/core/jwt.py`
   - Create `backend/src/core/auth.py`
   - Add middleware to FastAPI

4. **Create Auth Routes**
   ```bash
   ./skills/auth-integration/scripts/generate-auth-routes.sh
   ```

5. **Create Auth Components**
   - `AuthForm` - signin/signup
   - `AuthProvider` - context wrapper
   - `ProtectedRoute` - route guard

6. **Implement Middleware**
   - `frontend/src/middleware.ts`
   - Protected route logic

### Expected Outputs

- [ ] Better Auth client configured
- [ ] JWT middleware on backend
- [ ] Auth forms (signin/signup)
- [ ] Protected routes working
- [ ] httpOnly cookie storage

### Success Criteria

| Criteria | Verification |
|----------|--------------|
| Can signup | New user created in DB |
| Can signin | JWT token issued |
| Protected routes | Redirects unauthenticated |
| Token refresh | Works after 15 min |
| Signout clears | Cookies removed |

---

## Phase 5: i18n + Voice Commands (BONUS: +300 points)

**Agent**: `4-i18n-voice-agent`
**Duration**: After Phase 4 complete
**Dependencies**: Full app working

### Instructions

1. **Load the i18n Voice Agent**
   ```
   Load agent config: agents/4-i18n-voice-agent.json
   Read skill: skills/i18n-voice-skill/SKILL.md
   ```

2. **Setup i18n**
   ```bash
   cd frontend
   ./skills/i18n-voice-skill/scripts/setup-i18n.sh
   ```

3. **Create Translations**
   ```bash
   ./skills/i18n-voice-skill/scripts/generate-translations.sh
   ```
   - Create `public/locales/en/common.json`
   - Create `public/locales/ur/common.json`

4. **Implement RTL Layout**
   - Create `RTLProvider.tsx`
   - Add CSS logical properties
   - Load Noto Nastaliq Urdu font

5. **Setup Voice Recognition**
   ```bash
   ./skills/i18n-voice-skill/scripts/setup-voice.sh
   ```
   - Create `VoiceInputButton.tsx`
   - Create voice command parser
   - Handle browser compatibility

6. **Create Language Switcher**
   - `LanguageSwitcher.tsx`
   - Language preference persistence
   - Sync to backend for authenticated users

### Expected Outputs

- [ ] next-i18next configured
- [ ] English + Urdu translations (+100 points)
- [ ] RTL layout working
- [ ] Voice input component (+200 points)
- [ ] Voice commands functional
- [ ] Language persistence

### Success Criteria

| Criteria | Verification |
|----------|--------------|
| Language switches | UI updates to Urdu |
| RTL layout | Text right-aligned |
| Urdu font | Nastaliq renders correctly |
| Voice records | Microphone captures audio |
| Commands work | "add task" creates task |
| Persistence | Preference survives reload |

### Bonus Point Breakdown

| Feature | Points | Requirements |
|---------|--------|--------------|
| Urdu Support | +100 | Complete translations, RTL, font |
| Voice Commands | +200 | Web Speech API, command parsing |
| **Total** | **+300** | Both features working |

---

## Phase 6: Final Verification

**Agent**: None (manual testing)
**Duration**: Final phase
**Dependencies**: All phases complete

### Full Integration Checklist

#### Core Functionality
- [ ] Can create account (signup)
- [ ] Can login (signin)
- [ ] Can create tasks
- [ ] Can update tasks
- [ ] Can delete tasks
- [ ] Can toggle task complete
- [ ] Tasks persist across sessions
- [ ] User isolation works (only see own tasks)

#### i18n (Bonus)
- [ ] Language switcher visible
- [ ] English mode works
- [ ] Urdu mode works
- [ ] RTL layout applies
- [ ] Urdu font renders
- [ ] Preference persists

#### Voice (Bonus)
- [ ] Voice button visible
- [ ] Microphone permission works
- [ ] Speech recognized
- [ ] Commands executed
- [ ] Works in both languages
- [ ] Error handling graceful

### Final Success Criteria

| Category | Requirement | Status |
|----------|-------------|--------|
| Core App | CRUD + Auth working | Required |
| Urdu i18n | Complete RTL support | +100 pts |
| Voice | Commands in both languages | +200 pts |
| **Total Bonus** | | **+300 pts** |

---

## Quick Reference: Which Agent When

| Task | Agent |
|------|-------|
| "Setup Next.js project" | 1-nextjs-setup-agent |
| "Create a component" | 2-ui-components-agent |
| "Add authentication" | 3-auth-integration-agent |
| "Add Urdu language" | 4-i18n-voice-agent |
| "Add voice commands" | 4-i18n-voice-agent |
| "Configure MCPs" | 5-mcp-manager-agent |
| "Setup documentation" | 5-mcp-manager-agent |

---

## Troubleshooting

### Phase 1 Issues
- **Port 3000 in use**: `lsof -ti:3000 | xargs kill`
- **Module not found**: Check `tsconfig.json` paths

### Phase 2 Issues
- **DB connection fails**: Check Neon connection string
- **Import errors**: Verify Python path

### Phase 4 Issues
- **JWT invalid**: Check secret key in env
- **Cookie not set**: Verify httpOnly settings

### Phase 5 Issues
- **Hydration mismatch**: Check SSR-safe language detection
- **Speech not working**: Test in Chrome first
- **Urdu font missing**: Verify Google Fonts load

---

## Agent Loading Template

For each phase, use this template:

```
1. Load agent: agents/<agent-number>-<agent-name>.json
2. Read skill: skills/<skill-name>/SKILL.md
3. Read references: skills/<skill-name>/references/*.md
4. Execute scripts: skills/<skill-name>/scripts/*.sh
5. Verify outputs against checklist
6. Mark phase complete
```
