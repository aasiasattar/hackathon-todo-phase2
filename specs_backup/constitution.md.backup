# Project Constitution - Hackathon Todo Phase II

## Purpose
This document defines the foundational principles, constraints, and architectural decisions that govern the development of this project.

## Core Principles

### 1. Spec-Driven Development (SDD)
**WHY**: Ensures clarity, maintainability, and AI-assisted development.

**Rules:**
- All features must have a specification before implementation
- Specifications must be written in markdown
- Claude Code must generate code from specifications
- No manual coding allowed (except for spec writing)

### 2. User-Centric Design
**WHY**: Application exists to serve users effectively.

**Rules:**
- Each user only sees their own data
- User authentication is mandatory
- User experience must be intuitive
- Performance must be optimized

### 3. Security First
**WHY**: Protect user data and application integrity.

**Rules:**
- All passwords must be hashed
- JWT tokens for authentication
- No sensitive data in code
- Environment variables for secrets
- Input validation on all endpoints

### 4. Clean Architecture
**WHY**: Maintainable, scalable, testable code.

**Rules:**
- Separation of concerns (frontend/backend)
- Single responsibility principle
- DRY (Don't Repeat Yourself)
- Clear folder structure
- Meaningful naming conventions

## Technical Constraints

### Technology Stack
**MUST USE:**
- Frontend: Next.js 16+ (App Router)
- Backend: FastAPI
- Database: Neon Serverless PostgreSQL
- ORM: SQLModel
- Auth: Better Auth + JWT
- Package Manager: UV (Python)

**MUST NOT USE:**
- Class-based React components (use functional)
- Inline styles (use Tailwind CSS)
- Direct database queries (use SQLModel)
- Plain passwords (must hash)

### Code Quality Standards

#### Python (Backend)
- Follow PEP 8 style guide
- Type hints required
- Async/await for I/O operations
- Pydantic models for validation
- Error handling with try/except

#### TypeScript (Frontend)
- Strict TypeScript mode
- Functional components only
- React Hooks (no class components)
- Server components by default
- Client components when needed

### Performance Standards
- API response time: < 200ms
- Page load time: < 2 seconds
- Database queries: Optimized with indexes
- Images: Optimized and lazy-loaded

### Security Standards
- Passwords: bcrypt hashing
- JWT tokens: 7-day expiration
- HTTPS only in production
- CORS: Configured properly
- SQL injection: Prevented via ORM

## Architecture Decisions

### 1. Monorepo Structure
**Decision**: Use single repository for frontend and backend

**Rationale:**
- Easier for Claude Code to navigate
- Shared specifications
- Atomic commits across stack
- Simplified deployment

### 2. RESTful API Design
**Decision**: Use REST architecture for API

**Rationale:**
- Standard and well-understood
- Easy to document
- Works well with FastAPI
- Clear endpoint structure

**Pattern:**
```
GET    /api/{user_id}/tasks       - List tasks
POST   /api/{user_id}/tasks       - Create task
GET    /api/{user_id}/tasks/{id}  - Get task
PUT    /api/{user_id}/tasks/{id}  - Update task
DELETE /api/{user_id}/tasks/{id}  - Delete task
```

### 3. JWT Authentication
**Decision**: Use JWT tokens for stateless authentication

**Rationale:**
- Stateless (scalable)
- Works with Better Auth
- No session storage needed
- Easy to implement

### 4. Database Schema
**Decision**: User-task one-to-many relationship

**Rationale:**
- Clear data ownership
- Easy to query user-specific data
- Prevents data leaks
- Aligns with requirements

## Development Workflow

### Mandatory Steps
1. Write specification in `/specs`
2. Generate plan using Claude Code
3. Break plan into tasks
4. Implement using Claude Code
5. Test implementation
6. Update documentation

### Git Workflow
- Meaningful commit messages
- Commit after each feature
- Push regularly to GitHub
- No large commits (break down)

## Bonus Features Strategy

### Priority Order
1. **Reusable Intelligence** (+200) - Core to approach
2. **Voice Commands** (+200) - High impact
3. **Cloud Blueprints** (+200) - Future phases
4. **Urdu Support** (+100) - Accessibility

### Implementation Guidelines
- Each bonus feature must have its own spec
- Skills must be reusable across phases
- Voice commands must work offline (fallback)
- Urdu translation must be complete

## Error Handling Philosophy

### User-Facing Errors
- Clear, helpful messages
- Suggest solutions when possible
- No technical jargon
- Appropriate status codes

### Developer Errors
- Detailed error logs
- Stack traces in development
- Error codes for tracking
- Graceful degradation

## Testing Strategy

### Minimum Requirements
- All API endpoints must be testable
- Happy path tests required
- Error case tests required
- Manual testing documented

## Deployment Philosophy

### Phase II (Current)
- Frontend: Vercel
- Backend: Railway/Render
- Database: Neon (serverless)

### Future Phases
- Kubernetes deployment (Phase IV)
- Cloud deployment (Phase V)

## Success Criteria

### Must Have
✅ All 5 basic features working  
✅ User authentication functional  
✅ Data isolated per user  
✅ Deployed and accessible  
✅ Spec-driven development proven  

### Should Have
✅ All bonus features implemented  
✅ Clean, documented code  
✅ Professional UI/UX  
✅ Fast performance  

## Change Management

This constitution can be updated only when:
1. Hackathon requirements change
2. Technical constraints evolve
3. Better approach discovered

All changes must be documented with reasoning.

---

**Last Updated**: January 26, 2026  
**Version**: 1.0  
**Author**: Aasia Sattar