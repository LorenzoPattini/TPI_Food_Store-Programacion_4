from app.core.domain_errors import EntityNotFound
from app.modules.categorias.models import Categoria
from app.modules.categorias.schemas import CategoriaRead
from app.modules.productos.models import Producto
from app.modules.productos.schemas import (
    ProductoCreate,
    ProductoRead,
    ProductoStockUpdate,
    ProductoUpdate,
    ProductosPaginados,
)
from app.modules.productos.unit_of_work import ProductoUnitOfWork


class ProductoService:
    def __init__(self, uow_factory=ProductoUnitOfWork) -> None:
        self.uow_factory = uow_factory

    @staticmethod
    def serialize(category: Categoria | None, product: Producto) -> ProductoRead:
        category_data = (
            CategoriaRead.model_validate(category)
            if category is not None
            else None
        )

        return ProductoRead(
            id=product.id,
            categoria_id=product.categoria_id,
            nombre=product.nombre,
            descripcion=product.descripcion,
            precio_base=product.precio_base,
            imagen_url=product.imagen_url,
            stock=product.stock,
            disponible=product.disponible,
            activo=product.activo,
            categoria=category_data,
        )

    def list(
        self,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None,
    ) -> ProductosPaginados:
        with self.uow_factory() as uow:
            total, products = uow.productos.search_page(
                search=search,
                categoria_id=categoria_id,
                disponible=disponible,
                skip=skip,
                limit=limit,
            )
            return ProductosPaginados(
                total=total,
                items=[
                    self.serialize(
                        uow.categorias.get_by_id(product.categoria_id),
                        product,
                    )
                    for product in products
                ],
            )

    def get(self, product_id: int) -> ProductoRead:
        with self.uow_factory() as uow:
            product = uow.productos.get_by_id(product_id)
            if product is None or not product.activo:
                raise EntityNotFound("Producto no encontrado")
            category = uow.categorias.get_by_id(product.categoria_id)
            return self.serialize(category, product)

    def create(self, data: ProductoCreate) -> ProductoRead:
        with self.uow_factory() as uow:
            category = uow.categorias.get_by_id(data.categoria_id)
            if category is None or not category.activo:
                raise EntityNotFound("Categoría inexistente o dada de baja")

            product = Producto(**data.model_dump())
            uow.productos.add(product)
            uow.session.flush()
            return self.serialize(category, product)

    def update(self, product_id: int, data: ProductoUpdate) -> ProductoRead:
        with self.uow_factory() as uow:
            product = uow.productos.get_by_id(product_id)
            if product is None or not product.activo:
                raise EntityNotFound("Producto no encontrado")

            values = data.model_dump(exclude_unset=True)
            if "categoria_id" in values:
                category = uow.categorias.get_by_id(values["categoria_id"])
                if category is None or not category.activo:
                    raise EntityNotFound("Categoría inexistente o dada de baja")

            for field, value in values.items():
                setattr(product, field, value)

            uow.session.add(product)
            uow.session.flush()
            category = uow.categorias.get_by_id(product.categoria_id)
            return self.serialize(category, product)

    def update_stock(
        self,
        product_id: int,
        data: ProductoStockUpdate,
    ) -> ProductoRead:
        with self.uow_factory() as uow:
            product = uow.productos.get_by_id(product_id)
            if product is None or not product.activo:
                raise EntityNotFound("Producto no encontrado")

            product.stock = data.stock
            product.disponible = data.disponible
            uow.session.add(product)
            uow.session.flush()
            category = uow.categorias.get_by_id(product.categoria_id)
            return self.serialize(category, product)

    def delete(self, product_id: int) -> None:
        with self.uow_factory() as uow:
            product = uow.productos.get_by_id(product_id)
            if product is None or not product.activo:
                raise EntityNotFound("Producto no encontrado")

            product.activo = False
            uow.session.add(product)
            uow.session.flush()