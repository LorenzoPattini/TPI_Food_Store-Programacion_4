from datetime import datetime

from sqlalchemy import func
from sqlalchemy.orm import selectinload
from sqlmodel import select

from app.core.base_repository import BaseRepository
from app.modules.pedidos.models import DetallePedido, Pedido


class PedidoRepository(BaseRepository[Pedido]):
    def __init__(self, session):
        super().__init__(session, Pedido)

    def get_with_items(self, order_id: int) -> Pedido | None:
        statement = (
            select(Pedido)
            .where(Pedido.id == order_id)
            .options(selectinload(Pedido.items))
        )
        return self.session.exec(statement).first()

    def list_page(
        self,
        usuario_id: int | None,
        estado: str | None,
        skip: int,
        limit: int,
    ) -> tuple[int, list[Pedido]]:
        filters = []
        if usuario_id is not None:
            filters.append(Pedido.usuario_id == usuario_id)
        if estado is not None:
            filters.append(Pedido.estado == estado)

        count_statement = select(func.count(Pedido.id)).where(*filters)
        total = self.session.exec(count_statement).one()

        statement = (
            select(Pedido)
            .where(*filters)
            .options(selectinload(Pedido.items))
            .order_by(Pedido.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        rows = list(self.session.exec(statement).all())
        return int(total), rows

    def list_by_usuario(self, usuario_id: int) -> list[Pedido]:
        statement = (
            select(Pedido)
            .where(Pedido.usuario_id == usuario_id)
            .options(selectinload(Pedido.items))
            .order_by(Pedido.created_at.desc())
        )
        return list(self.session.exec(statement).all())

    def add_item(self, item: DetallePedido) -> DetallePedido:
        self.session.add(item)
        self.session.flush()
        return item

    def list_items(self, order_id: int) -> list[DetallePedido]:
        statement = (
            select(DetallePedido)
            .where(DetallePedido.pedido_id == order_id)
            .order_by(DetallePedido.id)
        )
        return list(self.session.exec(statement).all())

    def count_by_estado(self, estado: str) -> int:
        statement = select(func.count(Pedido.id)).where(Pedido.estado == estado)
        return int(self.session.exec(statement).one())

    def count_created_since(self, start: datetime) -> int:
        statement = select(func.count(Pedido.id)).where(Pedido.created_at >= start)
        return int(self.session.exec(statement).one())

    def sum_total_by_estado(self, estado: str) -> float:
        statement = select(func.coalesce(func.sum(Pedido.total), 0)).where(
            Pedido.estado == estado
        )
        return float(self.session.exec(statement).one() or 0)