from sqlmodel import SQLModel,Field
from typing import Literal
class ItemPedidoCreate(SQLModel): producto_id:int; cantidad:int=Field(ge=1)
class PedidoCreate(SQLModel): items:list[ItemPedidoCreate]=Field(min_length=1); forma_pago:Literal['EFECTIVO','TRANSFERENCIA']; direccion_entrega:str=Field(min_length=5,max_length=200); notas:str|None=None
class CambioEstado(SQLModel): estado:Literal['PENDIENTE','EN_PREPARACION','ENTREGADO','CANCELADO']