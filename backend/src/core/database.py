from sqlmodel import SQLModel, Session, create_engine
from .config import settings

# Determine connection args based on database type
connect_args = {}
if settings.database_url.startswith("sqlite"):
    # SQLite needs this for thread safety
    connect_args = {"check_same_thread": False}

# Create engine with appropriate settings
engine = create_engine(
    settings.database_url,
    echo=settings.database_echo,
    connect_args=connect_args,
    pool_pre_ping=True,  # Verify connections before use
)


def init_db():
    """Create all database tables."""
    # Import models to ensure they're registered
    from ..models.user import User  # noqa: F401
    from ..models.task import Task  # noqa: F401

    SQLModel.metadata.create_all(engine)


def get_session():
    """Dependency to get database session."""
    with Session(engine) as session:
        yield session
