from fastapi import HTTPException, status

from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


class UsuarioService:
    def __init__(self, uow_factory=UsuarioUnitOfWork) -> None:
        self.uow_factory = uow_factory

    def list(self) -> list[UserPublic]:
        with self.uow_factory() as uow:
            users = uow.usuarios.get_all()
            return [UserPublic.model_validate(user) for user in users]

    def set_disabled(
        self,
        user_id: int,
        disabled: bool,
        actor_id: int,
    ) -> UserPublic:
        with self.uow_factory() as uow:
            user = uow.usuarios.get_by_id(user_id)
            if user is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Usuario inexistente",
                )

            if disabled and user_id == actor_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="No puede desactivarse a sí mismo",
                )

            # Operación idempotente: activar un activo o desactivar uno ya
            # desactivado mantiene el mismo estado y responde 200.
            user.disabled = disabled
            uow.session.add(user)
            uow.session.flush()
            return UserPublic.model_validate(user)