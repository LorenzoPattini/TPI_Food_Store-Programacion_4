from sqlmodel import Field, SQLModel

from app.modules.usuarios.schemas import UserPublic


class RegisterIn(SQLModel):
    username: str = Field(min_length=3, max_length=50)
    full_name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8)


# Se reexporta el schema público para mantener las importaciones del router.
__all__ = ["RegisterIn", "UserPublic"]