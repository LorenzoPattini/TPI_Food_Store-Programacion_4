from fastapi import APIRouter, Depends

from app.core.deps import require_role
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import UsuarioService


router = APIRouter(
    prefix="/admin/usuarios",
    tags=["Usuarios"]
)

service = UsuarioService()


@router.get("", response_model=list[UserPublic])
def list_users(
    user=Depends(require_role("admin"))
):
    return service.list()


@router.post("/{id}/activar", response_model=UserPublic)
def activate(
    id: int,
    user=Depends(require_role("admin"))
):
    return service.set_disabled(
        id,
        False,
        user.id
    )


@router.post("/{id}/desactivar", response_model=UserPublic)
def deactivate(
    id: int,
    user=Depends(require_role("admin"))
):
    return service.set_disabled(
        id,
        True,
        user.id
    )