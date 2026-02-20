from sqlmodel import SQLModel, Field
from pydantic import EmailStr
from sqlalchemy import String
from typing import Optional
import uuid
from datetime import datetime, timezone


class UserBase(SQLModel):
    email: EmailStr
    name: str


class User(UserBase, table=True):
    """User database model."""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True, sa_type=String)
    password_hash: str
    language_preference: str = Field(default="en")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UserCreate(SQLModel):
    """Schema for user registration."""
    email: EmailStr
    password: str = Field(min_length=8)
    name: str = Field(min_length=1)

    def normalize_email(self) -> str:
        return self.email.lower().strip()


class UserRead(SQLModel):
    """Schema for user response (no password)."""
    id: str
    email: EmailStr
    name: str
    language_preference: str
    created_at: datetime


class LoginRequest(SQLModel):
    """Schema for login request."""
    email: EmailStr
    password: str

    def normalize_email(self) -> str:
        return self.email.lower().strip()


class AuthResponse(SQLModel):
    """Schema for auth response."""
    user: UserRead
    message: str = "Success"
    access_token: str | None = None
    refresh_token: str | None = None


class RefreshRequest(SQLModel):
    """Request body for token refresh."""
    refresh_token: str
