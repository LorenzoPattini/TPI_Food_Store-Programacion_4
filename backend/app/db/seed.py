from sqlmodel import Session, select

from app.core.database import create_all_tables, engine
from app.core.security import hash_password
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto
from app.modules.usuarios.models import Usuario


def seed_database() -> None:
    """Create the database tables and insert the initial data if it is missing."""
    create_all_tables()

    with Session(engine) as session:
        admin = session.exec(
            select(Usuario).where(Usuario.username == "admin")
        ).first()

        if admin is None:
            admin = Usuario(
                username="admin",
                full_name="Administrador Food Store",
                email="admin@foodstore.local",
                hashed_password=hash_password("Admin1234!"),
                role="admin",
                disabled=False,
            )
            session.add(admin)

        category_definitions = [
            ("Hamburguesas", "Hamburguesas artesanales"),
            ("Pizzas", "Pizzas recién horneadas"),
            ("Bebidas", "Bebidas y refrescos"),
        ]

        categories: dict[str, Categoria] = {}
        for name, description in category_definitions:
            category = session.exec(
                select(Categoria).where(Categoria.nombre == name)
            ).first()

            if category is None:
                category = Categoria(
                    nombre=name,
                    descripcion=description,
                    activo=True,
                )
                session.add(category)
                session.flush()

            categories[name] = category

        # name, category, price, description, stock, image URL
        product_definitions = [
            (
                "Hamburguesa clásica", "Hamburguesas", 8500,
                "Carne, queso, lechuga y tomate", 12,
                "https://scontent.fush1-1.fna.fbcdn.net/v/t39.30808-6/462836264_9048265205205772_8057123711469400719_n.png?stp=dst-jpg_tt6&cstp=mx460x413&ctp=s460x413&_nc_cat=100&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=cf85f3&_nc_ohc=TkY4nDQO9sYQ7kNvwHeNT4Y&_nc_oc=AdqlY0_l9gBTse_2HQHNsl9YmNsF0O9zQ-2Rixt36Jjns0mWh28b99tUX32AMgQoASs&_nc_zt=23&_nc_ht=scontent.fush1-1.fna&_nc_gid=H5vuw7UZANYpSsKjg4MjnA&_nc_ss=7b389&oh=00_AQXlyEOSKVR035lSbx_mgJntLc7QBNwDeX1gFLG8DhMdSg&oe=6B11314C",
            ),
            (
                "Doble cheddar", "Hamburguesas", 10500,
                "Doble medallón y cheddar", 8,
                "https://bcnresto.com/img/002189/00000009.jpg?1",
            ),
            (
                "Hamburguesa veggie", "Hamburguesas", 7800,
                "Medallón vegetal", 7,
                "https://hips.hearstapps.com/hmg-prod/images/hamburguesa-vegana-elle-gourmet-64f23bb3e2b4e.jpg?crop=1.00xw:1.00xh;0,0",
            ),
            (
                "Pizza muzzarella", "Pizzas", 9500,
                "Muzzarella, salsa y aceitunas", 10,
                "https://foodit.lanacion.com.ar/resizer/v2/-OOYKN3HEDJFQXF3SOECAICFQWQ.jpg?auth=0f40a359db815154c30b0a689942817b35c4526464fff89970d39e1a625914d9&width=880&height=586&quality=70&smart=true",
            ),
            (
                "Pizza napolitana", "Pizzas", 11000,
                "Muzzarella, tomate y ajo", 9,
                "https://cocinaconlaura.es/wp-content/uploads/2013/10/Pizza-Napolitana-apaisada.jpg",
            ),
            (
                "Pizza fugazzeta", "Pizzas", 12000,
                "Muzzarella y cebolla", 6,
                "https://maxipasta.com.ar/wp-content/uploads/2023/12/fugazzeta-rellena-1.jpg",
            ),
            (
                "Gaseosa cola", "Bebidas", 2200,
                "Botella 500 ml", 30,
                "https://jumboargentina.vtexassets.com/arquivos/ids/881682-1200-auto?v=638919057881800000&width=1200&height=auto&aspect=true",
            ),
            (
                "Agua mineral", "Bebidas", 1500,
                "Botella 500 ml", 25,
                "https://masonlineprod.vtexassets.com/arquivos/ids/304911-1200-auto?v=638688378385230000&width=1200&height=auto&aspect=true",
            ),
        ]

        for name, category_name, price, description, stock, image_url in product_definitions:
            product = session.exec(
                select(Producto).where(Producto.nombre == name)
            ).first()

            if product is None:
                category = categories[category_name]
                if category.id is None:
                    raise RuntimeError(
                        f"No se pudo obtener el ID de la categoría {category_name!r}."
                    )

                session.add(
                    Producto(
                        categoria_id=category.id,
                        nombre=name,
                        descripcion=description,
                        precio_base=price,
                        imagen_url=image_url,
                        stock=stock,
                        disponible=True,
                        activo=True,
                    )
                )
            elif not product.imagen_url:
                # Complete missing URLs without overwriting an image edited by an admin.
                product.imagen_url = image_url
                session.add(product)

        session.commit()

    print("Seed Food Store listo (admin, categorías y productos con imágenes).")


if __name__ == "__main__":
    seed_database()