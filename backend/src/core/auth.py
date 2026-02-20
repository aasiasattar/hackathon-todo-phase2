from fastapi import Depends, HTTPException, status, Request
from sqlmodel import Session, select
from typing import Optional

from .jwt import decode_token
from .database import get_session
from ..models.user import User


def get_current_user(
    request: Request,
    session: Session = Depends(get_session)
) -> User:
    """Get current authenticated user from Authorization header or cookie."""
    # Debug logging
    print(f"[Auth] Request headers: {dict(request.headers)}")

    # Try Authorization header first (localStorage approach)
    token = None
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header[7:]
        print(f"[Auth] Token from Authorization header: {token[:20] + '...' if token else 'None'}")

    # Fallback to cookie (for backwards compatibility)
    if not token:
        token = request.cookies.get("access_token")
        print(f"[Auth] Token from cookie: {token[:20] + '...' if token else 'None'}")

    if not token:
        print("[Auth] No token found - returning 401")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )

    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )

    user = session.get(User, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    return user


def get_optional_user(
    request: Request,
    session: Session = Depends(get_session)
) -> Optional[User]:
    """Get current user if authenticated, otherwise None."""
    try:
        return get_current_user(request, session)
    except HTTPException:
        return None
