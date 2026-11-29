from typing import Generic, TypeVar, Type
from sqlmodel import Session, select
T=TypeVar('T')
class BaseRepository(Generic[T]):
 def __init__(self, session: Session, model: Type[T]): self.session, self.model = session, model
 def get_by_id(self, id): return self.session.get(self.model,id)
 def get_all(self): return list(self.session.exec(select(self.model)).all())
 def add(self,obj): self.session.add(obj); self.session.flush(); return obj
 def delete(self,obj): self.session.delete(obj)
