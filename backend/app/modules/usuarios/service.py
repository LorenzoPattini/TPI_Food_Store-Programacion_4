from fastapi import HTTPException

from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


class UsuarioService:

    def __init__(self, uow=UsuarioUnitOfWork):
        self.uow = uow

    def list(self) -> list[UserPublic]:
        with self.uow() as u:

            usuarios = u.usuarios.get_all()

            return [
                UserPublic.model_validate(usuario)
                for usuario in usuarios
            ]

    def set_disabled(
        self,
        uid: int,
        disabled: bool,
        actor_id: int
    ) -> UserPublic:

        with self.uow() as u:

            user = u.usuarios.get_by_id(uid)

            if not user:
                raise HTTPException(
                    status_code=404,
                    detail="Usuario inexistente"
                )

            if disabled and uid == actor_id:
                raise HTTPException(
                    status_code=400,
                    detail="No puede desactivarse a sí mismo"
                )

            user.disabled = disabled

            u.session.add(user)
            u.session.flush()

            return UserPublic.model_validate(user)