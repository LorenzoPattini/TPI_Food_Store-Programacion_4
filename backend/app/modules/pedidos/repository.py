from app.core.base_repository import BaseRepository
from app.modules.pedidos.models import Pedido
from sqlmodel import select
class PedidoRepository(BaseRepository[Pedido]):
 def __init__(self,session): super().__init__(session,Pedido)
 def list_by_usuario(self,uid): return self.session.exec(select(Pedido).where(Pedido.usuario_id==uid)).all()
 def count_by_estado(self,estado): return len(self.session.exec(select(Pedido).where(Pedido.estado==estado)).all())