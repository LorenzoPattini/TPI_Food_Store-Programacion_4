import { Link } from 'react-router-dom';
import { useCart } from '../../store/cartStore';
import { money } from '../types';

export default function CartPage() {
  const items = useCart((state) => state.items);
  const changeQuantity = useCart((state) => state.qty);
  const remove = useCart((state) => state.remove);
  const clear = useCart((state) => state.clear);
  const total = useCart((state) => state.total());

  return (
    <section className="panel my-5">
      <h1 className="text-2xl font-bold">Carrito de compras</h1>

      {items.length === 0 ? (
        <div className="mt-4">
          <p>Tu carrito está vacío.</p>
          <Link to="/" className="mt-3 inline-block font-semibold text-blue-800 underline">
            Volver al catálogo
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-3 divide-y">
            {items.map((item) => (
              <div
                key={item.producto_id}
                className="flex flex-wrap items-center gap-3 py-4"
              >
                <div className="min-w-40 flex-1">
                  <h2 className="font-semibold">{item.nombre}</h2>
                  <p className="text-sm text-slate-500">
                    {money(item.precio_unitario)} por unidad
                  </p>
                </div>
                <label className="text-sm">
                  Cantidad
                  <input
                    className="ml-2 w-20"
                    type="number"
                    min={1}
                    value={item.cantidad}
                    onChange={(event) =>
                      changeQuantity(item.producto_id, Number(event.target.value))
                    }
                  />
                </label>
                <strong>{money(item.precio_unitario * item.cantidad)}</strong>
                <button
                  type="button"
                  className="text-sm font-semibold text-rose-700 underline"
                  onClick={() => remove(item.producto_id)}
                >
                  Quitar
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button type="button" className="btn-alt" onClick={clear}>
              Vaciar carrito
            </button>
            <p className="text-xl font-extrabold">Total: {money(total)}</p>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Link to="/" className="btn-alt">Seguir comprando</Link>
            <Link to="/checkout" className="btn">Continuar al checkout</Link>
          </div>
        </>
      )}
    </section>
  );
}
