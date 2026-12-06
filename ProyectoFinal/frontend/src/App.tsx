import { useEffect, useState } from 'react';

type ApiStatus = 'checking' | 'ok' | 'error';

// Pantalla temporal: solo confirma que el frontend, el proxy y la API están conectados.
export default function App() {
  const [status, setStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => setStatus(res.ok ? 'ok' : 'error'))
      .catch(() => setStatus('error'));
  }, []);

  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 p-6 text-slate-900">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">GlobalNews</h1>
        <p className="mt-2 text-slate-600">Entorno listo. Estado de la API: {status}</p>
      </div>
    </main>
  );
}
