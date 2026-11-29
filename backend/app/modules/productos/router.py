from fastapi import APIRouter,Depends,Response
from app.core.deps import require_role
from app.modules.productos.schemas import ProductoCreate,ProductoUpdate,ProductoStockUpdate,ProductoRead
from app.modules.productos.service import ProductoService

router=APIRouter(prefix="/productos",tags=["Productos"]); svc=ProductoService()

@router.get("")
def list_products(skip:int=0,limit:int=20,search:str|None=None,categoria_id:int|None=None,disponible:bool|None=None): return svc.list(skip,limit,search,categoria_id,disponible)

@router.get("/{id}")
def get_product(id:int): return svc.get(id)

@router.post("",status_code=201)
def create(data:ProductoCreate,user=Depends(require_role("admin"))): return svc.create(data)

@router.put("/{id}")
def update(id:int,data:ProductoUpdate,user=Depends(require_role("admin"))): return svc.update(id,data)

@router.patch("/{id}/stock")
def stock(id:int,data:ProductoStockUpdate,user=Depends(require_role("admin"))): return svc.stock(id,data)

@router.delete("/{id}",status_code=204)
def delete(id:int,user=Depends(require_role("admin"))): svc.delete(id); return Response(status_code=204)