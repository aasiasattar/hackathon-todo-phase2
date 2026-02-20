# FastAPI Backend Auth Patterns

JWT authentication middleware and user isolation for FastAPI.

## Table of Contents
1. [Dependencies](#dependencies)
2. [User Model](#user-model)
3. [JWT Configuration](#jwt-configuration)
4. [Auth Middleware](#auth-middleware)
5. [Protected Endpoints](#protected-endpoints)
6. [User Isolation](#user-isolation)
7. [Auth Routes](#auth-routes)

---

## Dependencies

```bash
pip install pyjwt[crypto] python-dotenv passlib[bcrypt] python-multipart
```

```python
# requirements.txt
fastapi>=0.115.0
uvicorn[standard]>=0.30.0
sqlmodel>=0.0.21
pyjwt[crypto]>=2.8.0
passlib[bcrypt]>=1.7.4
python-dotenv>=1.0.0
python-multipart>=0.0.9
```

---

## User Model

```python
# models/user.py
from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field
from pydantic import EmailStr

class UserBase(SQLModel):
    email: EmailStr
    name: Optional[str] = None
    image: Optional[str] = None
    is_active: bool = True

class User(UserBase, table=True):
    __tablename__ = "users"

    id: Optional[str] = Field(default=None, primary_key=True)
    hashed_password: Optional[str] = None
    provider: Optional[str] = None  # "email", "github", "google"
    provider_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(SQLModel):
    email: EmailStr
    name: Optional[str] = None
    password: str

class UserRead(UserBase):
    id: str
    created_at: datetime

class UserUpdate(SQLModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
```

---

## JWT Configuration

```python
# core/security.py
import os
from datetime import datetime, timedelta
from typing import Optional, Any
import jwt
from passlib.context import CryptContext
from dotenv import load_dotenv

load_dotenv()

# Configuration
JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key-min-32-characters")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain password against a hash."""
    return pwd_context.verify(plain_password, hashed_password)


def hash_password(password: str) -> str:
    """Hash a password."""
    return pwd_context.hash(password)


def create_access_token(
    user_id: str,
    email: str,
    expires_delta: Optional[timedelta] = None
) -> str:
    """Create a JWT access token."""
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
    """Create a JWT refresh token."""
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)

    payload = {
        "sub": user_id,
        "exp": expire,
        "iat": datetime.utcnow(),
        "type": "refresh"
    }

    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_token(token: str) -> dict[str, Any]:
    """Decode and verify a JWT token."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise ValueError("Token has expired")
    except jwt.InvalidTokenError:
        raise ValueError("Invalid token")


def verify_token_type(payload: dict, expected_type: str) -> bool:
    """Verify the token type matches expected."""
    return payload.get("type") == expected_type
```

---

## Auth Middleware

```python
# middleware/auth.py
from typing import Optional
from fastapi import Request, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from core.security import decode_token, verify_token_type

security = HTTPBearer(auto_error=False)


class AuthMiddleware:
    """Middleware to extract and verify JWT from requests."""

    @staticmethod
    async def get_current_user_id(request: Request) -> Optional[str]:
        """Extract user_id from JWT token in request."""
        # Try Authorization header first
        auth_header = request.headers.get("Authorization")

        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
        else:
            # Try cookie
            token = request.cookies.get("auth-token")

        if not token:
            return None

        try:
            payload = decode_token(token)
            if not verify_token_type(payload, "access"):
                return None
            return payload.get("sub")
        except ValueError:
            return None

    @staticmethod
    async def require_auth(request: Request) -> str:
        """Require authentication, raise exception if not authenticated."""
        user_id = await AuthMiddleware.get_current_user_id(request)

        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Not authenticated",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return user_id
```

### Dependency Functions

```python
# dependencies/auth.py
from typing import Annotated
from fastapi import Depends, Request, HTTPException, status
from sqlmodel import Session, select
from middleware.auth import AuthMiddleware
from models.user import User
from core.database import get_session


async def get_current_user_id(request: Request) -> str:
    """Dependency to get current user ID (required)."""
    return await AuthMiddleware.require_auth(request)


async def get_optional_user_id(request: Request) -> str | None:
    """Dependency to get current user ID (optional)."""
    return await AuthMiddleware.get_current_user_id(request)


async def get_current_user(
    user_id: Annotated[str, Depends(get_current_user_id)],
    session: Annotated[Session, Depends(get_session)]
) -> User:
    """Dependency to get current user object."""
    user = session.exec(select(User).where(User.id == user_id)).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled"
        )

    return user


# Type aliases for cleaner signatures
CurrentUserId = Annotated[str, Depends(get_current_user_id)]
OptionalUserId = Annotated[str | None, Depends(get_optional_user_id)]
CurrentUser = Annotated[User, Depends(get_current_user)]
```

---

## Protected Endpoints

```python
# Example usage in routers

from fastapi import APIRouter, Depends
from dependencies.auth import CurrentUserId, CurrentUser

router = APIRouter()


# Protected endpoint using user_id
@router.get("/tasks")
async def get_tasks(
    user_id: CurrentUserId,
    session: Session = Depends(get_session)
):
    """Get all tasks for current user."""
    tasks = session.exec(
        select(Task).where(Task.user_id == user_id)
    ).all()
    return tasks


# Protected endpoint using full user object
@router.get("/profile")
async def get_profile(user: CurrentUser):
    """Get current user profile."""
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "image": user.image,
    }


# Mixed: optional auth
@router.get("/public-tasks")
async def get_public_tasks(
    user_id: OptionalUserId,
    session: Session = Depends(get_session)
):
    """Get public tasks, with user's tasks highlighted if logged in."""
    query = select(Task).where(Task.is_public == True)
    tasks = session.exec(query).all()

    return {
        "tasks": tasks,
        "user_tasks": [t for t in tasks if t.user_id == user_id] if user_id else []
    }
```

---

## User Isolation

```python
# services/task_service.py
from sqlmodel import Session, select
from models.task import Task, TaskCreate, TaskUpdate
from fastapi import HTTPException, status


class TaskService:
    """Service with user isolation built-in."""

    def __init__(self, session: Session, user_id: str):
        self.session = session
        self.user_id = user_id

    def get_all(self) -> list[Task]:
        """Get all tasks for current user only."""
        return self.session.exec(
            select(Task).where(Task.user_id == self.user_id)
        ).all()

    def get_by_id(self, task_id: str) -> Task:
        """Get task by ID, ensuring it belongs to current user."""
        task = self.session.exec(
            select(Task).where(
                Task.id == task_id,
                Task.user_id == self.user_id  # User isolation!
            )
        ).first()

        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )

        return task

    def create(self, data: TaskCreate) -> Task:
        """Create task for current user."""
        task = Task(
            **data.model_dump(),
            user_id=self.user_id  # Automatically set user_id
        )
        self.session.add(task)
        self.session.commit()
        self.session.refresh(task)
        return task

    def update(self, task_id: str, data: TaskUpdate) -> Task:
        """Update task, ensuring it belongs to current user."""
        task = self.get_by_id(task_id)  # This checks ownership

        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(task, key, value)

        self.session.commit()
        self.session.refresh(task)
        return task

    def delete(self, task_id: str) -> None:
        """Delete task, ensuring it belongs to current user."""
        task = self.get_by_id(task_id)  # This checks ownership
        self.session.delete(task)
        self.session.commit()


# Usage in router
@router.get("/tasks/{task_id}")
async def get_task(
    task_id: str,
    user_id: CurrentUserId,
    session: Session = Depends(get_session)
):
    service = TaskService(session, user_id)
    return service.get_by_id(task_id)
```

---

## Auth Routes

```python
# routers/auth.py
from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from sqlmodel import Session, select
from pydantic import BaseModel, EmailStr
import uuid

from core.database import get_session
from core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
    verify_token_type,
)
from models.user import User, UserCreate, UserRead

router = APIRouter(prefix="/auth", tags=["auth"])


class SignInRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


@router.post("/signup", response_model=UserRead)
async def signup(
    data: UserCreate,
    response: Response,
    session: Session = Depends(get_session)
):
    """Create a new user account."""
    # Check if user exists
    existing = session.exec(
        select(User).where(User.email == data.email)
    ).first()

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

    return user


@router.post("/signin", response_model=TokenResponse)
async def signin(
    data: SignInRequest,
    response: Response,
    session: Session = Depends(get_session)
):
    """Sign in with email and password."""
    user = session.exec(
        select(User).where(User.email == data.email)
    ).first()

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

    # Set cookies
    response.set_cookie(
        key="auth-token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="lax",
        max_age=1800
    )

    response.set_cookie(
        key="refresh-token",
        value=refresh_token,
        httponly=True,
        secure=True,
        samesite="lax",
        max_age=604800
    )

    return TokenResponse(
        access_token=access_token,
        expires_in=1800
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    request: Request,
    response: Response,
    session: Session = Depends(get_session)
):
    """Refresh access token using refresh token."""
    refresh_token = request.cookies.get("refresh-token")

    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token missing"
        )

    try:
        payload = decode_token(refresh_token)

        if not verify_token_type(payload, "refresh"):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type"
            )

        user_id = payload.get("sub")
        user = session.get(User, user_id)

        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or inactive"
            )

        # Create new tokens (rotation)
        new_access_token = create_access_token(user.id, user.email)
        new_refresh_token = create_refresh_token(user.id)

        # Set new cookies
        response.set_cookie(
            key="auth-token",
            value=new_access_token,
            httponly=True,
            secure=True,
            samesite="lax",
            max_age=1800
        )

        response.set_cookie(
            key="refresh-token",
            value=new_refresh_token,
            httponly=True,
            secure=True,
            samesite="lax",
            max_age=604800
        )

        return TokenResponse(
            access_token=new_access_token,
            expires_in=1800
        )

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )


@router.post("/signout")
async def signout(response: Response):
    """Sign out and clear auth cookies."""
    response.delete_cookie("auth-token")
    response.delete_cookie("refresh-token")
    return {"message": "Signed out successfully"}


@router.get("/me", response_model=UserRead)
async def get_current_user(
    user: User = Depends(get_current_user)
):
    """Get current authenticated user."""
    return user
```
