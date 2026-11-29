import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { useCart } from '../store/cartStore';

export default function Navbar() {
  const user = useAuth((state) => state.user);
  const loading = useAuth((state) => state.loading);
  const logout = useAuth((state) => state.logout);
  const cartCount = useCart((state) =>
    state.items.reduce((total, item) => total + item.cantidad, 0),
  );
  const [cartBumped, setCartBumped] = useState(false);
  const previousCartCount = useRef(cartCount);
  const bumpTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (cartCount > previousCartCount.current) {
      setCartBumped(true);

      if (bumpTimeoutRef.current) clearTimeout(bumpTimeoutRef.current);
      bumpTimeoutRef.current = setTimeout(() => {
        setCartBumped(false);
      }, 500);
    }

    previousCartCount.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    return () => {
      if (bumpTimeoutRef.current) clearTimeout(bumpTimeoutRef.current);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="bg-[#20385f] px-5 py-4 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <Link to="/" className="min-w-max">
          <h1 className="text-xl font-black">🍔 Food Store</h1>
          <p className="text-xs text-blue-100">Comida rica, a tu casa</p>
        </Link>

        <nav className="flex flex-wrap items-center gap-2" aria-label="Navegación principal">
          <Link className="rounded px-3 py-2 hover:bg-white/10" to="/">Catálogo</Link>
          <Link className="rounded px-3 py-2 hover:bg-white/10" to="/carrito">
            Carrito{' '}
            <span className={`cart-count ${cartBumped ? 'cart-count-bump' : ''}`}>
              {cartCount}
            </span>
          </Link>

          {loading ? (
            <span className="px-3 py-2 text-sm text-blue-100">Verificando sesión...</span>
          ) : user?.role === 'user' ? (
            <>
              <Link className="rounded px-3 py-2 hover:bg-white/10" to="/mis-pedidos">
                Mis pedidos
              </Link>
              <button className="btn-alt" type="button" onClick={() => void handleLogout()}>
                Salir
              </button>
            </>
          ) : user?.role === 'admin' ? (
            <>
              <Link className="rounded px-3 py-2 hover:bg-white/10" to="/admin/resumen">
                Panel
              </Link>
              <button className="btn-alt" type="button" onClick={() => void handleLogout()}>
                Salir
              </button>
            </>
          ) : (
            <>
              <Link className="btn-alt" to="/login">Ingresar</Link>
              <Link className="btn" to="/register">Crear cuenta</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}