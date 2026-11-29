import { Navigate, Outlet, Route, Routes, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import CatalogPage from '../features/productos/CatalogPage';
import CartPage from '../features/pedidos/CartPage';
import CheckoutPage from '../features/pedidos/CheckoutPage';
import MyOrdersPage from '../features/pedidos/MyOrdersPage';
import AdminLayout from '../features/admin/AdminLayout';
import AdminSummaryPage from '../features/admin/AdminSummaryPage';
import AdminCategoriesPage from '../features/admin/AdminCategoriesPage';
import AdminProductsPage from '../features/admin/AdminProductsPage';
import AdminOrdersPage from '../features/admin/AdminOrdersPage';
import AdminUsersPage from '../features/admin/AdminUsersPage';

type Role = 'user' | 'admin';

function ProtectedRoute({ allowedRoles }: { allowedRoles?: Role[] }) {
  const user = useAuth((state) => state.user);
  const loading = useAuth((state) => state.loading);
  const location = useLocation();

  if (loading) {
    return <div className="panel mx-auto my-8 max-w-xl text-center">Verificando sesión...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <Outlet />;
}

function UnauthorizedPage() {
  return (
    <section className="panel mx-auto my-8 max-w-xl text-center">
      <h1 className="text-2xl font-bold">Acceso no autorizado</h1>
      <p className="mt-2 text-slate-600">Tu cuenta no tiene permisos para acceder a esta sección.</p>
      <Link className="btn mt-4 inline-block" to="/">Volver al catálogo</Link>
    </section>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/" element={<CatalogPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/carrito" element={<CartPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Rutas para cualquier usuario autenticado */}
      <Route element={<ProtectedRoute />}>
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/mis-pedidos" element={<MyOrdersPage />} />
      </Route>

      {/* Rutas exclusivas del administrador */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="resumen" replace />} />
          <Route path="resumen" element={<AdminSummaryPage />} />
          <Route path="categorias" element={<AdminCategoriesPage />} />
          <Route path="productos" element={<AdminProductsPage />} />
          <Route path="pedidos" element={<AdminOrdersPage />} />
          <Route path="usuarios" element={<AdminUsersPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
