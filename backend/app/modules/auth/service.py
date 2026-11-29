from fastapi import HTTPException, status
from sqlmodel import Session

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.repository import UsuarioRepository


class AuthService:
    def register(self, session: Session, data) -> Usuario:
        repository = UsuarioRepository(session)

        if (
            repository.get_by_username(data.username)
            or repository.get_by_email(data.email)
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username o email ya registrado",
            )

        user = Usuario(
            username=data.username,
            full_name=data.full_name,
            email=data.email,
            hashed_password=hash_password(data.password),
            role="user",
            disabled=False,
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        return user

    def login(self, session: Session, username: str, password: str) -> str:
        user = UsuarioRepository(session).get_by_username(username)

        if user is None or not verify_password(password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales incorrectas",
            )

        if user.disabled:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cuenta de usuario desactivada",
            )

        if user.id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Usuario inválido",
            )

        return create_access_token(str(user.id))