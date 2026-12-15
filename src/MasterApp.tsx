import { useCallback, useEffect, useState } from 'react';
import { Lock, Loader2, ArrowRight, Power, KeyRound, ShieldCheck, AlertTriangle } from 'lucide-react';
import { supabase, PIN_MESTRE } from '@/lib/supabase';
import type { Configuracoes } from '@/lib/supabase';

function MasterLogin({ onEnter }: { onEnter: (cfg: Configuracoes) => void }) {
  const [pin, setPin] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    const { data } = await supabase.from('configuracoes').select('*').eq('id', 1).maybeSingle();
    setCarregando(false);
    if (!data) return setErro('Configuração não encontrada.');
    if (pin !== PIN_MESTRE) return setErro('PIN mestre incorreto.');
    onEnter(data);
  }

  return (
    <div className="min-h-screen bg-brand-black flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-xs">
        <div className="w-16 h-16 rounded-2xl bg-brand-yellow flex items-center justify-center mx-auto mb-5">
          <Lock className="w-8 h-8 text-brand-black" />
        </div>
        <h1 className="text-white text-xl font-extrabold text-center">Controle Master</h1>
        <p className="text-white/50 text-sm text-center mt-1 mb-6">Área restrita. Digite o PIN mestre.</p>
        <form onSubmit={submit} className="space-y-3">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="PIN mestre"
            autoFocus
            className="w-full bg-brand-gray border-2 border-white/10 focus:border-brand-yellow rounded-xl py-3.5 px-4 text-white text-center font-bold tracking-widest outline-none transition-colors"
          />
          {erro && <p className="text-red-400 text-sm font-semibold text-center">{erro}</p>}
          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-brand-yellow text-brand-black font-extrabold py-3.5 rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-60"
          >
            {carregando ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Desbloquear <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function MasterApp() {
  const [authed, setAuthed] = useState(false);
  const [config, setConfig] = useState<Configuracoes | null>(null);
  const [atualizando, setAtualizando] = useState(false);
  const [novaSenha, setNovaSenha] = useState('');
  const [msgSenha, setMsgSenha] = useState('');

  const carregarConfig = useCallback(async () => {
    const { data } = await supabase.from('configuracoes').select('*').eq('id', 1).maybeSingle();
    if (data) setConfig(data);
  }, []);

  useEffect(() => {
    if (authed) carregarConfig();
  }, [authed, carregarConfig]);

  if (!authed) {
    return (
      <MasterLogin
        onEnter={(cfg) => {
          setConfig(cfg);
          setAuthed(true);
        }}
      />
    );
  }

  async function toggleSistema() {
    if (!config) return;
    const novoValor = !config.sistema_ativo;
    if (!novoValor && !confirm('Suspender o site? Os clientes verão a mensagem de suspenso até reativar.')) return;
    setAtualizando(true);
    const { error } = await supabase.from('configuracoes').update({ sistema_ativo: novoValor }).eq('id', 1);
    setAtualizando(false);
    if (!error) setConfig({ ...config, sistema_ativo: novoValor });
  }

  async function alterarSenha() {
    if (!config) return;
    if (novaSenha.trim().length < 4) return setMsgSenha('A senha deve ter pelo menos 4 caracteres.');
    setMsgSenha('');
    const { error } = await supabase.from('configuracoes').update({ senha_admin: novaSenha.trim() }).eq('id', 1);
    if (!error) {
      setConfig({ ...config, senha_admin: novaSenha.trim() });
      setNovaSenha('');
      setMsgSenha('Senha alterada com sucesso.');
    } else {
      setMsgSenha('Erro ao alterar a senha. Tente novamente.');
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 pb-16">
      <header className="bg-brand-black px-4 py-4 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white font-extrabold text-lg leading-tight">Controle Master</h1>
            <p className="text-white/50 text-xs">{config?.nome_loja}</p>
          </div>
          <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${config?.sistema_ativo ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            <span className={`w-2 h-2 rounded-full ${config?.sistema_ativo ? 'bg-green-400' : 'bg-red-400'}`} />
            {config?.sistema_ativo ? 'Ativo' : 'Suspenso'}
          </div>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4">
        <section className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-5 pt-5 pb-3 flex items-center gap-2">
            <Power className="w-5 h-5 text-brand-black" />
            <h2 className="font-extrabold text-brand-black">Chave Geral do Sistema</h2>
          </div>
          <p className="px-5 text-xs text-gray-500 mb-4">
            Desligue para suspender o site dos clientes (ex.: mensalidade em atraso). O painel admin continua acessível.
          </p>
          <div className="px-5 pb-5">
            <button
              onClick={toggleSistema}
              disabled={atualizando}
              className={`w-full font-extrabold py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 ${
                config?.sistema_ativo ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
              }`}
            >
              {atualizando ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : config?.sistema_ativo ? (
                <><Power className="w-5 h-5" /> Suspender Site</>
              ) : (
                <><Power className="w-5 h-5" /> Reativar Site</>
              )}
            </button>
            {!config?.sistema_ativo && (
              <p className="flex items-center gap-1.5 text-xs font-bold text-red-500 mt-3">
                <AlertTriangle className="w-4 h-4" /> O site está suspenso neste momento.
              </p>
            )}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-5 pt-5 pb-3 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-brand-black" />
            <h2 className="font-extrabold text-brand-black">Alterar Senha Admin</h2>
          </div>
          <div className="px-5 pb-5 space-y-3">
            <input
              type="password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Nova senha"
              className="w-full bg-gray-50 border-2 border-gray-200 focus:border-brand-yellow rounded-xl py-3.5 px-4 text-sm font-semibold outline-none"
            />
            <button
              onClick={alterarSenha}
              className="w-full bg-brand-black text-brand-yellow font-extrabold py-3.5 rounded-xl active:scale-[0.98] transition flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-5 h-5" /> Salvar Nova Senha
            </button>
            {msgSenha && <p className="text-sm font-semibold text-gray-600 text-center">{msgSenha}</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
