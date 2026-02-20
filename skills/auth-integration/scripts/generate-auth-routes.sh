#!/usr/bin/env bash
#
# generate-auth-routes.sh - Generate auth API routes for FastAPI
#
# Usage: ./generate-auth-routes.sh [--providers github,google] [--output <path>]

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Defaults
PROVIDERS=""
OUTPUT_DIR="routers"

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --providers)
            PROVIDERS="$2"
            shift 2
            ;;
        --output|-o)
            OUTPUT_DIR="$2"
            shift 2
            ;;
        -h|--help)
            echo "Usage: $0 [options]"
            echo ""
            echo "Generate auth API routes for FastAPI."
            echo ""
            echo "Options:"
            echo "  --providers LIST  Comma-separated OAuth providers (github,google)"
            echo "  --output PATH     Output directory (default: routers)"
            echo "  -h, --help        Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0                              # Basic email auth"
            echo "  $0 --providers github,google    # With OAuth providers"
            exit 0
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            exit 1
            ;;
    esac
done

log() {
    echo -e "${BLUE}[Auth Routes]${NC} $1"
}

success() {
    echo -e "${GREEN}✓${NC} $1"
}

echo ""
echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     Generate Auth Routes                   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
echo ""

# Create output directory
mkdir -p "$OUTPUT_DIR"

log "Generating auth router..."

cat > "$OUTPUT_DIR/auth.py" << 'EOF'
from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from sqlmodel import Session, select
from pydantic import BaseModel, EmailStr
from typing import Optional
import uuid

from core.database import get_session
from core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from models.user import User

router = APIRouter(prefix="/auth", tags=["auth"])


class SignUpRequest(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None


class SignInRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = 1800


class UserResponse(BaseModel):
    id: str
    email: str
    name: Optional[str]


def set_auth_cookies(response: Response, access_token: str, refresh_token: str):
    """Set httpOnly auth cookies."""
    response.set_cookie(
        key="auth-token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="lax",
        max_age=1800  # 30 minutes
    )
    response.set_cookie(
        key="refresh-token",
        value=refresh_token,
        httponly=True,
        secure=True,
        samesite="lax",
        max_age=604800  # 7 days
    )


@router.post("/signup", response_model=UserResponse)
async def signup(
    data: SignUpRequest,
    response: Response,
    session: Session = Depends(get_session)
):
    """Create a new user account."""
    # Check if user exists
    existing = session.exec(select(User).where(User.email == data.email)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Create user
    user = User(
        id=str(uuid.uuid4()),
        email=data.email,
        name=data.name,
        hashed_password=hash_password(data.password),
        provider="email"
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    # Set auth cookies
    access_token = create_access_token(user.id, user.email)
    refresh_token = create_refresh_token(user.id)
    set_auth_cookies(response, access_token, refresh_token)

    return UserResponse(id=user.id, email=user.email, name=user.name)


@router.post("/signin", response_model=TokenResponse)
async def signin(
    data: SignInRequest,
    response: Response,
    session: Session = Depends(get_session)
):
    """Sign in with email and password."""
    user = session.exec(select(User).where(User.email == data.email)).first()

    if not user or not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Create tokens
    access_token = create_access_token(user.id, user.email)
    refresh_token = create_refresh_token(user.id)
    set_auth_cookies(response, access_token, refresh_token)

    return TokenResponse(access_token=access_token)


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    request: Request,
    response: Response,
    session: Session = Depends(get_session)
):
    """Refresh access token."""
    refresh_token = request.cookies.get("refresh-token")

    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token missing"
        )

    try:
        payload = decode_token(refresh_token)

        if payload.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type"
            )

        user = session.get(User, payload["sub"])
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found"
            )

        # Create new tokens (rotation)
        new_access = create_access_token(user.id, user.email)
        new_refresh = create_refresh_token(user.id)
        set_auth_cookies(response, new_access, new_refresh)

        return TokenResponse(access_token=new_access)

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )


@router.post("/signout")
async def signout(response: Response):
    """Sign out and clear cookies."""
    response.delete_cookie("auth-token")
    response.delete_cookie("refresh-token")
    return {"message": "Signed out successfully"}


@router.get("/me", response_model=UserResponse)
async def get_me(
    request: Request,
    session: Session = Depends(get_session)
):
    """Get current user."""
    from middleware.auth import require_auth

    user_id = await require_auth(request)
    user = session.get(User, user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return UserResponse(id=user.id, email=user.email, name=user.name)
EOF

success "Created $OUTPUT_DIR/auth.py"

# Generate OAuth routes if providers specified
if [[ -n "$PROVIDERS" ]]; then
    log "OAuth providers requested: $PROVIDERS"
    log "Adding OAuth stubs..."

    cat >> "$OUTPUT_DIR/auth.py" << 'EOF'


# OAuth endpoints (stubs - implement with actual OAuth flow)
@router.get("/oauth/{provider}")
async def oauth_redirect(provider: str):
    """Redirect to OAuth provider."""
    # TODO: Implement OAuth redirect based on provider
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=f"OAuth with {provider} not yet implemented"
    )


@router.get("/oauth/{provider}/callback")
async def oauth_callback(
    provider: str,
    code: str,
    response: Response,
    session: Session = Depends(get_session)
):
    """Handle OAuth callback."""
    # TODO: Implement OAuth callback handling
    # 1. Exchange code for tokens
    # 2. Get user info from provider
    # 3. Create/update user in database
    # 4. Set auth cookies
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=f"OAuth callback for {provider} not yet implemented"
    )
EOF

    success "Added OAuth route stubs"
fi

# Create user model if it doesn't exist
if [[ ! -f "models/user.py" ]]; then
    log "Creating user model..."
    mkdir -p models

    cat > models/user.py << 'EOF'
from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field
from pydantic import EmailStr


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: Optional[str] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    name: Optional[str] = None
    image: Optional[str] = None
    hashed_password: Optional[str] = None
    provider: Optional[str] = None
    provider_id: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
EOF

    success "Created models/user.py"
fi

echo ""
log "Auth routes generated!"
echo ""
echo "Next steps:"
echo "  1. Add router to your FastAPI app:"
echo -e "     ${CYAN}from routers.auth import router as auth_router${NC}"
echo -e "     ${CYAN}app.include_router(auth_router)${NC}"
echo ""
echo "  2. Ensure database is configured in core/database.py"
echo ""
echo "  3. Create database tables:"
echo -e "     ${CYAN}SQLModel.metadata.create_all(engine)${NC}"
echo ""
