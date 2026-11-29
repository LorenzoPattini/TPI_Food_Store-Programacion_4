from fastapi import APIRouter, Depends, Response
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session
from app.core.database import session_factory
from app.core.deps import get_current_active_user
from app.core.config import settings
from app.modules.auth.schemas import RegisterIn,UserPublic
from app.modules.auth.service import AuthService
router=APIRouter(prefix="/auth",tags=["Auth"]); svc=AuthService()
@router.post("/register",response_model=UserPublic,status_code=201)
def register(data:RegisterIn,session:Session=Depends(session_factory)): return svc.register(session,data)
@router.post("/token")
def token(response:Response,form:OAuth2PasswordRequestForm=Depends(),session:Session=Depends(session_factory)):
 jwt=svc.login(session,form.username,form.password)
 response.set_cookie("access_token",jwt,httponly=True,samesite="lax",secure=False,max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES*60,path="/")
 return {"message":"Login exitoso"}
@router.post("/logout")
def logout(response:Response): response.delete_cookie("access_token",path="/"); return {"message":"Logout exitoso"}
@router.get("/me",response_model=UserPublic)
def me(user=Depends(get_current_active_user)): return user