# Todo Full-Stack Application - Phase II

A modern, full-stack todo application with voice commands, Urdu language support, and dark theme. Built using Spec-Driven Development with Claude Code and Spec-Kit Plus.

## Features

### Core Features (150 points)
- **Task Management (CRUD)**
  - Create new tasks with title and description
  - View all tasks with status indicators
  - Update task details and completion status
  - Delete tasks with confirmation
  - Mark tasks as complete/incomplete

- **User Authentication**
  - Secure user signup with email validation
  - User signin with JWT-based sessions
  - Protected routes and API endpoints
  - Persistent login sessions

### Bonus Features (+500 points)

#### Urdu Language Support (+100 points)
- Full RTL (Right-to-Left) layout support
- Complete UI translation to Urdu
- Noto Nastaliq Urdu font integration
- Language toggle with preference persistence
- Seamless switching between English and Urdu

#### Voice Commands (+200 points)
- Hands-free task management
- Support for both English and Urdu commands
- Real-time speech recognition
- Visual feedback during voice input
- Natural language processing for commands

#### Dark Theme
- System preference detection
- Manual toggle option
- Smooth theme transitions
- Consistent styling across all components

## Points Breakdown

| Feature | Points |
|---------|--------|
| Basic Todo CRUD | 50 |
| User Authentication | 100 |
| Urdu Language Support | +100 |
| Voice Commands | +200 |
| Dark Theme | +50 |
| UI/UX Polish | +50 |
| Code Quality | +100 |
| **Total** | **650** |

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form
- **i18n**: next-i18next, react-i18next
- **Voice**: Web Speech API
- **Auth Client**: Better Auth

### Backend
- **Framework**: FastAPI
- **ORM**: SQLModel
- **Database**: Neon Serverless PostgreSQL
- **Authentication**: Better Auth JWT
- **Language**: Python 3.13+

### Development Tools
- Claude Code with Spec-Kit Plus
- UV (Python package manager)
- Git & GitHub

## Project Structure

```
hackathon-todo-phase2/
├── frontend/                 # Next.js application
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/      # React components
│   │   │   ├── todo/        # Todo-related components
│   │   │   ├── auth/        # Authentication components
│   │   │   ├── voice/       # Voice command components
│   │   │   └── ui/          # Shared UI components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utilities and API client
│   │   ├── types/           # TypeScript definitions
│   │   └── i18n/            # Internationalization config
│   ├── public/
│   │   └── locales/         # Translation files (en, ur)
│   └── package.json
│
├── backend/                  # FastAPI application
│   ├── src/
│   │   ├── api/             # API route handlers
│   │   │   └── routes/      # Endpoint definitions
│   │   ├── core/            # Core configuration
│   │   ├── models/          # SQLModel definitions
│   │   ├── services/        # Business logic
│   │   └── middleware/      # Custom middleware
│   ├── requirements.txt
│   └── run.py
│
├── specs/                    # Feature specifications
│   ├── 001-system-architecture/
│   ├── 002-task-crud/
│   ├── 003-user-auth/
│   ├── 004-i18n-urdu/
│   └── 005-voice-commands/
│
├── history/                  # Prompt History Records
├── skills/                   # Reusable AI skills
├── .specify/                 # Spec-Kit Plus config
└── .claude/                  # Claude Code settings
```

## Setup Instructions

### Prerequisites
- Node.js 22+ (with npm)
- Python 3.13+
- UV package manager (recommended) or pip
- Git
- Neon PostgreSQL account (free tier available)

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/macOS:
source venv/bin/activate
# On Windows:
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables (see below)
cp .env.example .env
# Edit .env with your credentials

# Run the development server
python run.py
# or
uvicorn src.main:app --reload --port 8000
```

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your settings

# Run the development server
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## Environment Variables

### Backend (`backend/.env`)

```env
# Database
DATABASE_URL=postgresql://user:password@host/database?sslmode=require

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
FRONTEND_URL=http://localhost:3000

# Environment
ENVIRONMENT=development
DEBUG=true
```

### Frontend (`frontend/.env.local`)

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# App Configuration
NEXT_PUBLIC_APP_NAME=Todo App
```

## Voice Commands

The application supports voice commands in both English and Urdu. Click the microphone button to activate voice input.

### English Commands

| Command | Action |
|---------|--------|
| "Add task [task name]" | Creates a new task |
| "Create task [task name]" | Creates a new task |
| "New task [task name]" | Creates a new task |
| "Delete task [task name]" | Deletes the specified task |
| "Remove task [task name]" | Deletes the specified task |
| "Complete task [task name]" | Marks task as complete |
| "Finish task [task name]" | Marks task as complete |
| "Mark [task name] as done" | Marks task as complete |
| "Show all tasks" | Displays all tasks |
| "List tasks" | Displays all tasks |

### Urdu Commands (اردو کمانڈز)

| Command | Action |
|---------|--------|
| "نیا کام [task name]" | Creates a new task |
| "کام شامل کریں [task name]" | Creates a new task |
| "کام مکمل کریں [task name]" | Marks task as complete |
| "کام حذف کریں [task name]" | Deletes the specified task |
| "تمام کام دکھائیں" | Displays all tasks |

## Screenshots

<!-- Add screenshots here -->

### Light Theme
*Coming soon*

### Dark Theme
*Coming soon*

### Urdu Interface
*Coming soon*

### Voice Commands
*Coming soon*

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Tasks
- `GET /api/tasks` - List all tasks
- `POST /api/tasks` - Create a task
- `GET /api/tasks/{id}` - Get task by ID
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task
- `PATCH /api/tasks/{id}/complete` - Toggle completion

### Preferences
- `GET /api/preferences` - Get user preferences
- `PUT /api/preferences` - Update preferences

## Development Approach

This project follows **Spec-Driven Development (SDD)**:

1. **Specify** - Write detailed specifications in `/specs`
2. **Plan** - Generate implementation plan with Claude Code
3. **Task** - Break down into testable tasks
4. **Implement** - Build features via Claude Code
5. **Test** - Validate against acceptance criteria
6. **Document** - Maintain PHRs and ADRs

## Bonus Features Highlight

### Urdu Language Support
Full internationalization with RTL support, making the app accessible to Urdu-speaking users. The implementation includes:
- Complete UI translation
- RTL layout adjustments
- Cultural number formatting
- Noto Nastaliq Urdu typography

### Voice Commands
Hands-free task management using the Web Speech API:
- Browser-native speech recognition
- Support for multiple languages
- Natural language command parsing
- Visual feedback with waveform animation
- Graceful fallback for unsupported browsers

## Browser Support

| Browser | Voice Commands | Full Features |
|---------|---------------|---------------|
| Chrome 90+ | Yes | Yes |
| Edge 90+ | Yes | Yes |
| Safari 14+ | Yes | Yes |
| Firefox 90+ | Limited | Yes |

## Author

- **Name**: Aasia Bibi
- **GitHub**: [@aasiasattar](https://github.com/aasiasattar)
- **Email**: aasiasattar76@gmail.com

## License

This project is part of PIAIC/GIAIC Hackathon Phase II.

---

Built with Spec-Driven Development using Claude Code and Spec-Kit Plus
