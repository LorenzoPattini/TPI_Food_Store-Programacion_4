from app.core.domain_errors import DuplicateEntity, EntityNotFound
from app.modules.categorias.models import Categoria
from app.modules.categorias.schemas import (
    CategoriaCreate,
    CategoriaRead,
    CategoriaUpdate,
)
from app.modules.categorias.unit_of_work import CategoriaUnitOfWork


class CategoriaService:
    def __init__(self, uow_factory=CategoriaUnitOfWork) -> None:
        self.uow_factory = uow_factory

    def list(self) -> list[CategoriaRead]:
        with self.uow_factory() as uow:
            categories = uow.categorias.list_active()
            return [
                CategoriaRead.model_validate(category)
                for category in categories
            ]

    def get(self, category_id: int) -> CategoriaRead:
        with self.uow_factory() as uow:
            category = uow.categorias.get_by_id(category_id)
            if category is None or not category.activo:
                raise EntityNotFound("Categoría no encontrada")
            return CategoriaRead.model_validate(category)

    def create(self, data: CategoriaCreate) -> CategoriaRead:
        with self.uow_factory() as uow:
            # La baja lógica no libera el nombre único: se comprueba también
            # contra categorías inactivas.
            if uow.categorias.get_by_nombre(data.nombre):
                raise DuplicateEntity("Nombre de categoría duplicado")

            category = Categoria(**data.model_dump())
            uow.categorias.add(category)
            uow.session.flush()
            return CategoriaRead.model_validate(category)

    def update(
        self,
        category_id: int,
        data: CategoriaUpdate,
    ) -> CategoriaRead:
        with self.uow_factory() as uow:
            category = uow.categorias.get_by_id(category_id)
            if category is None or not category.activo:
                raise EntityNotFound("Categoría no encontrada")

            values = data.model_dump(exclude_unset=True)
            new_name = values.get("nombre")
            if (
                new_name is not None
                and new_name != category.nombre
                and uow.categorias.get_by_nombre(new_name) is not None
            ):
                raise DuplicateEntity("Nombre de categoría duplicado")

            for field, value in values.items():
                setattr(category, field, value)

            uow.session.add(category)
            uow.session.flush()
            return CategoriaRead.model_validate(category)

    def delete(self, category_id: int) -> None:
        """Da de baja solo la categoría, sin ocultar sus productos."""
        with self.uow_factory() as uow:
            category = uow.categorias.get_by_id(category_id)
            if category is None or not category.activo:
                raise EntityNotFound("Categoría no encontrada")

            category.activo = False
            uow.session.add(category)
            uow.session.flush()