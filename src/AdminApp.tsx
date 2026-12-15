import { useCallback, useEffect, useState } from 'react';
import { Lock, Loader2, ClipboardList, UtensilsCrossed, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Configuracoes } from '@/lib/supabase';
import FilaTab from '@/components/admin/FilaTab';
import CardapioTab from '@/components/admin/CardapioTab';

function AdminLogin({ onEnter }: { onEnter: (cfg: Configuracoes) => void }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    const { data } = await supabase.from('configuracoes').select('*').eq('id', 1).maybeSingle();
    setCarregando(false);
    if (!data) return setErro('Configuração não encontrada.');
    if (senha !== data.senha_admin) return setErro('Senha incorreta.');
    onEnter(data);
  }

  return (
    <div className="min-h-screen bg-brand-black flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-xs">
        <div className="w-16 h-16 rounded-2xl bg-brand-yellow flex items-center justify-center mx-auto mb-5">
          <Lock className="w-8 h-8 text-brand-black" />
        </div>
        <h1 className="text-white text-xl font-extrabold text-center">Painel Administrativo</h1>
        <p className="text-white/50 text-sm text-center mt-1 mb-6">Digite a senha de acesso</p>
        <form onSubmit={submit} className="space-y-3">
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Senha"
            autoFocus
            className="w-full bg-brand-gray border-2 border-white/10 focus:border-brand-yellow rounded-xl py-3.5 px-4 text-white text-center font-bold tracking-widest outline-none transition-colors"
          />
          {erro && <p className="text-red-400 text-sm font-semibold text-center">{erro}</p>}
          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-brand-yellow text-brand-black font-extrabold py-3.5 rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-60"
          >
            {carregando ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Entrar <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>
      </div>
    </div>
  );
}

type Aba = 'fila' | 'cardapio';

export default function AdminApp() {
  const [authed, setAuthed] = useState(false);
  const [config, setConfig] = useState<Configuracoes | null>(null);
  const [aba, setAba] = useState<Aba>('fila');

  const carregarConfig = useCallback(async () => {
    const { data } = await supabase.from('configuracoes').select('*').eq('id', 1).maybeSingle();
    if (data) setConfig(data);
  }, []);

  useEffect(() => {
    if (authed) carregarConfig();
  }, [authed, carregarConfig]);

  if (!authed) {
    return (
      <AdminLogin
        onEnter={(cfg) => {
          setConfig(cfg);
          setAuthed(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 pb-24">
      <header className="bg-brand-black px-4 py-4 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white font-extrabold text-lg leading-tight">Painel Admin</h1>
            <p className="text-white/50 text-xs">{config?.nome_loja}</p>
          </div>
          <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${config?.sistema_ativo ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            <span className={`w-2 h-2 rounded-full ${config?.sistema_ativo ? 'bg-green-400' : 'bg-red-400'}`} />
            {config?.sistema_ativo ? 'Ativo' : 'Suspenso'}
          </div>
        </div>
      </header>

      {aba === 'fila' && <FilaTab />}
      {aba === 'cardapio' && <CardapioTab config={config} onConfigChange={setConfig} />}

      <nav className="fixed bottom-0 inset-x-0 bg-brand-black border-t border-white/10 grid grid-cols-2 pb-[env(safe-area-inset-bottom)]">
        {([
          { id: 'fila', label: 'Fila de Pagos', icon: ClipboardList },
          { id: 'cardapio', label: 'Cardápio', icon: UtensilsCrossed },
        ] as const).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setAba(id)}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-bold transition-colors ${
              aba === id ? 'text-brand-yellow' : 'text-white/40'
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
