import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/admin/resumen', label: 'Resumen' },
  { to: '/admin/categorias', label: 'Categorías' },
  { to: '/admin/productos', label: 'Productos' },
  { to: '/admin/pedidos', label: 'Pedidos' },
  { to: '/admin/usuarios', label: 'Usuarios' },
];

export default function AdminLayout() {
  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-3xl font-black">Panel de administración</h1>
        <p className="mt-1 text-sm text-slate-500">
          Administrá el catálogo, los pedidos y los usuarios de Food Store.
        </p>
      </div>

      <nav className="flex flex-wrap gap-2 rounded-xl bg-white p-3 shadow-sm" aria-label="Secciones de administración">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-semibold ${
                isActive ? 'bg-[#20385f] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </section>
  );
}
