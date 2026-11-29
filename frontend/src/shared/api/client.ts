import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const requestUrl = error.config?.url ?? '';
      const status = error.response?.status;
      const detail = error.response?.data?.detail;

      const isAuthRequest = ['/auth/token', '/auth/me'].some((path) =>
        requestUrl.includes(path),
      );
      const sessionWasRejected =
        status === 401 && !isAuthRequest;
      const accountWasDisabled =
        status === 400 && String(detail).includes('Cuenta de usuario desactivada');

      if (
        typeof window !== 'undefined' &&
        (sessionWasRejected || accountWasDisabled)
      ) {
        window.dispatchEvent(new Event('session-expired'));
      }
    }

    return Promise.reject(error);
  },
);

export function errorText(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.detail || error.message);
  }
  return 'Ocurrió un error inesperado';
}