import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, errorText } from '../../shared/api/client';
import { useCart } from '../../store/cartStore';
import type { PaymentMethod } from '../types';
import { money } from '../types';

 type CheckoutValues = {
  direccion_entrega: string;
  forma_pago: PaymentMethod;
  notas: string;
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const items = useCart((state) => state.items);
  const total = useCart((state) => state.total());
  const clearCart = useCart((state) => state.clear);
  const [message, setMessage] = useState('');

  const createOrder = useMutation({
    mutationFn: async (values: CheckoutValues) =>
      api.post('/pedidos', {
        items: items.map((item) => ({
          producto_id: item.producto_id,
          cantidad: item.cantidad,
        })),
        ...values,
        notas: values.notas.trim() || null,
      }),
    onSuccess: async () => {
      clearCart();
      await queryClient.invalidateQueries({ queryKey: ['orders'] });
      await queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate('/mis-pedidos', { replace: true });
    },
    onError: (error) => setMessage(errorText(error)),
  });

  const form = useForm({
    defaultValues: {
      direccion_entrega: '',
      forma_pago: 'EFECTIVO' as PaymentMethod,
      notas: '',
    },
    onSubmit: async ({ value }) => {
      setMessage('');
      if (items.length === 0) {
        setMessage('Agregá al menos un producto antes de confirmar el pedido.');
        return;
      }
      await createOrder.mutateAsync(value);
    },
  });

  if (items.length === 0) {
    return (
      <section className="panel mx-auto max-w-xl">
        <h1 className="text-2xl font-bold">Checkout</h1>
        <p className="mt-3">No hay productos en tu carrito.</p>
        <Link className="btn mt-4 inline-block" to="/">Volver al catálogo</Link>
      </section>
    );
  }

  return (
    <section className="panel mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">Confirmar pedido</h1>
      <p className="mt-2">Total del carrito: <strong>{money(total)}</strong></p>

      {message && (
        <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {message}
        </p>
      )}

      <form
        className="mt-5 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
      >
        <form.Field name="direccion_entrega">
          {(field) => (
            <label className="block space-y-1">
              <span className="text-sm font-medium">Dirección de entrega</span>
              <textarea
                className="w-full"
                rows={3}
                minLength={5}
                maxLength={200}
                placeholder="Ingresá una dirección de entre 5 y 200 caracteres"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
            </label>
          )}
        </form.Field>

        <form.Field name="forma_pago">
          {(field) => (
            <label className="block space-y-1">
              <span className="text-sm font-medium">Forma de pago</span>
              <select
                className="w-full"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value as PaymentMethod)}
              >
                <option value="EFECTIVO">Efectivo</option>
                <option value="TRANSFERENCIA">Transferencia</option>
              </select>
            </label>
          )}
        </form.Field>

        <form.Field name="notas">
          {(field) => (
            <label className="block space-y-1">
              <span className="text-sm font-medium">Notas (opcional)</span>
              <textarea
                className="w-full"
                rows={2}
                placeholder="Indicaciones para el pedido"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </label>
          )}
        </form.Field>

        <button className="btn w-full" type="submit" disabled={createOrder.isPending}>
          {createOrder.isPending ? 'Confirmando...' : 'Confirmar pedido'}
        </button>
      </form>
    </section>
  );
}
