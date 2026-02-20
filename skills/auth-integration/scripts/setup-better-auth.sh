#!/usr/bin/env bash
#
# setup-better-auth.sh - Install and configure Better Auth for Next.js + FastAPI
#
# Usage: ./setup-better-auth.sh [--frontend-only] [--backend-only] [--dry-run]

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Flags
FRONTEND_ONLY=false
BACKEND_ONLY=false
DRY_RUN=false

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --frontend-only)
            FRONTEND_ONLY=true
            shift
            ;;
        --backend-only)
            BACKEND_ONLY=true
            shift
            ;;
        --dry-run)
            DRY_RUN=true
            shift
            ;;
        -h|--help)
            echo "Usage: $0 [options]"
            echo ""
            echo "Install and configure Better Auth for Next.js frontend and FastAPI backend."
            echo ""
            echo "Options:"
            echo "  --frontend-only  Only setup frontend (Next.js)"
            echo "  --backend-only   Only setup backend (FastAPI)"
            echo "  --dry-run        Show what would be done without executing"
            echo "  -h, --help       Show this help message"
            exit 0
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            exit 1
            ;;
    esac
done

log() {
    echo -e "${BLUE}[Auth Setup]${NC} $1"
}

success() {
    echo -e "${GREEN}✓${NC} $1"
}

warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

error() {
    echo -e "${RED}✗${NC} $1"
}

run_cmd() {
    if [[ "$DRY_RUN" == "true" ]]; then
        echo -e "  ${CYAN}[DRY RUN]${NC} $1"
    else
        eval "$1"
    fi
}

# Setup Frontend (Next.js)
setup_frontend() {
    log "Setting up Better Auth for Next.js..."

    # Check for package.json
    if [[ ! -f "package.json" ]]; then
        error "No package.json found. Run this from your Next.js project root."
        return 1
    fi

    # Install dependencies
    log "Installing frontend dependencies..."
    run_cmd "npm install better-auth @better-auth/client jose"

    success "Frontend dependencies installed"

    # Create directories
    log "Creating directories..."
    run_cmd "mkdir -p lib components/providers components/auth hooks"

    # Create auth client
    if [[ "$DRY_RUN" != "true" ]]; then
        log "Creating auth client..."
        cat > lib/auth-client.ts << 'EOF'
import { createAuthClient } from "@better-auth/client";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  credentials: "include",
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  getSession,
} = authClient;
EOF
        success "Created lib/auth-client.ts"
    fi

    # Create env template
    if [[ "$DRY_RUN" != "true" && ! -f ".env.local" ]]; then
        log "Creating .env.local template..."
        cat > .env.local.example << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:8000
BETTER_AUTH_SECRET=your-secret-key-min-32-characters
BETTER_AUTH_URL=http://localhost:3000
EOF
        success "Created .env.local.example"
        warn "Copy .env.local.example to .env.local and update values"
    fi

    success "Frontend setup complete"
}

# Setup Backend (FastAPI)
setup_backend() {
    log "Setting up JWT auth for FastAPI..."

    # Check for requirements.txt or pyproject.toml
    if [[ ! -f "requirements.txt" && ! -f "pyproject.toml" ]]; then
        warn "No requirements.txt or pyproject.toml found"
    fi

    # Install dependencies
    log "Installing backend dependencies..."
    run_cmd "pip install pyjwt[crypto] python-dotenv passlib[bcrypt] python-multipart"

    success "Backend dependencies installed"

    # Create directories
    log "Creating directories..."
    run_cmd "mkdir -p core middleware dependencies routers models"

    # Create security module
    if [[ "$DRY_RUN" != "true" ]]; then
        log "Creating security module..."
        cat > core/security.py << 'EOF'
import os
from datetime import datetime, timedelta
from typing import Optional, Any
import jwt
from passlib.context import CryptContext
from dotenv import load_dotenv

load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET", "change-me-in-production-min-32-chars")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(user_id: str, email: str, expires_delta: Optional[timedelta] = None) -> str:
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    payload = {
        "sub": user_id,
        "email": email,
        "exp": expire,
        "iat": datetime.utcnow(),
        "type": "access"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    payload = {
        "sub": user_id,
        "exp": expire,
        "iat": datetime.utcnow(),
        "type": "refresh"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_token(token: str) -> dict[str, Any]:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise ValueError("Token has expired")
    except jwt.InvalidTokenError:
        raise ValueError("Invalid token")
EOF
        success "Created core/security.py"

        # Create auth middleware
        log "Creating auth middleware..."
        cat > middleware/auth.py << 'EOF'
from typing import Optional
from fastapi import Request, HTTPException, status
from core.security import decode_token


async def get_current_user_id(request: Request) -> Optional[str]:
    """Extract user_id from JWT token."""
    auth_header = request.headers.get("Authorization")

    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
    else:
        token = request.cookies.get("auth-token")

    if not token:
        return None

    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            return None
        return payload.get("sub")
    except ValueError:
        return None


async def require_auth(request: Request) -> str:
    """Require authentication."""
    user_id = await get_current_user_id(request)

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user_id
EOF
        success "Created middleware/auth.py"

        # Create env template
        log "Creating .env template..."
        cat > .env.example << 'EOF'
JWT_SECRET=your-super-secret-key-at-least-32-characters
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
DATABASE_URL=postgresql://user:pass@localhost:5432/db
EOF
        success "Created .env.example"
        warn "Copy .env.example to .env and update values"
    fi

    success "Backend setup complete"
}

# Generate secret
generate_secret() {
    log "Generating secure secret..."
    if command -v python3 &> /dev/null; then
        SECRET=$(python3 -c "import secrets; print(secrets.token_urlsafe(32))")
        echo ""
        echo -e "${CYAN}Generated JWT Secret:${NC}"
        echo "$SECRET"
        echo ""
        echo "Add this to your .env files"
    else
        warn "Python3 not found, cannot generate secret"
        echo "Run: openssl rand -base64 32"
    fi
}

# Main
main() {
    echo ""
    echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║     Better Auth Setup                      ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
    echo ""

    if [[ "$DRY_RUN" == "true" ]]; then
        warn "Running in DRY RUN mode - no changes will be made"
        echo ""
    fi

    if [[ "$BACKEND_ONLY" != "true" ]]; then
        setup_frontend
        echo ""
    fi

    if [[ "$FRONTEND_ONLY" != "true" ]]; then
        setup_backend
        echo ""
    fi

    generate_secret
    echo ""

    log "Setup complete!"
    echo ""
    echo "Next steps:"
    echo "  1. Copy .env.example files and update values"
    echo "  2. Add AuthProvider to your root layout"
    echo "  3. Create auth routes (run generate-auth-routes.sh)"
    echo "  4. Protect routes with middleware"
    echo ""
}

main "$@"
