from fastapi import APIRouter, Depends, HTTPException, Query, Response

from app.core.deps import require_role
from app.core.domain_errors import DomainError
from app.core.http_errors import to_http_exception
from app.modules.productos.schemas import (
    ProductoCreate,
    ProductoRead,
    ProductoStockUpdate,
    ProductoUpdate,
    ProductosPaginados,
)
from app.modules.productos.service import ProductoService

router = APIRouter(prefix="/productos", tags=["Productos"])


def get_producto_service() -> ProductoService:
    return ProductoService()


def _translate(error: DomainError) -> HTTPException:
    return to_http_exception(error)


@router.get("", response_model=ProductosPaginados)
def list_products(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    search: str | None = None,
    categoria_id: int | None = Query(default=None, ge=1),
    disponible: bool | None = None,
    service: ProductoService = Depends(get_producto_service),
):
    return service.list(skip, limit, search, categoria_id, disponible)


@router.get("/{product_id}", response_model=ProductoRead)
def get_product(
    product_id: int,
    service: ProductoService = Depends(get_producto_service),
):
    try:
        return service.get(product_id)
    except DomainError as error:
        raise _translate(error) from error


@router.post("", response_model=ProductoRead, status_code=201)
def create_product(
    data: ProductoCreate,
    _admin=Depends(require_role("admin")),
    service: ProductoService = Depends(get_producto_service),
):
    try:
        return service.create(data)
    except DomainError as error:
        raise _translate(error) from error


@router.put("/{product_id}", response_model=ProductoRead)
def update_product(
    product_id: int,
    data: ProductoUpdate,
    _admin=Depends(require_role("admin")),
    service: ProductoService = Depends(get_producto_service),
):
    try:
        return service.update(product_id, data)
    except DomainError as error:
        raise _translate(error) from error


@router.patch("/{product_id}/stock", response_model=ProductoRead)
def update_product_stock(
    product_id: int,
    data: ProductoStockUpdate,
    _admin=Depends(require_role("admin")),
    service: ProductoService = Depends(get_producto_service),
):
    try:
        return service.update_stock(product_id, data)
    except DomainError as error:
        raise _translate(error) from error


@router.delete("/{product_id}", status_code=204)
def delete_product(
    product_id: int,
    _admin=Depends(require_role("admin")),
    service: ProductoService = Depends(get_producto_service),
):
    try:
        service.delete(product_id)
    except DomainError as error:
        raise _translate(error) from error
    return Response(status_code=204)