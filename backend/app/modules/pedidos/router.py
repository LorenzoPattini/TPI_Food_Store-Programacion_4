from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.deps import get_current_active_user, require_role
from app.core.domain_errors import DomainError
from app.core.http_errors import to_http_exception
from app.modules.pedidos.schemas import (
    CambioEstado,
    EstadoPedido,
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from app.modules.pedidos.service import PedidoService

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])


def get_pedido_service() -> PedidoService:
    return PedidoService()


def _translate(error: DomainError) -> HTTPException:
    return to_http_exception(error)


@router.post("", response_model=PedidoRead, status_code=201)
def create_order(
    data: PedidoCreate,
    user=Depends(get_current_active_user),
    service: PedidoService = Depends(get_pedido_service),
):
    try:
        return service.create(user.id, data)
    except DomainError as error:
        raise _translate(error) from error


@router.get("", response_model=PedidosPaginados)
def list_orders(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    estado: EstadoPedido | None = None,
    user=Depends(get_current_active_user),
    service: PedidoService = Depends(get_pedido_service),
):
    return service.list(user, skip, limit, estado)


# La ruta fija debe declararse antes de /{order_id}.
@router.get("/resumen", response_model=ResumenPedidos)
def get_summary(
    _admin=Depends(require_role("admin")),
    service: PedidoService = Depends(get_pedido_service),
):
    return service.summary()


@router.get("/{order_id}", response_model=PedidoRead)
def get_order(
    order_id: int,
    user=Depends(get_current_active_user),
    service: PedidoService = Depends(get_pedido_service),
):
    try:
        return service.get(order_id, user)
    except DomainError as error:
        raise _translate(error) from error


@router.patch("/{order_id}/estado", response_model=PedidoRead)
def change_order_state(
    order_id: int,
    data: CambioEstado,
    _admin=Depends(require_role("admin")),
    service: PedidoService = Depends(get_pedido_service),
):
    try:
        return service.change_state(order_id, data.estado)
    except DomainError as error:
        raise _translate(error) from error


@router.patch("/{order_id}/cancelar", response_model=PedidoRead)
def cancel_own_order(
    order_id: int,
    user=Depends(get_current_active_user),
    service: PedidoService = Depends(get_pedido_service),
):
    try:
        return service.cancel_own(order_id, user)
    except DomainError as error:
        raise _translate(error) from error