from fastapi import APIRouter, Depends, HTTPException, Response

from app.core.deps import require_role
from app.core.domain_errors import DomainError
from app.core.http_errors import to_http_exception
from app.modules.categorias.schemas import CategoriaCreate, CategoriaRead, CategoriaUpdate
from app.modules.categorias.service import CategoriaService

router = APIRouter(prefix="/categorias", tags=["Categorías"])


def get_categoria_service() -> CategoriaService:
    return CategoriaService()


def _translate(error: DomainError) -> HTTPException:
    return to_http_exception(error)


@router.get("", response_model=list[CategoriaRead])
def list_categories(service: CategoriaService = Depends(get_categoria_service)):
    return service.list()


@router.get("/{category_id}", response_model=CategoriaRead)
def get_category(
    category_id: int,
    service: CategoriaService = Depends(get_categoria_service),
):
    try:
        return service.get(category_id)
    except DomainError as error:
        raise _translate(error) from error


@router.post("", response_model=CategoriaRead, status_code=201)
def create_category(
    data: CategoriaCreate,
    _admin=Depends(require_role("admin")),
    service: CategoriaService = Depends(get_categoria_service),
):
    try:
        return service.create(data)
    except DomainError as error:
        raise _translate(error) from error


@router.put("/{category_id}", response_model=CategoriaRead)
def update_category(
    category_id: int,
    data: CategoriaUpdate,
    _admin=Depends(require_role("admin")),
    service: CategoriaService = Depends(get_categoria_service),
):
    try:
        return service.update(category_id, data)
    except DomainError as error:
        raise _translate(error) from error


@router.delete("/{category_id}", status_code=204)
def delete_category(
    category_id: int,
    _admin=Depends(require_role("admin")),
    service: CategoriaService = Depends(get_categoria_service),
):
    try:
        service.delete(category_id)
    except DomainError as error:
        raise _translate(error) from error
    return Response(status_code=204)