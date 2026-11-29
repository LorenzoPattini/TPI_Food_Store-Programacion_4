from fastapi import HTTPException
from sqlmodel import select
from app.modules.productos.models import Producto
from app.modules.productos.unit_of_work import ProductoUnitOfWork
from app.modules.categorias.models import Categoria
class ProductoService:
 def __init__(self,uow=ProductoUnitOfWork): self.uow=uow
 def list(self,skip=0,limit=20,search=None,categoria_id=None,disponible=None):
  with self.uow() as u:
   stmt=select(Producto).where(Producto.activo==True)
   if search: stmt=stmt.where(Producto.nombre.ilike(f'%{search}%'))
   if categoria_id: stmt=stmt.where(Producto.categoria_id==categoria_id)
   if disponible is not None: stmt=stmt.where(Producto.disponible==disponible)
   total=len(u.session.exec(stmt).all()); items=u.session.exec(stmt.offset(skip).limit(limit)).all()
   return {"total":total,"items":[self.serialize(u.session,p) for p in items]}
 def serialize(self,session,p):
  c=session.get(Categoria,p.categoria_id)
  return {"id":p.id,"categoria_id":p.categoria_id,"nombre":p.nombre,"descripcion":p.descripcion,"precio_base":p.precio_base,"imagen_url":p.imagen_url,"stock":p.stock,"disponible":p.disponible,"activo":p.activo,"categoria":{"id":c.id,"nombre":c.nombre,"descripcion":c.descripcion,"activo":c.activo} if c else None}
 def get(self,id):
  with self.uow() as u:
   p=u.productos.get_by_id(id)
   if not p or not p.activo: raise HTTPException(404,"Producto no encontrado")
   return self.serialize(u.session,p)
 def create(self,data):
  with self.uow() as u:
   c=u.session.get(Categoria,data.categoria_id)
   if not c or not c.activo: raise HTTPException(404,"Categoría no encontrada")
   p=Producto(**data.model_dump()); u.productos.add(p); u.session.flush(); return self.serialize(u.session,p)
 def update(self,id,data):
  with self.uow() as u:
   p=u.productos.get_by_id(id)
   if not p or not p.activo: raise HTTPException(404,"Producto no encontrado")
   values=data.model_dump(exclude_unset=True)
   if 'categoria_id' in values:
    c=u.session.get(Categoria,values['categoria_id'])
    if not c or not c.activo: raise HTTPException(404,"Categoría no encontrada")
   for k,v in values.items(): setattr(p,k,v)
   u.session.add(p); u.session.flush(); return self.serialize(u.session,p)
 def stock(self,id,data): return self.update(id,data)
 def delete(self,id):
  with self.uow() as u:
   p=u.productos.get_by_id(id)
   if not p or not p.activo: raise HTTPException(404,"Producto no encontrado")
   p.activo=False; u.session.add(p); u.session.flush()