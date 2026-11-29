import { useQuery } from '@tanstack/react-query';
import { api } from '../../shared/api/client';
import type { OrderSummary } from '../types';
import { money } from '../types';

export default function AdminSummaryPage() {
  const summaryQuery = useQuery({
    queryKey: ['summary'],
    queryFn: async () => (await api.get<OrderSummary>('/pedidos/resumen')).data,
  });

  if (summaryQuery.isLoading) {
    return <div className="panel animate-pulse">Cargando indicadores...</div>;
  }

  if (summaryQuery.isError || !summaryQuery.data) {
    return (
      <div role="alert" className="panel text-rose-700">
        No se pudo cargar el resumen administrativo.
      </div>
    );
  }

  const summary = summaryQuery.data;
  const cards = [
    { label: 'Pendientes', value: String(summary.pendientes) },
    { label: 'En preparación', value: String(summary.en_preparacion) },
    { label: 'Entregados', value: String(summary.entregados) },
    { label: 'Cancelados', value: String(summary.cancelados) },
    { label: 'Pedidos hoy', value: String(summary.pedidos_hoy) },
    { label: 'Ingresos entregados', value: money(summary.ingresos_entregados) },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Resumen del negocio</h2>
        <p className="text-sm text-slate-500">Indicadores obtenidos desde la API de pedidos.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.label} className="panel">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-1 text-2xl font-extrabold">{card.value}</p>
          </article>
        ))}
      </div>
      <button
        type="button"
        className="btn-alt"
        onClick={() => void summaryQuery.refetch()}
        disabled={summaryQuery.isFetching}
      >
        {summaryQuery.isFetching ? 'Actualizando...' : 'Actualizar indicadores'}
      </button>
    </section>
  );
}
