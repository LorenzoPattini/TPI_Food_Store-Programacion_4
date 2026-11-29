from sqlmodel import SQLModel, Field
class RegisterIn(SQLModel): username: str = Field(min_length=3,max_length=50); full_name: str; email: str; password: str = Field(min_length=8)
class UserPublic(SQLModel): id: int; username: str; full_name: str; email: str; role: str; disabled: bool