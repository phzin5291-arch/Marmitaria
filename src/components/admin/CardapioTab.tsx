import { useEffect, useState } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import { supabase, formatarPreco } from '@/lib/supabase';
import type { Configuracoes, ItemCardapio, StatusItem } from '@/lib/supabase';

const STATUS_LABEL: Record<StatusItem, string> = {
  ativo: 'Ativo',
  esgotado: 'Esgotado',
  oculto: 'Oculto',
};

const FEIJOADA_MODO_LABEL: Record<Configuracoes['feijoada_modo'], string> = {
  auto: 'Só sexta',
  sempre: 'Sempre',
  nunca: 'Nunca',
};

function BotaoStatus({
  status,
  ativo,
  salvando,
  onClick,
}: {
  status: StatusItem;
  ativo: boolean;
  salvando: boolean;
  onClick: () => void;
}) {
  const corAtiva: Record<StatusItem, string> = {
    ativo: 'bg-green-500 border-green-500 text-white',
    esgotado: 'bg-red-500 border-red-500 text-white',
    oculto: 'bg-gray-500 border-gray-500 text-white',
  };
  return (
    <button
      onClick={onClick}
      disabled={salvando}
      className={`flex-1 text-[11px] font-extrabold px-2 py-1.5 rounded-lg border-2 transition-all active:scale-95 disabled:opacity-60 ${
        ativo ? corAtiva[status] : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400'
      }`}
    >
      {STATUS_LABEL[status]}
    </button>
  );
}

function ItemRow({
  item,
  onStatusChange,
  onAtualizado,
}: {
  item: ItemCardapio;
  onStatusChange: (id: number, status: StatusItem) => void;
  onAtualizado: (id: number, nome: string, preco: number) => void;
}) {
  const [nome, setNome] = useState(item.nome);
  const [precoStr, setPrecoStr] = useState(item.preco.toFixed(2).replace('.', ','));
  const [salvando, setSalvando] = useState<false | 'status' | 'dados'>(false);
  const [erroDados, setErroDados] = useState('');

  async function mudarStatus(status: StatusItem) {
    if (status === item.status) return;
    setSalvando('status');
    const { error } = await supabase.from('itens_cardapio').update({ status }).eq('id', item.id);
    setSalvando(false);
    if (!error) onStatusChange(item.id, status);
  }

  async function salvarDados() {
    const precoNum = parseFloat(precoStr.replace(',', '.'));
    const nomeNovo = nome.trim();
    if (!nomeNovo || isNaN(precoNum) || precoNum < 0) {
      setErroDados('Nome não pode ficar vazio e preço deve ser um número.');
      return;
    }
    if (nomeNovo === item.nome && precoNum === Number(item.preco)) return;
    setSalvando('dados');
    setErroDados('');
    const { error } = await supabase
      .from('itens_cardapio')
      .update({ nome: nomeNovo, preco: precoNum })
      .eq('id', item.id);
    setSalvando(false);
    if (error) setErroDados('Erro ao salvar. Tente novamente.');
    else onAtualizado(item.id, nomeNovo, precoNum);
  }

  return (
    <li className={`px-4 py-3 ${item.status === 'oculto' ? 'opacity-50' : item.status === 'esgotado' ? 'opacity-70' : ''}`}>
      <div className="flex items-center gap-2 mb-2">
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          onBlur={salvarDados}
          className="flex-1 min-w-0 bg-gray-50 border-2 border-gray-200 focus:border-brand-yellow rounded-lg px-2.5 py-1.5 text-sm font-bold text-gray-900 outline-none transition-colors"
        />
        <div className="relative w-28 shrink-0">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">R$</span>
          <input
            value={precoStr}
            onChange={(e) => setPrecoStr(e.target.value)}
            onBlur={salvarDados}
            inputMode="decimal"
            className="w-full bg-gray-50 border-2 border-gray-200 focus:border-brand-yellow rounded-lg pl-8 pr-2 py-1.5 text-sm font-bold text-gray-900 outline-none transition-colors"
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <p className="text-[11px] text-gray-400 shrink-0">{item.categoria}</p>
        <div className="flex-1 flex gap-1.5">
          {(['ativo', 'esgotado', 'oculto'] as StatusItem[]).map((s) => (
            <BotaoStatus
              key={s}
              status={s}
              ativo={item.status === s}
              salvando={salvando !== false}
              onClick={() => mudarStatus(s)}
            />
          ))}
        </div>
        {salvando === 'status' && <Loader2 className="w-4 h-4 animate-spin text-gray-400 shrink-0" />}
        {salvando === 'dados' && <Loader2 className="w-4 h-4 animate-spin text-gray-400 shrink-0" />}
      </div>
      {erroDados && <p className="text-[11px] font-bold text-red-500 mt-1">{erroDados}</p>}
    </li>
  );
}

export default function CardapioTab({
  config,
  onConfigChange,
}: {
  config: Configuracoes | null;
  onConfigChange: (c: Configuracoes) => void;
}) {
  const [itens, setItens] = useState<ItemCardapio[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [salvandoModo, setSalvandoModo] = useState(false);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase.from('itens_cardapio').select('*').order('id');
      if (error) setErro('Erro ao carregar o cardápio.');
      if (data) setItens(data);
      setLoading(false);
    }
    load();
  }, []);

  function atualizarStatus(id: number, status: StatusItem) {
    setItens((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  }

  function atualizarDados(id: number, nome: string, preco: number) {
    setItens((prev) => prev.map((i) => (i.id === id ? { ...i, nome, preco } : i)));
  }

  async function definirModoFeijoada(modo: Configuracoes['feijoada_modo']) {
    if (!config || modo === config.feijoada_modo) return;
    setSalvandoModo(true);
    const { error } = await supabase.from('configuracoes').update({ feijoada_modo: modo }).eq('id', 1);
    setSalvandoModo(false);
    if (!error) onConfigChange({ ...config, feijoada_modo: modo });
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-brand-black" />
      </div>
    );
  }

  if (erro) {
    return (
      <div className="px-4 py-10 text-center">
        <p className="text-sm font-semibold text-red-500">{erro}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-black underline"
        >
          <RotateCcw className="w-4 h-4" /> Tentar de novo
        </button>
      </div>
    );
  }

  const categorias: ItemCardapio['categoria'][] = ['Acompanhamento', 'Carne', 'Bebida'];

  return (
    <div className="px-4 py-4 space-y-4">
      <section className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="font-extrabold text-brand-black text-sm">Feijoada</h2>
          <div className="flex gap-1.5 mt-2">
            {(['auto', 'sempre', 'nunca'] as Configuracoes['feijoada_modo'][]).map((modo) => (
              <button
                key={modo}
                onClick={() => definirModoFeijoada(modo)}
                disabled={salvandoModo}
                className={`flex-1 text-[11px] font-extrabold px-2 py-1.5 rounded-lg border-2 transition-all active:scale-95 disabled:opacity-60 ${
                  (config?.feijoada_modo ?? 'auto') === modo
                    ? 'bg-brand-yellow border-brand-yellow text-brand-black shadow-sm'
                    : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >
                {FEIJOADA_MODO_LABEL[modo]}
              </button>
            ))}
            {salvandoModo && <Loader2 className="w-4 h-4 animate-spin text-gray-400 self-center" />}
          </div>
        </div>
        {itens
          .filter((i) => i.nome === 'Feijoada')
          .map((i) => (
            <ItemRow key={i.id} item={i} onStatusChange={atualizarStatus} onAtualizado={atualizarDados} />
          ))}
        <p className="px-4 pb-3 text-[11px] text-gray-400">
          Quando habilitada no dia, a Feijoada segue os mesmos 3 status do cardápio.
        </p>
      </section>

      {categorias.map((cat) => (
        <section key={cat} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <h2 className="px-4 py-3 border-b border-gray-100 font-extrabold text-brand-black text-sm">{cat}</h2>
          <ul className="divide-y divide-gray-50">
            {itens
              .filter((i) => i.categoria === cat && i.nome !== 'Feijoada')
              .map((i) => (
                <ItemRow key={i.id} item={i} onStatusChange={atualizarStatus} onAtualizado={atualizarDados} />
              ))}
          </ul>
        </section>
      ))}

      <p className="text-[11px] text-gray-400 text-center pb-2">
        Edite nome e preço direto nos campos. Use os botões para definir o status de cada item.
      </p>
    </div>
  );
}
