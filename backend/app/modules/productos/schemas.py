from pydantic import ConfigDict, field_validator
from sqlmodel import Field, SQLModel

from app.modules.categorias.schemas import CategoriaRead


class ProductoCreate(SQLModel):
    categoria_id: int = Field(gt=0)
    nombre: str = Field(min_length=1, max_length=150)
    descripcion: str | None = None
    precio_base: float = Field(ge=0)
    imagen_url: str | None = None
    stock: int = Field(default=0, ge=0)
    disponible: bool = True


class ProductoUpdate(SQLModel):
    categoria_id: int | None = Field(default=None, gt=0)
    nombre: str | None = Field(default=None, min_length=1, max_length=150)
    descripcion: str | None = None
    precio_base: float | None = Field(default=None, ge=0)
    imagen_url: str | None = None
    stock: int | None = Field(default=None, ge=0)
    disponible: bool | None = None

    @field_validator(
        "categoria_id",
        "nombre",
        "precio_base",
        "stock",
        "disponible",
    )
    @classmethod
    def no_permitir_nulos_en_campos_obligatorios(cls, value):
        # Al ser opcionales, estos campos pueden omitirse en un PUT parcial,
        # pero no deben enviarse explícitamente como null.
        if value is None:
            raise ValueError("El campo no puede ser nulo")
        return value


class ProductoStockUpdate(SQLModel):
    stock: int = Field(ge=0)
    disponible: bool


class ProductoRead(SQLModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    categoria_id: int
    nombre: str
    descripcion: str | None
    precio_base: float
    imagen_url: str | None
    stock: int
    disponible: bool
    activo: bool
    categoria: CategoriaRead | None = None


class ProductosPaginados(SQLModel):
    total: int
    items: list[ProductoRead]