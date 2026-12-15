import { useState, useEffect } from 'react';
import ClientApp from '@/ClientApp';
import AdminApp from '@/AdminApp';
import MasterApp from '@/MasterApp';

function caminhoAtual() {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export default function App() {
  const [rota, setRota] = useState(caminhoAtual());

  useEffect(() => {
    function onPop() {
      setRota(caminhoAtual());
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  function navegar(url: string) {
    window.history.pushState({}, '', url);
    setRota(url);
  }

  if (rota === '/admin') return <AdminApp />;
  if (rota === '/master') return <MasterApp />;
  return (
    <>
      <a
        href="/admin"
        onClick={(e) => {
          e.preventDefault();
          navegar('/admin');
        }}
        className="sr-only"
        aria-label="Painel administrativo"
      >
        Admin
      </a>
      <ClientApp />
    </>
  );
}
