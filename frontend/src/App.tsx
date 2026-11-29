import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import Navbar from './layout/Navbar';
import AppRouter from './routes/AppRouter';
import { useAuth } from './store/authStore';

export default function App() {
  const checkSession = useAuth((state) => state.checkSession);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Navbar />
        <main className="mx-auto max-w-6xl p-4 md:p-8">
          <AppRouter />
        </main>
        <footer className="py-8 text-center text-xs text-slate-500">
          Food Store · TPI Programación 4
        </footer>
      </div>
    </BrowserRouter>
  );
}
