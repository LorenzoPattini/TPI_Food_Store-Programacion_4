import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from '@tanstack/react-form';
import { useQueryClient } from '@tanstack/react-query';
import { api, errorText } from '../../shared/api/client';
import { useAuth } from '../../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const checkSession = useAuth((state) => state.checkSession);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;

  const form = useForm({
    defaultValues: {
      username: '',
      password: '',
    },
    onSubmit: async ({ value }) => {
      setMessage('');
      setSubmitting(true);
      try {
        const body = new URLSearchParams();
        body.set('username', value.username.trim());
        body.set('password', value.password);

        await api.post('/auth/token', body, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });

        await checkSession();
        await queryClient.invalidateQueries();
        navigate(from || '/', { replace: true });
      } catch (error) {
        setMessage(errorText(error));
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <section className="panel mx-auto my-8 max-w-md">
      <h1 className="text-2xl font-bold">Ingresar a Food Store</h1>
      <p className="mt-1 text-sm text-slate-500">
        Ingresá tus credenciales para continuar.
      </p>

      {message && (
        <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {message}
        </p>
      )}

      <form
        className="mt-5 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
      >
        <form.Field name="username">
          {(field) => (
            <label className="block space-y-1">
              <span className="text-sm font-medium">Usuario</span>
              <input
                className="w-full"
                autoComplete="username"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
            </label>
          )}
        </form.Field>

        <form.Field name="password">
          {(field) => (
            <label className="block space-y-1">
              <span className="text-sm font-medium">Contraseña</span>
              <input
                className="w-full"
                type="password"
                autoComplete="current-password"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
            </label>
          )}
        </form.Field>

        <button className="btn w-full" type="submit" disabled={submitting}>
          {submitting ? 'Ingresando...' : 'Entrar'}
        </button>
      </form>

      <p className="mt-4 text-sm">
        ¿Todavía no tenés cuenta?{' '}
        <Link className="font-semibold text-blue-800 underline" to="/register">
          Registrate
        </Link>
      </p>
    </section>
  );
}
