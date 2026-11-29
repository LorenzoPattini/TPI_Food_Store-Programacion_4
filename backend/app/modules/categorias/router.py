from fastapi import APIRouter,Depends,Response
from app.core.deps import require_role
from app.modules.categorias.schemas import CategoriaCreate,CategoriaUpdate,CategoriaRead
from app.modules.categorias.service import CategoriaService

router=APIRouter(prefix="/categorias",tags=["Categorías"]); svc=CategoriaService()

@router.get("",response_model=list[CategoriaRead])
def list_categories(): return svc.list()


@router.get("/{id}",response_model=CategoriaRead)
def get_category(id:int): return svc.get(id)


@router.post("",response_model=CategoriaRead,status_code=201)
def create(data:CategoriaCreate,user=Depends(require_role("admin"))): return svc.create(data)


@router.put("/{id}",response_model=CategoriaRead)
def update(id:int,data:CategoriaUpdate,user=Depends(require_role("admin"))): return svc.update(id,data)


@router.delete("/{id}",status_code=204)
def delete(id:int,user=Depends(require_role("admin"))): svc.delete(id); return Response(status_code=204)
