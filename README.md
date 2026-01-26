# Hackathon Phase II - Todo Full-Stack Application

## Project Overview
Full-stack web application built using Spec-Driven Development approach with Claude Code and Spec-Kit Plus.

## Technology Stack

### Frontend
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- Better Auth (Client)

### Backend
- FastAPI
- SQLModel
- Neon Serverless PostgreSQL
- Better Auth JWT

### Development Tools
- Claude Code
- Spec-Kit Plus
- UV (Python package manager)
- Git & GitHub

## Project Structure
```
hackathon-todo-phase2/
├── .spec-kit/          # Spec-Kit configuration
├── specs/              # Specifications
│   ├── features/       # Feature specs
│   ├── api/           # API specs
│   ├── database/      # Database specs
│   └── ui/            # UI specs
├── skills/            # Reusable AI skills
├── frontend/          # Next.js application
├── backend/           # FastAPI application
└── .claude/           # Claude Code commands
```

## Features

### Basic Level (Phase II)
- ✅ Add Task
- ✅ View Tasks
- ✅ Update Task
- ✅ Delete Task
- ✅ Mark as Complete

### Authentication
- ✅ User Signup
- ✅ User Signin
- ✅ JWT Protection

### Bonus Features
- 🎯 Reusable Intelligence (Skills) - +200 points
- 🎯 Cloud-Native Blueprints - +200 points
- 🎯 Urdu Language Support - +100 points
- 🎯 Voice Commands - +200 points

## Development Approach

This project follows **Spec-Driven Development**:

1. Write specification in `/specs`
2. Generate plan using Claude Code
3. Break into tasks
4. Implement via Claude Code
5. Test and iterate

## Setup Instructions

### Prerequisites
- WSL2 Ubuntu (Windows users)
- Python 3.13+
- Node.js 22+
- UV package manager
- Git

### Installation
```bash
# Clone repository
git clone <your-repo-url>
cd hackathon-todo-phase2

# Backend setup
cd backend
uv venv
source .venv/bin/activate
uv pip install -r requirements.txt

# Frontend setup
cd ../frontend
npm install

# Run development servers
# Backend: uvicorn main:app --reload
# Frontend: npm run dev
```

## Submission Details

- **Phase**: Phase II
- **Points**: 150 (base) + 700 (bonus) = 850 total

## Author

- **Name**: Aasia Bibi
- **GitHub**: aasiasattar
- **Email**: aasiasattar76@gmail.com

## License

This project is part of PIAIC/GIAIC Hackathon II.