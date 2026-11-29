import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { api, errorText } from '../../shared/api/client';
import { useAuth, type User } from '../../store/authStore';

const column = createColumnHelper<User>();

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const currentUser = useAuth((state) => state.user);
  const [message, setMessage] = useState('');

  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get<User[]>('/admin/usuarios')).data,
  });

  const setUserStatus = useMutation({
    mutationFn: async (input: { id: number; disabled: boolean }) =>
      api.post<User>(`/admin/usuarios/${input.id}/${input.disabled ? 'desactivar' : 'activar'}`),
    onSuccess: async (_data, variables) => {
      setMessage(variables.disabled ? 'Usuario desactivado.' : 'Usuario activado.');
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (error) => setMessage(errorText(error)),
  });

  const columns = [
    column.accessor('username', { header: 'Usuario' }),
    column.accessor('full_name', { header: 'Nombre completo' }),
    column.accessor('email', { header: 'Email' }),
    column.accessor('role', { header: 'Rol' }),
    column.accessor('disabled', {
      header: 'Estado',
      cell: (info) => (info.getValue() ? 'Desactivado' : 'Activo'),
    }),
    column.display({
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => {
        const user = row.original;
        if (user.id === currentUser?.id) {
          return <span className="text-xs text-slate-400">Sesión actual</span>;
        }
        return (
          <button
            type="button"
            className="btn-alt"
            disabled={setUserStatus.isPending}
            onClick={() => setUserStatus.mutate({ id: user.id, disabled: !user.disabled })}
          >
            {user.disabled ? 'Activar' : 'Desactivar'}
          </button>
        );
      },
    }),
  ];

  const table = useReactTable({
    data: usersQuery.data ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Gestión de usuarios</h2>
        <p className="text-sm text-slate-500">Consultá y administrá el estado de las cuentas.</p>
      </div>

      {message && <p role="status" className="panel text-sm">{message}</p>}

      <section className="panel overflow-x-auto">
        {usersQuery.isLoading ? (
          <p>Cargando usuarios...</p>
        ) : usersQuery.isError ? (
          <p role="alert" className="text-rose-700">No se pudieron cargar los usuarios. {errorText(usersQuery.error)}</p>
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
