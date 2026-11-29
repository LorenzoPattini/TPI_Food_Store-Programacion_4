from datetime import datetime

from pydantic import ConfigDict
from sqlmodel import SQLModel


class UserPublic(SQLModel):
    """Datos públicos; nunca incluye hashed_password."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    full_name: str
    email: str
    role: str
    disabled: bool
    created_at: datetime