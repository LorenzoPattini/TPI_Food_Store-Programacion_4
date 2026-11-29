from sqlmodel import SQLModel, Field, Relationship
from datetime import datetime, timezone
class Usuario(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    username: str = Field(unique=True, index=True, max_length=50)
    full_name: str
    email: str = Field(unique=True, index=True)
    hashed_password: str
    role: str = "user"
    disabled: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    pedidos: list["Pedido"] = Relationship(back_populates="usuario")