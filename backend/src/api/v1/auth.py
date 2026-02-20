from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlmodel import Session

from ...core.database import get_session
from ...core.jwt import create_access_token, create_refresh_token, decode_token
from ...core.auth import get_current_user
from ...core.rate_limit import limiter, LOGIN_RATE_LIMIT
from ...models.user import User, UserCreate, UserRead, LoginRequest, AuthResponse, RefreshRequest
from ...services.auth_service import AuthService

router = APIRouter()


def create_auth_tokens(user: User) -> tuple[str, str]:
    """Create access and refresh tokens for a user."""
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    print(f"[Auth] Created tokens for user {user.id}")
    print(f"[Auth] access_token (first 20 chars): {access_token[:20]}...")
    return access_token, refresh_token


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(
    user_data: UserCreate,
    session: Session = Depends(get_session)
):
    """Register a new user and return tokens in response body."""
    service = AuthService(session)

    try:
        user = service.register(user_data)
    except ValueError as e:
        if str(e) == "EMAIL_EXISTS":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={"code": "EMAIL_EXISTS", "message": "An account with this email already exists"}
            )
        raise

    access_token, refresh_token = create_auth_tokens(user)

    return AuthResponse(
        user=UserRead.model_validate(user),
        message="Registration successful",
        access_token=access_token,
        refresh_token=refresh_token
    )


@router.post("/login", response_model=AuthResponse)
@limiter.limit(LOGIN_RATE_LIMIT)
def login(
    request: Request,
    login_data: LoginRequest,
    session: Session = Depends(get_session)
):
    """Authenticate user and return tokens in response body."""
    service = AuthService(session)
    user = service.login(login_data)

    if not user:
        # Generic error message to prevent email enumeration
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"code": "INVALID_CREDENTIALS", "message": "Invalid email or password"}
        )

    access_token, refresh_token = create_auth_tokens(user)

    return AuthResponse(
        user=UserRead.model_validate(user),
        message="Login successful",
        access_token=access_token,
        refresh_token=refresh_token
    )


@router.post("/logout", status_code=status.HTTP_200_OK)
def logout():
    """Log out user. Client should clear tokens from localStorage."""
    return {"message": "Logout successful"}


@router.get("/me", response_model=UserRead)
def get_me(current_user: User = Depends(get_current_user)):
    """Get current authenticated user."""
    return UserRead.model_validate(current_user)


@router.post("/refresh", response_model=AuthResponse)
def refresh_tokens(
    request: Request,
    session: Session = Depends(get_session),
    body: RefreshRequest | None = None
):
    """Refresh access token using refresh token from body or Authorization header."""
    # Try to get refresh token from body first, then from Authorization header
    token = None
    if body and body.refresh_token:
        token = body.refresh_token
    else:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header[7:]

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token not found"
        )

    payload = decode_token(token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )

    user_id = payload.get("sub")
    service = AuthService(session)
    user = service.get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    access_token, new_refresh_token = create_auth_tokens(user)

    return AuthResponse(
        user=UserRead.model_validate(user),
        message="Token refreshed",
        access_token=access_token,
        refresh_token=new_refresh_token
    )
