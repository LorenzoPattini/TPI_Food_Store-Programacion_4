import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../shared/api/client';
import { useCart } from '../../store/cartStore';
import type { Category, Paginated, Product } from '../types';
import { money } from '../types';

const PAGE_SIZE = 9;

export default function CatalogPage() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [skip, setSkip] = useState(0);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState('');

  const buttonTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addToCart = useCart((state) => state.add);

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<Category[]>('/categorias')).data,
  });

  const productsQuery = useQuery({
    queryKey: ['products', search, categoryId, skip],
    queryFn: async () =>
      (
        await api.get<Paginated<Product>>('/productos', {
          params: {
            skip,
            limit: PAGE_SIZE,
            search: search.trim() || undefined,
            categoria_id: categoryId || undefined,
          },
        })
      ).data,
  });

  useEffect(() => {
    return () => {
      if (buttonTimeoutRef.current) clearTimeout(buttonTimeoutRef.current);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  const handleAddToCart = (product: Product) => {
    addToCart({
      producto_id: product.id,
      nombre: product.nombre,
      precio_unitario: product.precio_base,
      cantidad: 1,
    });

    setRecentlyAddedId(product.id);
    setToastMessage(`${product.nombre} agregado al carrito`);

    if (buttonTimeoutRef.current) clearTimeout(buttonTimeoutRef.current);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);

    buttonTimeoutRef.current = setTimeout(() => {
      setRecentlyAddedId((currentId) =>
        currentId === product.id ? null : currentId,
      );
    }, 950);

    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2200);
  };

  const total = productsQuery.data?.total ?? 0;
  const products = productsQuery.data?.items ?? [];

  return (
    <section className="space-y-5">
      {toastMessage && (
        <div className="cart-toast" role="status" aria-live="polite">
          <span className="cart-toast-icon" aria-hidden="true">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="panel bg-gradient-to-r from-[#eef4ff] to-white">
        <h1 className="text-3xl font-extrabold">Nuestro menú</h1>
        <p className="mt-2 text-slate-600">Preparado al momento, elegí tus favoritos.</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <input
            className="min-w-56 flex-1"
            placeholder="Buscar productos..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setSkip(0);
            }}
          />
          <select
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setSkip(0);
            }}
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {categoriesQuery.data?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {categoriesQuery.isError && (
        <p role="alert" className="panel text-sm text-rose-700">
          No se pudieron cargar las categorías.
        </p>
      )}

      {productsQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="panel h-64 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : productsQuery.isError ? (
        <div role="alert" className="panel text-rose-700">
          No se pudieron cargar los productos. Comprobá que el backend esté funcionando.
        </div>
      ) : products.length === 0 ? (
        <div className="panel py-10 text-center">
          <h2 className="font-semibold">No hay productos disponibles</h2>
          <p className="mt-1 text-sm text-slate-500">
            Probá cambiar la búsqueda o seleccionar otra categoría.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const wasRecentlyAdded = recentlyAddedId === product.id;

            return (
              <article
                className={`panel flex flex-col ${wasRecentlyAdded ? 'product-added' : ''}`}
                key={product.id}
              >
                {product.imagen_url ? (
                  <img
                    src={product.imagen_url}
                    className="mb-3 h-44 w-full rounded-xl object-cover"
                    alt={product.nombre}
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="mb-3 flex h-44 items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-400">
                    Sin imagen
                  </div>
                )}

                <h2 className="text-lg font-bold">{product.nombre}</h2>
                <p className="text-xs text-slate-500">
                  {product.categoria?.nombre ??
                    categoriesQuery.data?.find((item) => item.id === product.categoria_id)?.nombre}
                </p>
                <p className="my-2 flex-1 text-sm text-slate-600">
                  {product.descripcion || 'Sin descripción.'}
                </p>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <strong className="text-lg">{money(product.precio_base)}</strong>
                  <button
                    type="button"
                    className={`btn ${wasRecentlyAdded ? 'btn-added' : ''}`}
                    disabled={!product.disponible || product.stock < 1}
                    onClick={() => handleAddToCart(product)}
                    aria-label={`Agregar ${product.nombre} al carrito`}
                  >
                    {wasRecentlyAdded
                      ? '✓ ¡Agregado!'
                      : product.disponible && product.stock > 0
                        ? 'Agregar'
                        : 'Sin stock'}
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-500">Stock: {product.stock}</p>
              </article>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          className="btn-alt"
          disabled={skip === 0 || productsQuery.isFetching}
          onClick={() => setSkip((current) => Math.max(0, current - PAGE_SIZE))}
        >
          Anterior
        </button>
        <span className="text-sm text-slate-600">
          {total === 0 ? 0 : skip + 1}–{Math.min(skip + PAGE_SIZE, total)} de {total}
        </span>
        <button
          type="button"
          className="btn-alt"
          disabled={skip + PAGE_SIZE >= total || productsQuery.isFetching}
          onClick={() => setSkip((current) => current + PAGE_SIZE)}
        >
          Siguiente
        </button>
      </div>
    </section>
  );
}