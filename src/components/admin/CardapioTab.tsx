import { useEffect, useState } from 'react';
import { Loader2, RotateCcw, Ban, Eye, EyeOff, Check } from 'lucide-react';
import { supabase, formatarPreco } from '@/lib/supabase';
import type { Configuracoes, ItemCardapio, StatusItem } from '@/lib/supabase';

const CICLO: Record<StatusItem, StatusItem> = {
  ativo: 'esgotado',
  esgotado: 'oculto',
  oculto: 'ativo',
};

const STATUS_LABEL: Record<StatusItem, string> = {
  ativo: 'Ativo',
  esgotado: 'Esgotado',
  oculto: 'Oculto',
};

const FEIJOADA_MODO_LABEL: Record<Configuracoes['feijoada_modo'], string> = {
  auto: 'Auto (sextas)',
  sempre: 'Sempre',
  nunca: 'Nunca',
};

function StatusChip({ status }: { status: StatusItem }) {
  const estilos: Record<StatusItem, string> = {
    ativo: 'bg-green-100 text-green-700',
    esgotado: 'bg-red-100 text-red-600',
    oculto: 'bg-gray-200 text-gray-500',
  };
  return (
    <span className={`text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full ${estilos[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function ItemRow({ item, onChange }: { item: ItemCardapio; onChange: (novo: StatusItem) => void }) {
  const [salvando, setSalvando] = useState(false);
  const esgotado = item.status === 'esgotado';
  const oculto = item.status === 'oculto';

  async function alternar() {
    const proximo = CICLO[item.status];
    setSalvando(true);
    const { error } = await supabase.from('itens_cardapio').update({ status: proximo }).eq('id', item.id);
    setSalvando(false);
    if (!error) onChange(proximo);
  }

  return (
    <li
      className={`flex items-center justify-between gap-3 px-4 py-3 ${oculto ? 'opacity-40' : esgotado ? 'opacity-60' : ''}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-bold text-gray-900 text-sm truncate">{item.nome}</p>
          <StatusChip status={item.status} />
        </div>
        <p className="text-xs text-gray-500">
          {item.categoria} • {formatarPreco(Number(item.preco))}
        </p>
      </div>
      <button
        onClick={alternar}
        disabled={salvando}
        title={`Mudar para ${STATUS_LABEL[CICLO[item.status]]}`}
        className="shrink-0 w-9 h-9 rounded-xl border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-brand-yellow hover:text-brand-black active:scale-90 transition disabled:opacity-50"
      >
        {salvando ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : oculto ? (
          <EyeOff className="w-4 h-4" />
        ) : esgotado ? (
          <Ban className="w-4 h-4 text-red-500" />
        ) : (
          <Check className="w-4 h-4 text-green-600" />
        )}
      </button>
    </li>
  );
}

export default function CardapioTab({ config, onConfigChange }: { config: Configuracoes | null; onConfigChange: (c: Configuracoes) => void }) {
  const [itens, setItens] = useState<ItemCardapio[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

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

  async function ciclarFeijoada() {
    if (!config) return;
    const ordem: Configuracoes['feijoada_modo'][] = ['auto', 'sempre', 'nunca'];
    const proximo = ordem[(ordem.indexOf(config.feijoada_modo) + 1) % ordem.length];
    const { error } = await supabase.from('configuracoes').update({ feijoada_modo: proximo }).eq('id', 1);
    if (!error) onConfigChange({ ...config, feijoada_modo: proximo });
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

  const categorias: ItemCardapio['categoria'][] = ['Tamanho', 'Acompanhamento', 'Carne', 'Bebida'];

  return (
    <div className="px-4 py-4 space-y-4">
      <section className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-brand-black text-sm">Feijoada</h2>
            <p className="text-[11px] text-gray-500">
              {FEIJOADA_MODO_LABEL[config?.feijoada_modo ?? 'auto']}
            </p>
          </div>
          <button
            onClick={ciclarFeijoada}
            className="text-xs font-extrabold bg-brand-black text-brand-yellow px-3 py-2 rounded-xl active:scale-95 transition"
          >
            Alternar modo
          </button>
        </div>
        {itens
          .filter((i) => i.nome === 'Feijoada')
          .map((i) => (
            <ItemRow key={i.id} item={i} onChange={(s) => atualizarStatus(i.id, s)} />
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
                <ItemRow key={i.id} item={i} onChange={(s) => atualizarStatus(i.id, s)} />
              ))}
          </ul>
        </section>
      ))}

      <p className="text-[11px] text-gray-400 text-center pb-2">
        Toque no botão do item para alternar: Ativo → Esgotado → Oculto → Ativo.
      </p>
    </div>
  );
}
