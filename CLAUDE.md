# Hackathon Todo Phase II - Claude Code Instructions

## Project Type
Full-stack web application using Spec-Driven Development with monorepo structure.

## How Claude Code Should Work

### 1. Always Read Specs First
Before implementing anything:
- Check `/specs/features/` for WHAT to build
- Check `/specs/architecture.md` for HOW to build  
- Check `/specs/constitution.md` for WHY (principles)

### 2. Use Skills
Available skills in `/skills/`:
- `spec-driven-dev` - Specification workflow automation
- `fullstack-setup` - Monorepo initialization
- `auth-integration` - Better Auth setup
- `database-setup` - Neon DB + SQLModel integration
- `i18n-voice` - Multi-language + Voice commands

### 3. Follow Spec-Driven Development Workflow
```
Specify → Plan → Tasks → Implement
```

Never write code without a specification!

## Project Structure
```
hackathon-todo-phase2/
├── .spec-kit/          # Spec-Kit Plus configuration
├── specs/              # All specifications
│   ├── constitution.md # Project principles
│   ├── features/       # Feature specifications
│   ├── api/           # API endpoint specs
│   ├── database/      # Database schema specs
│   └── ui/            # UI component specs
├── skills/            # Reusable AI skills
├── frontend/          # Next.js 16 application
│   └── CLAUDE.md      # Frontend-specific instructions
├── backend/           # FastAPI application
│   └── CLAUDE.md      # Backend-specific instructions
└── .claude/           # Claude Code commands
```

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Library**: shadcn/ui
- **Auth**: Better Auth (client)
- **i18n**: next-i18next
- **Voice**: Web Speech API

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.13+
- **ORM**: SQLModel
- **Database**: Neon Serverless PostgreSQL
- **Auth**: Better Auth JWT
- **Package Manager**: UV

### Development
- **AI Tools**: Claude Code, Spec-Kit Plus
- **Version Control**: Git + GitHub

## Development Commands

### Backend
```bash
cd backend
uv venv
source .venv/bin/activate
uv pip install fastapi sqlmodel
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Key Principles

1. **Spec-Driven**: All code must be generated from specifications
2. **No Manual Coding**: Use Claude Code for implementation
3. **Monorepo**: Keep frontend and backend in single repository
4. **User Isolation**: Each user only sees their own tasks
5. **JWT Security**: All API endpoints must be protected

## Phase II Requirements

### Basic Features (Required)
- [ ] Add Task
- [ ] View Tasks
- [ ] Update Task
- [ ] Delete Task
- [ ] Mark Complete

### Authentication (Required)
- [ ] User Signup
- [ ] User Signin
- [ ] JWT Protection
- [ ] User-specific data

### Bonus Features (Optional)
- [ ] Reusable Intelligence (Skills) - +200 points
- [ ] Cloud-Native Blueprints - +200 points
- [ ] Urdu Language Support - +100 points
- [ ] Voice Commands - +200 points

## Navigation Guide

- For frontend work → Read `/frontend/CLAUDE.md`
- For backend work → Read `/backend/CLAUDE.md`
- For specifications → Check `/specs/`
- For skills → Check `/skills/`

## Important Notes

- This is Phase II of a 5-phase project
- Focus on Basic Level features first
- Bonus features add significant points
- All work must use Spec-Driven Development approach

---

**Last Updated**: January 26, 2026
**Author**: Aasia Bibi