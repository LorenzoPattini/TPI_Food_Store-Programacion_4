from fastapi import HTTPException
from app.core.security import hash_password,verify_password,create_access_token
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.repository import UsuarioRepository
from sqlmodel import Session
class AuthService:
 def register(self,session:Session,data):
  repo=UsuarioRepository(session)
  if repo.get_by_username(data.username) or repo.get_by_email(data.email): raise HTTPException(409,"Username o email ya registrado")
  u=Usuario(username=data.username,full_name=data.full_name,email=data.email,hashed_password=hash_password(data.password),role="user")
  session.add(u); session.commit(); session.refresh(u); return u
 def login(self,session,username,password):
  u=UsuarioRepository(session).get_by_username(username)
  if not u or not verify_password(password,u.hashed_password): raise HTTPException(401,"Credenciales incorrectas")
  if u.disabled: raise HTTPException(400,"Cuenta de usuario desactivada")
  return create_access_token(str(u.id),) if False else create_access_token(str(u.id)
 )