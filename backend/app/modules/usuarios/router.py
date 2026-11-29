from fastapi import APIRouter, Depends

from app.core.deps import require_role
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import UsuarioService

router = APIRouter(prefix="/admin/usuarios", tags=["Usuarios"])


def get_usuario_service() -> UsuarioService:
    return UsuarioService()


@router.get("", response_model=list[UserPublic])
def list_users(
    _admin=Depends(require_role("admin")),
    service: UsuarioService = Depends(get_usuario_service),
):
    return service.list()


@router.post("/{user_id}/activar", response_model=UserPublic)
def activate_user(
    user_id: int,
    admin=Depends(require_role("admin")),
    service: UsuarioService = Depends(get_usuario_service),
):
    return service.set_disabled(user_id, False, admin.id)


@router.post("/{user_id}/desactivar", response_model=UserPublic)
def deactivate_user(
    user_id: int,
    admin=Depends(require_role("admin")),
    service: UsuarioService = Depends(get_usuario_service),
):
    return service.set_disabled(user_id, True, admin.id)