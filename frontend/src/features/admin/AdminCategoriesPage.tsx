import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useForm } from '@tanstack/react-form';
import { api, errorText } from '../../shared/api/client';
import type { Category, CategoryFormValues } from '../types';

const column = createColumnHelper<Category>();

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Category | null>(null);
  const [message, setMessage] = useState('');

  const categoriesQuery = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await api.get<Category[]>('/categorias')).data,
  });

  const saveCategory = useMutation({
    mutationFn: async (input: { id?: number; data: CategoryFormValues }) =>
      input.id
        ? api.put<Category>(`/categorias/${input.id}`, input.data)
        : api.post<Category>('/categorias', input.data),
    onSuccess: async () => {
      setMessage(editing ? 'Categoría actualizada.' : 'Categoría creada.');
      setEditing(null);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error) => setMessage(errorText(error)),
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: number) => api.delete(`/categorias/${id}`),
    onSuccess: async () => {
      setMessage('Categoría dada de baja.');
      await queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => setMessage(errorText(error)),
  });

  const form = useForm({
    defaultValues: { nombre: '', descripcion: '' },
    onSubmit: async ({ value }) => {
      setMessage('');
      await saveCategory.mutateAsync({
        id: editing?.id,
        data: {
          nombre: value.nombre.trim(),
          descripcion: value.descripcion.trim(),
        },
      });
    },
  });

  const startEdit = (category: Category) => {
    setEditing(category);
    form.setFieldValue('nombre', category.nombre);
    form.setFieldValue('descripcion', category.descripcion ?? '');
    setMessage('');
  };

  const cancelEdit = () => {
    setEditing(null);
    form.reset();
    setMessage('');
  };

  const columns = [
    column.accessor('nombre', { header: 'Nombre' }),
    column.accessor('descripcion', {
      header: 'Descripción',
      cell: (info) => info.getValue() || '—',
    }),
    column.display({
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          <button className="btn-alt" type="button" onClick={() => startEdit(row.original)}>
            Editar
          </button>
          <button
            className="rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
            type="button"
            onClick={() => {
              if (window.confirm(`¿Dar de baja la categoría ${row.original.nombre}?`)) {
                deleteCategory.mutate(row.original.id);
              }
            }}
          >
            Baja
          </button>
        </div>
      ),
    }),
  ];

  const table = useReactTable({
    data: categoriesQuery.data ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">Gestión de categorías</h2>
      {message && <p role="status" className="panel text-sm">{message}</p>}

      <section className="panel max-w-2xl">
        <h3 className="text-lg font-bold">{editing ? 'Editar categoría' : 'Nueva categoría'}</h3>
        <form
          className="mt-4 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <form.Field name="nombre">
            {(field) => (
              <label className="block space-y-1">
                <span className="text-sm font-medium">Nombre (2 a 100 caracteres)</span>
                <input
                  className="w-full"
                  minLength={2}
                  maxLength={100}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  required
                />
              </label>
            )}
          </form.Field>
          <form.Field name="descripcion">
            {(field) => (
              <label className="block space-y-1">
                <span className="text-sm font-medium">Descripción</span>
                <textarea
                  className="w-full"
                  rows={2}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </label>
            )}
          </form.Field>
          <div className="flex flex-wrap gap-2">
            <button className="btn" type="submit" disabled={saveCategory.isPending}>
              {saveCategory.isPending ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear categoría'}
            </button>
            {editing && <button className="btn-alt" type="button" onClick={cancelEdit}>Cancelar edición</button>}
          </div>
        </form>
      </section>

      <section className="panel overflow-x-auto">
        <h3 className="mb-3 text-lg font-bold">Categorías existentes</h3>
        {categoriesQuery.isLoading ? (
          <p>Cargando categorías...</p>
        ) : categoriesQuery.isError ? (
          <p role="alert" className="text-rose-700">No se pudieron cargar las categorías.</p>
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
