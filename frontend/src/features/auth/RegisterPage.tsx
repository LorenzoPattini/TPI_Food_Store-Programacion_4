import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from '@tanstack/react-form';
import { api, errorText } from '../../shared/api/client';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const form = useForm({
    defaultValues: {
      username: '',
      full_name: '',
      email: '',
      password: '',
    },
    onSubmit: async ({ value }) => {
      setMessage('');
      setIsError(false);
      try {
        await api.post('/auth/register', {
          username: value.username.trim(),
          full_name: value.full_name.trim(),
          email: value.email.trim(),
          password: value.password,
        });
        setMessage('Cuenta creada correctamente. Ahora podés iniciar sesión.');
        window.setTimeout(() => navigate('/login', { replace: true }), 900);
      } catch (error) {
        setIsError(true);
        setMessage(errorText(error));
      }
    },
  });

  return (
    <section className="panel mx-auto my-8 max-w-lg">
      <h1 className="text-2xl font-bold">Crear cuenta</h1>
      <p className="mt-1 text-sm text-slate-500">
        El registro público crea una cuenta con rol de cliente.
      </p>

      {message && (
        <p
          role="status"
          className={`mt-4 rounded-lg p-3 text-sm ${
            isError ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
          }`}
        >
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
              <span className="text-sm font-medium">Nombre de usuario</span>
              <input
                className="w-full"
                autoComplete="username"
                minLength={3}
                maxLength={50}
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
            </label>
          )}
        </form.Field>

        <form.Field name="full_name">
          {(field) => (
            <label className="block space-y-1">
              <span className="text-sm font-medium">Nombre completo</span>
              <input
                className="w-full"
                autoComplete="name"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
            </label>
          )}
        </form.Field>

        <form.Field name="email">
          {(field) => (
            <label className="block space-y-1">
              <span className="text-sm font-medium">Correo electrónico</span>
              <input
                className="w-full"
                type="email"
                autoComplete="email"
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
                autoComplete="new-password"
                minLength={8}
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
              />
              <span className="text-xs text-slate-500">Mínimo 8 caracteres.</span>
            </label>
          )}
        </form.Field>

        <button className="btn w-full" type="submit">
          Registrarme
        </button>
      </form>

      <p className="mt-4 text-sm">
        ¿Ya tenés cuenta?{' '}
        <Link className="font-semibold text-blue-800 underline" to="/login">
          Iniciar sesión
        </Link>
      </p>
    </section>
  );
}
