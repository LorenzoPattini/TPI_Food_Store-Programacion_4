from fastapi import APIRouter,Depends
from app.core.deps import get_current_active_user,require_role
from app.modules.pedidos.schemas import PedidoCreate,CambioEstado
from app.modules.pedidos.service import PedidoService
router=APIRouter(prefix="/pedidos",tags=["Pedidos"]); svc=PedidoService()
@router.post("",status_code=201)
def create(data:PedidoCreate,user=Depends(get_current_active_user)): return svc.create(user.id,data)
@router.get("")
def list_orders(skip:int=0,limit:int=20,estado:str|None=None,user=Depends(get_current_active_user)): return svc.list(user,skip,limit,estado)
@router.get("/resumen")
def summary(user=Depends(require_role("admin"))): return svc.summary()
@router.get("/{id}")
def get_order(id:int,user=Depends(get_current_active_user)): return svc.get(id,user)
@router.patch("/{id}")
def change_order(id:int,data:CambioEstado,user=Depends(get_current_active_user)): return svc.change(id,user,data.estado)
