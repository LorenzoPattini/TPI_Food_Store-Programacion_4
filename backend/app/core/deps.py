from fastapi import Depends, HTTPException, Cookie
from sqlmodel import Session
from app.core.database import session_factory
from app.core.security import decode_access_token
from app.modules.usuarios.models import Usuario
from typing import Annotated
SessionDep = Annotated[Session, Depends(session_factory)]
def get_current_user(access_token: str | None = Cookie(default=None), session: Session = Depends(session_factory)):
    if not access_token: raise HTTPException(401, "Sesión requerida")
    data=decode_access_token(access_token)
    if not data or not data.get("sub"): raise HTTPException(401, "Token inválido")
    user=session.get(Usuario,int(data["sub"]))
    if not user: raise HTTPException(401,"Usuario no encontrado")
    return user
def get_current_active_user(user: Usuario = Depends(get_current_user)):
    if user.disabled: raise HTTPException(400,"Cuenta de usuario desactivada")
    return user
def require_role(*roles):
    def dependency(user=Depends(get_current_active_user)):
        if user.role not in roles: raise HTTPException(403,"Permiso denegado")
        return user
    return dependency