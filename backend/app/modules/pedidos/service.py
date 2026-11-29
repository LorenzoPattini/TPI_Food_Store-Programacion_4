from datetime import datetime,timezone
from fastapi import HTTPException
from sqlmodel import select
from app.modules.pedidos.models import Pedido,DetallePedido
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork
from app.modules.productos.models import Producto
TRANS={'PENDIENTE':['EN_PREPARACION','CANCELADO'],'EN_PREPARACION':['ENTREGADO','CANCELADO'],'ENTREGADO':[],'CANCELADO':[]}
class PedidoService:
 def __init__(self,uow=PedidoUnitOfWork): self.uow=uow
 def create(self,uid,data):
  with self.uow() as u:
   ids=[i.producto_id for i in data.items]
   if len(ids)!=len(set(ids)): raise HTTPException(400,"Producto repetido en el pedido")
   order=Pedido(usuario_id=uid,forma_pago=data.forma_pago,direccion_entrega=data.direccion_entrega,notas=data.notas,total=0)
   u.session.add(order); u.session.flush(); total=0
   for item in data.items:
    p=u.productos.get_by_id(item.producto_id)
    if not p or not p.activo: raise HTTPException(404,"Producto inexistente o inactivo")
    if not p.disponible: raise HTTPException(400,"Producto no disponible")
    if p.stock<item.cantidad: raise HTTPException(400,"Stock insuficiente")
    p.stock-=item.cantidad; u.session.add(p)
    subtotal=p.precio_base*item.cantidad; total+=subtotal
    u.session.add(DetallePedido(pedido_id=order.id,producto_id=p.id,cantidad=item.cantidad,nombre_producto=p.nombre,precio_unitario=p.precio_base,subtotal=subtotal))
   order.total=total; u.session.add(order); u.session.flush(); return self.read(u.session,order)
 def read(self,session,o):
  lines=session.exec(select(DetallePedido).where(DetallePedido.pedido_id==o.id)).all()
  return {"id":o.id,"usuario_id":o.usuario_id,"estado":o.estado,"forma_pago":o.forma_pago,"direccion_entrega":o.direccion_entrega,"notas":o.notas,"total":o.total,"created_at":o.created_at,"updated_at":o.updated_at,"items":[{"producto_id":x.producto_id,"nombre_producto":x.nombre_producto,"precio_unitario":x.precio_unitario,"cantidad":x.cantidad,"subtotal":x.subtotal} for x in lines]}
 def list(self,actor,skip=0,limit=20,estado=None):
  with self.uow() as u:
   stmt=select(Pedido)
   if actor.role!='admin': stmt=stmt.where(Pedido.usuario_id==actor.id)
   if estado: stmt=stmt.where(Pedido.estado==estado)
   rows=u.session.exec(stmt.order_by(Pedido.created_at.desc())).all(); return {"total":len(rows),"items":[self.read(u.session,o) for o in rows[skip:skip+limit] ]}
 def get(self,id,actor):
  with self.uow() as u:
   o=u.pedidos.get_by_id(id)
   if not o: raise HTTPException(404,"Pedido no encontrado")
   if actor.role!='admin' and o.usuario_id!=actor.id: raise HTTPException(403,"Pedido ajeno")
   return self.read(u.session,o)
 def change(self,id,actor,state):
  with self.uow() as u:
   o=u.pedidos.get_by_id(id)
   if not o: raise HTTPException(404,"Pedido no encontrado")
   if actor.role!='admin' and (o.usuario_id!=actor.id or o.estado!='PENDIENTE' or state!='CANCELADO'): raise HTTPException(403,"Pedido ajeno o no cancelable")
   if state not in TRANS[o.estado]: raise HTTPException(400,"Transición inválida")
   if state=='CANCELADO':
    lines=u.session.exec(select(DetallePedido).where(DetallePedido.pedido_id==id)).all()
    for line in lines:
     p=u.productos.get_by_id(line.producto_id)
     if p: p.stock+=line.cantidad; u.session.add(p)
   o.estado=state; o.updated_at=datetime.now(timezone.utc); u.session.add(o); u.session.flush(); return self.read(u.session,o)
 def summary(self):
  with self.uow() as u:
   counts={s:len(u.session.exec(select(Pedido).where(Pedido.estado==s)).all()) for s in TRANS}
   today=datetime.now().date(); todays=len(u.session.exec(select(Pedido).where(Pedido.created_at>=datetime.combine(today,datetime.min.time(),tzinfo=timezone.utc))).all())
   revenue=sum(p.total for p in u.session.exec(select(Pedido).where(Pedido.estado=='ENTREGADO')).all())
   return {"pendientes":counts['PENDIENTE'],"en_preparacion":counts['EN_PREPARACION'],"entregados":counts['ENTREGADO'],"cancelados":counts['CANCELADO'],"pedidos_hoy":todays,"ingresos_entregados":revenue}