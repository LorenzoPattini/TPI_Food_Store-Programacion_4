import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errorText } from '../../shared/api/client';
import type { Order, Paginated, OrderStatus } from '../types';
import { money, statusLabel } from '../types';

export default function MyOrdersPage() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');

  const ordersQuery = useQuery({
    queryKey: ['orders'],
    queryFn: async () => (await api.get<Paginated<Order>>('/pedidos', {
      params: { skip: 0, limit: 100 },
    })).data,
  });

  const cancelOrder = useMutation({
    // En el backend de esta versión, el cambio de estado se realiza con PATCH /pedidos/{id}.
    mutationFn: async (orderId: number) =>
      api.patch<Order>(`/pedidos/${orderId}`, { estado: 'CANCELADO' satisfies OrderStatus }),
    onSuccess: async () => {
      setMessage('El pedido fue cancelado y el stock fue restituido.');
      await queryClient.invalidateQueries({ queryKey: ['orders'] });
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => setMessage(errorText(error)),
  });

  const orders = ordersQuery.data?.items ?? [];

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Mis pedidos</h1>
        <p className="text-sm text-slate-500">Consultá el detalle y el estado de tus compras.</p>
      </div>

      {message && <p role="status" className="panel text-sm">{message}</p>}

      {ordersQuery.isLoading ? (
        <div className="panel animate-pulse">Cargando pedidos...</div>
      ) : ordersQuery.isError ? (
        <div role="alert" className="panel text-rose-700">
          No se pudieron cargar los pedidos. {errorText(ordersQuery.error)}
        </div>
      ) : orders.length === 0 ? (
        <div className="panel text-center">
          Todavía no realizaste pedidos.
        </div>
      ) : (
        orders.map((order) => (
          <article className="panel" key={order.id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold">Pedido #{order.id}</h2>
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-900">
                {statusLabel[order.estado]}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {new Date(order.created_at).toLocaleString('es-AR')} · {order.forma_pago}
            </p>
            <p className="mt-1 text-sm text-slate-600">Entrega: {order.direccion_entrega}</p>
            <ul className="my-3 list-disc pl-5 text-sm">
              {order.items.map((line, index) => (
                <li key={`${line.producto_id}-${index}`}>
                  {line.cantidad} × {line.nombre_producto} — {money(line.subtotal)}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <strong>Total: {money(order.total)}</strong>
              {order.estado === 'PENDIENTE' && (
                <button
                  type="button"
                  className="btn-alt"
                  disabled={cancelOrder.isPending}
                  onClick={() => {
                    if (window.confirm(`¿Querés cancelar el pedido #${order.id}?`)) {
                      cancelOrder.mutate(order.id);
                    }
                  }}
                >
                  Cancelar pedido
                </button>
              )}
            </div>
          </article>
        ))
      )}
    </section>
  );
}
