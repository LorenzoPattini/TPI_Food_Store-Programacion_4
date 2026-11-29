import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { api, errorText } from '../../shared/api/client';
import type { Order, OrderStatus, Paginated } from '../types';
import { money, statusLabel } from '../types';

const column = createColumnHelper<Order>();

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [message, setMessage] = useState('');

  const ordersQuery = useQuery({
    queryKey: ['admin-orders', statusFilter],
    queryFn: async () =>
      (await api.get<Paginated<Order>>('/pedidos', {
        params: { skip: 0, limit: 100, estado: statusFilter || undefined },
      })).data,
  });

  const changeStatus = useMutation({
    // Esta versión del backend expone PATCH /pedidos/{id} para cambios de estado.
    mutationFn: async (input: { id: number; estado: OrderStatus }) =>
      api.patch<Order>(`/pedidos/${input.id}`, { estado: input.estado }),
    onSuccess: async () => {
      setMessage('Estado del pedido actualizado.');
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      await queryClient.invalidateQueries({ queryKey: ['orders'] });
      await queryClient.invalidateQueries({ queryKey: ['summary'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => setMessage(errorText(error)),
  });

  const columns = [
    column.accessor('id', { header: 'Pedido', cell: (info) => `#${info.getValue()}` }),
    column.accessor('usuario_id', { header: 'ID cliente' }),
    column.accessor('estado', {
      header: 'Estado',
      cell: (info) => statusLabel[info.getValue()],
    }),
    column.accessor('forma_pago', { header: 'Pago' }),
    column.accessor('total', { header: 'Total', cell: (info) => money(info.getValue()) }),
    column.display({
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => {
        const order = row.original;
        return (
          <div className="flex flex-wrap gap-2">
            {order.estado === 'PENDIENTE' && (
              <>
                <button
                  type="button"
                  className="btn-alt"
                  disabled={changeStatus.isPending}
                  onClick={() => changeStatus.mutate({ id: order.id, estado: 'EN_PREPARACION' })}
                >
                  Preparar
                </button>
                <button
                  type="button"
                  className="text-sm font-semibold text-rose-700 underline"
                  disabled={changeStatus.isPending}
                  onClick={() => changeStatus.mutate({ id: order.id, estado: 'CANCELADO' })}
                >
                  Cancelar
                </button>
              </>
            )}
            {order.estado === 'EN_PREPARACION' && (
              <>
                <button
                  type="button"
                  className="btn-alt"
                  disabled={changeStatus.isPending}
                  onClick={() => changeStatus.mutate({ id: order.id, estado: 'ENTREGADO' })}
                >
                  Entregar
                </button>
                <button
                  type="button"
                  className="text-sm font-semibold text-rose-700 underline"
                  disabled={changeStatus.isPending}
                  onClick={() => changeStatus.mutate({ id: order.id, estado: 'CANCELADO' })}
                >
                  Cancelar
                </button>
              </>
            )}
            {(order.estado === 'ENTREGADO' || order.estado === 'CANCELADO') && (
              <span className="text-xs text-slate-400">Estado terminal</span>
            )}
          </div>
        );
      },
    }),
  ];

  const table = useReactTable({
    data: ordersQuery.data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Gestión de pedidos</h2>
          <p className="text-sm text-slate-500">Avanzá o cancelá pedidos según la máquina de estados.</p>
        </div>
        <label className="text-sm">
          Filtrar por estado
          <select className="ml-2" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">Todos</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="EN_PREPARACION">En preparación</option>
            <option value="ENTREGADO">Entregado</option>
            <option value="CANCELADO">Cancelado</option>
          </select>
        </label>
      </div>

      {message && <p role="status" className="panel text-sm">{message}</p>}

      <section className="panel overflow-x-auto">
        {ordersQuery.isLoading ? (
          <p>Cargando pedidos...</p>
        ) : ordersQuery.isError ? (
          <p role="alert" className="text-rose-700">No se pudieron cargar los pedidos.</p>
        ) : table.getRowModel().rows.length === 0 ? (
          <p>No hay pedidos para el filtro seleccionado.</p>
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
