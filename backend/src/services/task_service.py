from sqlmodel import Session, select
from typing import List, Optional
from datetime import datetime, timezone

from ..models.task import Task, TaskCreate, TaskUpdate


class TaskService:
    def __init__(self, session: Session):
        self.session = session

    def get_tasks_by_user(self, user_id: str) -> List[Task]:
        """Get all tasks for a user, ordered by created_at desc."""
        statement = select(Task).where(Task.user_id == user_id).order_by(Task.created_at.desc())
        return list(self.session.exec(statement).all())

    def get_task_by_id(self, task_id: str, user_id: str) -> Optional[Task]:
        """Get a specific task by ID, ensuring it belongs to the user."""
        task = self.session.get(Task, task_id)
        if task and task.user_id == user_id:
            return task
        return None

    def create_task(self, user_id: str, task_data: TaskCreate) -> Task:
        """Create a new task for a user."""
        task = Task(
            title=task_data.title,
            user_id=user_id
        )
        self.session.add(task)
        self.session.commit()
        self.session.refresh(task)
        return task

    def update_task(self, task_id: str, user_id: str, task_data: TaskUpdate) -> Optional[Task]:
        """Update a task."""
        task = self.get_task_by_id(task_id, user_id)
        if not task:
            return None

        update_data = task_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(task, key, value)

        task.updated_at = datetime.now(timezone.utc)
        self.session.add(task)
        self.session.commit()
        self.session.refresh(task)
        return task

    def delete_task(self, task_id: str, user_id: str) -> bool:
        """Delete a task."""
        task = self.get_task_by_id(task_id, user_id)
        if not task:
            return False

        self.session.delete(task)
        self.session.commit()
        return True

    def toggle_task(self, task_id: str, user_id: str) -> Optional[Task]:
        """Toggle task completion status."""
        task = self.get_task_by_id(task_id, user_id)
        if not task:
            return None

        task.completed = not task.completed
        task.updated_at = datetime.now(timezone.utc)
        self.session.add(task)
        self.session.commit()
        self.session.refresh(task)
        return task
