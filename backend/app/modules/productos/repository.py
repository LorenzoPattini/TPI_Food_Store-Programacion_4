from sqlmodel import select
from app.core.base_repository import BaseRepository
from app.modules.productos.models import Producto
class ProductoRepository(BaseRepository[Producto]):
 def __init__(self,session): super().__init__(session,Producto)
 def search(self,q=None,categoria_id=None,disponible=None):
  stmt=select(Producto).where(Producto.activo==True)
  if q: stmt=stmt.where(Producto.nombre.ilike(f"%{q}%"))
  if categoria_id: stmt=stmt.where(Producto.categoria_id==categoria_id)
  if disponible is not None: stmt=stmt.where(Producto.disponible==disponible)
  return self.session.exec(stmt)