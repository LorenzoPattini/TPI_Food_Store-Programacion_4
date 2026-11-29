from sqlalchemy import func
from sqlmodel import select

from app.core.base_repository import BaseRepository
from app.modules.productos.models import Producto


class ProductoRepository(BaseRepository[Producto]):
    def __init__(self, session):
        super().__init__(session, Producto)

    def search_page(
        self,
        search: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[int, list[Producto]]:
        filters = [Producto.activo.is_(True)]

        if search and search.strip():
            filters.append(Producto.nombre.ilike(f"%{search.strip()}%"))
        if categoria_id is not None:
            filters.append(Producto.categoria_id == categoria_id)
        if disponible is not None:
            filters.append(Producto.disponible == disponible)

        total_statement = select(func.count(Producto.id)).where(*filters)
        total = self.session.exec(total_statement).one()

        page_statement = (
            select(Producto)
            .where(*filters)
            .order_by(Producto.id)
            .offset(skip)
            .limit(limit)
        )
        items = list(self.session.exec(page_statement).all())
        return int(total), items