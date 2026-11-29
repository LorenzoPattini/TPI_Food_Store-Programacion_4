from fastapi import HTTPException
from sqlmodel import select

from app.modules.categorias.models import Categoria
from app.modules.categorias.schemas import CategoriaRead
from app.modules.categorias.unit_of_work import CategoriaUnitOfWork
from app.modules.productos.models import Producto


class CategoriaService:

    def __init__(self, uow=CategoriaUnitOfWork):
        self.uow = uow

    # LISTAR CATEGORÍAS ACTIVAS
    def list(self) -> list[CategoriaRead]:
        with self.uow() as u:

            categorias = u.categorias.get_all()

            return [
                CategoriaRead.model_validate(categoria)
                for categoria in categorias
                if categoria.activo
            ]

    # CONSULTAR UNA CATEGORÍA
    def get(self, id: int) -> CategoriaRead:
        with self.uow() as u:

            categoria = u.categorias.get_by_id(id)

            if not categoria or not categoria.activo:
                raise HTTPException(
                    status_code=404,
                    detail="Categoría no encontrada"
                )

            return CategoriaRead.model_validate(categoria)

    # CREAR CATEGORÍA
    def create(self, data) -> CategoriaRead:
        with self.uow() as u:

            existente = u.categorias.get_by_nombre(data.nombre)

            if existente:
                raise HTTPException(
                    status_code=409,
                    detail="Nombre duplicado"
                )

            categoria = Categoria(**data.model_dump())

            u.categorias.add(categoria)
            u.session.flush()

            return CategoriaRead.model_validate(categoria)

    # ACTUALIZAR CATEGORÍA
    def update(self, id: int, data) -> CategoriaRead:
        with self.uow() as u:

            categoria = u.categorias.get_by_id(id)

            if not categoria or not categoria.activo:
                raise HTTPException(
                    status_code=404,
                    detail="Categoría no encontrada"
                )

            valores = data.model_dump(exclude_unset=True)

            nuevo_nombre = valores.get("nombre")

            if (
                nuevo_nombre
                and nuevo_nombre != categoria.nombre
                and u.categorias.get_by_nombre(nuevo_nombre)
            ):
                raise HTTPException(
                    status_code=409,
                    detail="Nombre duplicado"
                )

            for campo, valor in valores.items():
                setattr(categoria, campo, valor)

            u.session.add(categoria)
            u.session.flush()

            return CategoriaRead.model_validate(categoria)

    # BAJA LÓGICA
    def delete(self, id: int) -> None:
        with self.uow() as u:

            categoria = u.categorias.get_by_id(id)

            if not categoria or not categoria.activo:
                raise HTTPException(
                    status_code=404,
                    detail="Categoría no encontrada"
                )

            categoria.activo = False

            # También se dan de baja los productos
            # asociados a esta categoría.
            productos = u.session.exec(
                select(Producto).where(
                    Producto.categoria_id == id
                )
            ).all()

            for producto in productos:
                producto.activo = False

            u.session.add(categoria)
            u.session.flush()
