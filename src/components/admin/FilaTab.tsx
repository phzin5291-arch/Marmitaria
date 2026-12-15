import { useEffect, useState } from 'react';
import { Loader2, RotateCcw, ClipboardList, Clock, CheckCircle2, PackageCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Pedido } from '@/lib/supabase';

function StatusBadge({ status }: { status: Pedido['status_preparo'] }) {
  const mapa = {
    aguardando: { label: 'Aguardando', icon: Clock, classes: 'bg-yellow-100 text-yellow-700' },
    pronto: { label: 'Pronto', icon: CheckCircle2, classes: 'bg-green-100 text-green-700' },
    entregue: { label: 'Entregue', icon: PackageCheck, classes: 'bg-gray-200 text-gray-600' },
  } as const;
  const { label, icon: Icon, classes } = mapa[status];
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${classes}`}
    >
      <Icon className="w-3 h-3" /> {label}
    </span>
  );
}

export default function FilaTab() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [atualizandoId, setAtualizandoId] = useState<number | null>(null);

  async function load() {
    const { data, error } = await supabase
      .from('pedidos')
      .select('*')
      .eq('status_pagamento', 'pago')
      .order('codigo_pedido', { ascending: true, nullsFirst: false });
    if (error) setErro('Erro ao carregar a fila.');
    else setErro('');
    if (data) setPedidos(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    const channel = supabase
      .channel('pedidos-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, () => load())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function avancarStatus(p: Pedido) {
    const proximo: Pedido['status_preparo'] = p.status_preparo === 'aguardando' ? 'pronto' : 'entregue';
    setAtualizandoId(p.id);
    const { error } = await supabase.from('pedidos').update({ status_preparo: proximo }).eq('id', p.id);
    setAtualizandoId(null);
    if (!error) setPedidos((prev) => prev.map((x) => (x.id === p.id ? { ...x, status_preparo: proximo } : x)));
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
          onClick={() => {
            setLoading(true);
            load();
          }}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-black underline"
        >
          <RotateCcw className="w-4 h-4" /> Tentar de novo
        </button>
      </div>
    );
  }

  const pagos = pedidos.filter((p) => p.status_preparo !== 'entregue');
  const entregues = pedidos.filter((p) => p.status_preparo === 'entregue');

  return (
    <div className="px-4 py-4 space-y-4">
      <section>
        <h2 className="font-extrabold text-brand-black text-sm px-1 mb-2">Pagos — em aberto ({pagos.length})</h2>
        {pagos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 px-4 py-10 text-center">
            <ClipboardList className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-400 font-semibold">Nenhum pedido pago pendente.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {pagos.map((p) => (
              <li key={p.id} className="bg-white rounded-2xl border border-gray-100 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-extrabold text-brand-black">#{p.codigo_pedido}</p>
                  <StatusBadge status={p.status_preparo} />
                </div>
                <p className="text-sm font-bold text-gray-800 mt-0.5">{p.nome_cliente}</p>
                <p className="text-xs text-gray-500">
                  {p.whatsapp_cliente} • Retirada {p.horario_retirada}
                </p>
                <ul className="mt-1.5 text-xs text-gray-600 list-disc list-inside">
                  {p.itens_selecionados.map((i, idx) => (
                    <li key={idx}>{i.nome}</li>
                  ))}
                </ul>
                <button
                  onClick={() => avancarStatus(p)}
                  disabled={atualizandoId === p.id}
                  className="mt-3 w-full bg-brand-black text-brand-yellow font-extrabold text-sm py-2.5 rounded-xl active:scale-[0.98] transition disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {atualizandoId === p.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : p.status_preparo === 'aguardando' ? (
                    'Marcar Pronto'
                  ) : (
                    'Marcar Entregue'
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {entregues.length > 0 && (
        <section>
          <h2 className="font-extrabold text-gray-500 text-sm px-1 mb-2">Entregues hoje ({entregues.length})</h2>
          <ul className="space-y-1.5">
            {entregues.map((p) => (
              <li
                key={p.id}
                className="bg-white/60 rounded-xl border border-gray-100 px-4 py-2.5 flex items-center justify-between opacity-70"
              >
                <span className="font-extrabold text-gray-600 text-sm">#{p.codigo_pedido}</span>
                <span className="text-xs text-gray-500 font-semibold">{p.nome_cliente}</span>
                <StatusBadge status={p.status_preparo} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
