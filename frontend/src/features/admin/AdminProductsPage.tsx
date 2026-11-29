import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useForm } from '@tanstack/react-form';
import { api, errorText } from '../../shared/api/client';
import type { Category, Paginated, Product, ProductFormValues, ProductPayload } from '../types';
import { money } from '../types';

const column = createColumnHelper<Product>();

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Product | null>(null);
  const [message, setMessage] = useState('');

  const categoriesQuery = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await api.get<Category[]>('/categorias')).data,
  });

  const productsQuery = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () =>
      (await api.get<Paginated<Product>>('/productos', { params: { skip: 0, limit: 100 } })).data,
  });

  const saveProduct = useMutation({
    mutationFn: async (input: { id?: number; data: ProductPayload }) =>
      input.id
        ? api.put<Product>(`/productos/${input.id}`, input.data)
        : api.post<Product>('/productos', input.data),
    onSuccess: async () => {
      setMessage(editing ? 'Producto actualizado.' : 'Producto creado.');
      setEditing(null);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => setMessage(errorText(error)),
  });

  const updateStock = useMutation({
    mutationFn: async (input: { id: number; stock: number; disponible: boolean }) =>
      api.patch<Product>(`/productos/${input.id}/stock`, {
        stock: input.stock,
        disponible: input.disponible,
      }),
    onSuccess: async () => {
      setMessage('Stock y disponibilidad actualizados.');
      await queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => setMessage(errorText(error)),
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: number) => api.delete(`/productos/${id}`),
    onSuccess: async () => {
      setMessage('Producto dado de baja.');
      await queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => setMessage(errorText(error)),
  });

  const form = useForm({
    defaultValues: {
      categoria_id: 0,
      nombre: '',
      descripcion: '',
      precio_base: 0,
      imagen_url: '',
      stock: 0,
      disponible: true,
    },
    onSubmit: async ({ value }) => {
      if (!editing && value.stock <= 0) {
        setMessage('No se puede crear un producto con stock cero. Ingresá al menos 1 unidad.');
        return;
      }
      setMessage('');
      await saveProduct.mutateAsync({
        id: editing?.id,
        data: {
          ...value,
          nombre: value.nombre.trim(),
          descripcion: value.descripcion.trim() || null,
          imagen_url: value.imagen_url.trim() || null,
        },
      });
    },
  });

  useEffect(() => {
    if (!editing && form.state.values.categoria_id === 0 && categoriesQuery.data?.length) {
      form.setFieldValue('categoria_id', categoriesQuery.data[0].id);
    }
  }, [categoriesQuery.data, editing, form]);

  const startEdit = (product: Product) => {
    setEditing(product);
    form.setFieldValue('categoria_id', product.categoria_id);
    form.setFieldValue('nombre', product.nombre);
    form.setFieldValue('descripcion', product.descripcion ?? '');
    form.setFieldValue('precio_base', product.precio_base);
    form.setFieldValue('imagen_url', product.imagen_url ?? '');
    form.setFieldValue('stock', product.stock);
    form.setFieldValue('disponible', product.disponible);
    setMessage('');
  };

  const cancelEdit = () => {
    setEditing(null);
    form.reset();
    if (categoriesQuery.data?.length) {
      form.setFieldValue('categoria_id', categoriesQuery.data[0].id);
    }
    setMessage('');
  };

  const columns = [
    column.accessor('nombre', { header: 'Producto' }),
    column.accessor('precio_base', {
      header: 'Precio',
      cell: (info) => money(info.getValue()),
    }),
    column.accessor('stock', { header: 'Stock' }),
    column.accessor('disponible', {
      header: 'Disponibilidad',
      cell: (info) => (info.getValue() ? 'Disponible' : 'No disponible'),
    }),
    column.display({
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div className="flex flex-wrap gap-2">
            <button className="btn-alt" type="button" onClick={() => startEdit(product)}>
              Editar
            </button>
            <button
              className="btn-alt"
              type="button"
              disabled={updateStock.isPending}
              onClick={() => updateStock.mutate({
                id: product.id,
                stock: product.stock + 5,
                disponible: product.disponible,
              })}
            >
              +5 stock
            </button>
            <button
              className="btn-alt"
              type="button"
              disabled={updateStock.isPending}
              onClick={() => updateStock.mutate({
                id: product.id,
                stock: product.stock,
                disponible: !product.disponible,
              })}
            >
              {product.disponible ? 'Ocultar' : 'Mostrar'}
            </button>
            <button
              className="text-sm font-semibold text-rose-700 underline"
              type="button"
              onClick={() => {
                if (window.confirm(`¿Dar de baja ${product.nombre}?`)) {
                  deleteProduct.mutate(product.id);
                }
              }}
            >
              Baja
            </button>
          </div>
        );
      },
    }),
  ];

  const table = useReactTable({
    data: productsQuery.data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">Gestión de productos</h2>
      {message && <p role="status" className="panel text-sm">{message}</p>}

      <section className="panel">
        <h3 className="text-lg font-bold">{editing ? `Editar: ${editing.nombre}` : 'Nuevo producto'}</h3>
        {categoriesQuery.isLoading ? (
          <p className="mt-3 text-sm">Cargando categorías...</p>
        ) : categoriesQuery.data?.length ? (
          <form
            className="mt-4 grid gap-3 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              event.stopPropagation();
              void form.handleSubmit();
            }}
          >
            <form.Field name="categoria_id">
              {(field) => (
                <label className="block space-y-1">
                  <span className="text-sm font-medium">Categoría</span>
                  <select
                    className="w-full"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(Number(event.target.value))}
                  >
                    {categoriesQuery.data?.map((category) => (
                      <option key={category.id} value={category.id}>{category.nombre}</option>
                    ))}
                  </select>
                </label>
              )}
            </form.Field>

            <form.Field name="nombre">
              {(field) => (
                <label className="block space-y-1">
                  <span className="text-sm font-medium">Nombre</span>
                  <input className="w-full" value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} required />
                </label>
              )}
            </form.Field>

            <form.Field name="descripcion">
              {(field) => (
                <label className="block space-y-1">
                  <span className="text-sm font-medium">Descripción</span>
                  <input className="w-full" value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />
                </label>
              )}
            </form.Field>

            <form.Field name="imagen_url">
              {(field) => (
                <label className="block space-y-1">
                  <span className="text-sm font-medium">URL de imagen</span>
                  <input className="w-full" type="url" placeholder="https://..." value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />
                </label>
              )}
            </form.Field>

            <form.Field name="precio_base">
              {(field) => (
                <label className="block space-y-1">
                  <span className="text-sm font-medium">Precio</span>
                  <input className="w-full" type="number" min={0} step="0.01" value={field.state.value} onChange={(event) => field.handleChange(Number(event.target.value))} required />
                </label>
              )}
            </form.Field>

            <form.Field name="stock">
              {(field) => (
                <label className="block space-y-1">
                  <span className="text-sm font-medium">Stock</span>
                  <input className="w-full" type="number" min={0} step={1} value={field.state.value} onChange={(event) => field.handleChange(Number(event.target.value))} required /> <p className="text-xs text-slate-500">Al crear un producto, el stock inicial debe ser como mínimo 1.</p>
                </label>
              )}
            </form.Field>

            <form.Field name="disponible">
              {(field) => (
                <label className="flex items-center gap-2 text-sm md:col-span-2">
                  <input
                    type="checkbox"
                    checked={field.state.value}
                    onChange={(event) => field.handleChange(event.target.checked)}
                  />
                  Producto disponible para la venta
                </label>
              )}
            </form.Field>

            <div className="flex flex-wrap gap-2 md:col-span-2">
              <button className="btn" type="submit" disabled={saveProduct.isPending}>
                {saveProduct.isPending ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear producto'}
              </button>
              {editing && <button type="button" className="btn-alt" onClick={cancelEdit}>Cancelar edición</button>}
            </div>
          </form>
        ) : (
          <p className="mt-3 text-sm text-rose-700">Primero creá una categoría para poder registrar productos.</p>
        )}
      </section>

      <section className="panel overflow-x-auto">
        <h3 className="mb-3 text-lg font-bold">Productos registrados</h3>
        {productsQuery.isLoading ? (
          <p>Cargando productos...</p>
        ) : productsQuery.isError ? (
          <p role="alert" className="text-rose-700">No se pudieron cargar los productos.</p>
        ) : (
          <table className="min-w-full text-sm">
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => (
                    <th className="border-b p-3 text-left" key={header.id}>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td className="border-b p-3 align-middle" key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </section>
  );
}
