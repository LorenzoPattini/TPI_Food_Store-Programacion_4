from sqlmodel import SQLModel, create_engine, Session
from app.core.config import settings
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(settings.DATABASE_URL, connect_args=connect_args, echo=False)
def create_all_tables():
    from app.modules.usuarios.models import Usuario
    from app.modules.categorias.models import Categoria
    from app.modules.productos.models import Producto
    from app.modules.pedidos.models import Pedido, DetallePedido
    SQLModel.metadata.create_all(engine)
def session_factory():
    with Session(engine) as session: yield session