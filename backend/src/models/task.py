from sqlmodel import SQLModel, Field
from sqlalchemy import String
from typing import Optional
import uuid
from datetime import datetime, timezone


class TaskBase(SQLModel):
    title: str = Field(min_length=1, max_length=500)
    completed: bool = Field(default=False)


class Task(TaskBase, table=True):
    """Task database model."""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True, sa_type=String)
    user_id: str = Field(foreign_key="user.id", index=True, sa_type=String)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class TaskCreate(SQLModel):
    """Schema for task creation."""
    title: str = Field(min_length=1, max_length=500)


class TaskRead(SQLModel):
    """Schema for task response."""
    id: str
    title: str
    completed: bool
    created_at: datetime
    updated_at: datetime


class TaskUpdate(SQLModel):
    """Schema for task update."""
    title: Optional[str] = Field(default=None, min_length=1, max_length=500)
    completed: Optional[bool] = None
