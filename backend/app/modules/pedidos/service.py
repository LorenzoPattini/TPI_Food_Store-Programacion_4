from datetime import datetime, time, timezone

from app.core.domain_errors import (
    BusinessRuleViolation,
    EntityNotFound,
    ResourceForbidden,
)
from app.modules.pedidos.models import DetallePedido, Pedido
from app.modules.pedidos.schemas import (
    DetallePedidoRead,
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork

TRANSICIONES_VALIDAS: dict[str, set[str]] = {
    "PENDIENTE": {"EN_PREPARACION", "CANCELADO"},
    "EN_PREPARACION": {"ENTREGADO", "CANCELADO"},
    "ENTREGADO": set(),
    "CANCELADO": set(),
}


class PedidoService:
    def __init__(self, uow_factory=PedidoUnitOfWork) -> None:
        self.uow_factory = uow_factory

    @staticmethod
    def _read(order: Pedido) -> PedidoRead:
        # PedidoRepository carga items mediante selectinload antes de cerrar
        # el Unit of Work. El schema no depende de una sesión ORM abierta.
        return PedidoRead(
            id=order.id,
            usuario_id=order.usuario_id,
            estado=order.estado,
            forma_pago=order.forma_pago,
            direccion_entrega=order.direccion_entrega,
            notas=order.notas,
            total=order.total,
            created_at=order.created_at,
            updated_at=order.updated_at,
            items=[
                DetallePedidoRead(
                    producto_id=line.producto_id,
                    nombre_producto=line.nombre_producto,
                    precio_unitario=line.precio_unitario,
                    cantidad=line.cantidad,
                    subtotal=line.subtotal,
                )
                for line in order.items
            ],
        )

    @staticmethod
    def _restore_stock(uow, order_id: int) -> None:
        # La consulta de líneas se delega al Repository. La restitución
        # comparte la sesión y transacción del cambio de estado.
        for line in uow.pedidos.list_items(order_id):
            product = uow.productos.get_by_id(line.producto_id)
            if product is not None:
                product.stock += line.cantidad
                uow.session.add(product)

    def create(self, user_id: int, data: PedidoCreate) -> PedidoRead:
        with self.uow_factory() as uow:
            product_ids = [item.producto_id for item in data.items]
            if len(product_ids) != len(set(product_ids)):
                raise BusinessRuleViolation(
                    "No se puede repetir un producto en el pedido"
                )

            order = Pedido(
                usuario_id=user_id,
                forma_pago=data.forma_pago,
                direccion_entrega=data.direccion_entrega,
                notas=data.notas,
                estado="PENDIENTE",
                total=0,
            )
            uow.pedidos.add(order)

            total = 0.0
            for item in data.items:
                product = uow.productos.get_by_id(item.producto_id)
                if product is None or not product.activo:
                    raise EntityNotFound("Producto inexistente o inactivo")
                if not product.disponible:
                    raise BusinessRuleViolation("El producto no está disponible")
                if product.stock < item.cantidad:
                    raise BusinessRuleViolation(
                        f"Stock insuficiente para el producto {product.nombre}"
                    )

                product.stock -= item.cantidad
                uow.session.add(product)

                subtotal = product.precio_base * item.cantidad
                total += subtotal
                uow.pedidos.add_item(
                    DetallePedido(
                        pedido_id=order.id,
                        producto_id=product.id,
                        cantidad=item.cantidad,
                        nombre_producto=product.nombre,
                        precio_unitario=product.precio_base,
                        subtotal=subtotal,
                    )
                )

            order.total = total
            uow.session.add(order)
            uow.session.flush()

            saved_order = uow.pedidos.get_with_items(order.id)
            if saved_order is None:
                raise EntityNotFound("No se pudo recuperar el pedido creado")
            return self._read(saved_order)

    def list(
        self,
        actor,
        skip: int = 0,
        limit: int = 20,
        estado: str | None = None,
    ) -> PedidosPaginados:
        with self.uow_factory() as uow:
            usuario_id = None if actor.role == "admin" else actor.id
            total, orders = uow.pedidos.list_page(
                usuario_id=usuario_id,
                estado=estado,
                skip=skip,
                limit=limit,
            )
            return PedidosPaginados(
                total=total,
                items=[self._read(order) for order in orders],
            )

    def get(self, order_id: int, actor) -> PedidoRead:
        with self.uow_factory() as uow:
            order = uow.pedidos.get_with_items(order_id)
            if order is None:
                raise EntityNotFound("Pedido no encontrado")
            if actor.role != "admin" and order.usuario_id != actor.id:
                raise ResourceForbidden(
                    "No tenés permiso para consultar este pedido"
                )
            return self._read(order)

    def change_state(self, order_id: int, new_state: str) -> PedidoRead:
        """Cambio reservado al administrador por la dependencia del Router."""
        with self.uow_factory() as uow:
            order = uow.pedidos.get_with_items(order_id)
            if order is None:
                raise EntityNotFound("Pedido no encontrado")

            allowed = TRANSICIONES_VALIDAS.get(order.estado, set())
            if new_state not in allowed:
                raise BusinessRuleViolation(
                    f"Transición inválida: {order.estado} → {new_state}"
                )

            if new_state == "CANCELADO":
                self._restore_stock(uow, order_id)

            order.estado = new_state
            order.updated_at = datetime.now(timezone.utc)
            uow.session.add(order)
            uow.session.flush()
            return self._read(order)

    def cancel_own(self, order_id: int, actor) -> PedidoRead:
        with self.uow_factory() as uow:
            order = uow.pedidos.get_with_items(order_id)
            if order is None:
                raise EntityNotFound("Pedido no encontrado")
            if order.usuario_id != actor.id:
                raise ResourceForbidden(
                    "No tenés permiso para cancelar este pedido"
                )
            if order.estado != "PENDIENTE":
                raise BusinessRuleViolation(
                    "Solo se pueden cancelar pedidos en estado PENDIENTE"
                )

            self._restore_stock(uow, order_id)
            order.estado = "CANCELADO"
            order.updated_at = datetime.now(timezone.utc)
            uow.session.add(order)
            uow.session.flush()
            return self._read(order)

    def summary(self) -> ResumenPedidos:
        with self.uow_factory() as uow:
            counts = {
                state: uow.pedidos.count_by_estado(state)
                for state in TRANSICIONES_VALIDAS
            }

            now = datetime.now(timezone.utc)
            start_of_day = datetime.combine(
                now.date(),
                time.min,
                tzinfo=timezone.utc,
            )
            today_count = uow.pedidos.count_created_since(start_of_day)
            revenue = uow.pedidos.sum_total_by_estado("ENTREGADO")

            return ResumenPedidos(
                pendientes=counts["PENDIENTE"],
                en_preparacion=counts["EN_PREPARACION"],
                entregados=counts["ENTREGADO"],
                cancelados=counts["CANCELADO"],
                pedidos_hoy=today_count,
                ingresos_entregados=revenue,
            )