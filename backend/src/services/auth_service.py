from sqlmodel import Session, select
from typing import Optional

from ..models.user import User, UserCreate, LoginRequest
from ..core.security import hash_password, verify_password


class AuthService:
    def __init__(self, session: Session):
        self.session = session

    def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email (case-insensitive)."""
        statement = select(User).where(User.email == email.lower())
        return self.session.exec(statement).first()

    def get_user_by_id(self, user_id: str) -> Optional[User]:
        """Get user by ID."""
        return self.session.get(User, user_id)

    def register(self, user_data: UserCreate) -> User:
        """Register a new user."""
        normalized_email = user_data.normalize_email()

        # Check if email exists
        if self.get_user_by_email(normalized_email):
            raise ValueError("EMAIL_EXISTS")

        # Create user with hashed password
        user = User(
            email=normalized_email,
            name=user_data.name,
            password_hash=hash_password(user_data.password)
        )

        self.session.add(user)
        self.session.commit()
        self.session.refresh(user)

        return user

    def login(self, login_data: LoginRequest) -> Optional[User]:
        """Authenticate user with email and password."""
        normalized_email = login_data.normalize_email()

        user = self.get_user_by_email(normalized_email)
        if not user:
            return None

        if not verify_password(login_data.password, user.password_hash):
            return None

        return user
