from fastapi import APIRouter, Depends, Response, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session

from app.core.config import settings
from app.core.database import session_factory
from app.core.deps import get_current_active_user
from app.modules.auth.schemas import RegisterIn, UserPublic
from app.modules.auth.service import AuthService
from app.modules.usuarios.models import Usuario

router = APIRouter(prefix="/auth", tags=["Auth"])
service = AuthService()


@router.post(
    "/register",
    response_model=UserPublic,
    status_code=status.HTTP_201_CREATED,
)
def register(
    data: RegisterIn,
    session: Session = Depends(session_factory),
):
    user = service.register(session, data)
    return UserPublic.model_validate(user)


@router.post("/token")
def token(
    response: Response,
    form: OAuth2PasswordRequestForm = Depends(),
    session: Session = Depends(session_factory),
):
    access_token = service.login(session, form.username, form.password)
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        samesite="lax",
        secure=False,  # Desarrollo local HTTP. En producción debe ser True con HTTPS.
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    return {"message": "Login exitoso"}


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key="access_token", path="/")
    return {"message": "Logout exitoso"}


@router.get("/me", response_model=UserPublic)
def me(user: Usuario = Depends(get_current_active_user)):
    return UserPublic.model_validate(user)