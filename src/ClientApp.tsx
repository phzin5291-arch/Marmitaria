import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Lock } from 'lucide-react';
import type { ItemCardapio, ItemSelecionado, Pedido, Configuracoes } from '@/lib/supabase';
import MenuScreen from '@/components/client/MenuScreen';
import ScheduleScreen from '@/components/client/ScheduleScreen';
import PaymentScreen from '@/components/client/PaymentScreen';
import ReceiptScreen from '@/components/client/ReceiptScreen';
import SuspendedScreen from '@/components/client/SuspendedScreen';

export interface Carrinho {
  tamanho: ItemSelecionado | null;
  acompanhamentos: ItemSelecionado[];
  carnes: ItemSelecionado[];
  bebidas: ItemSelecionado[];
  horario: string | null;
}

const carrinhoInicial: Carrinho = {
  tamanho: null,
  acompanhamentos: [],
  carnes: [],
  bebidas: [],
  horario: null,
};

function calcularTotal(c: Carrinho): number {
  const itens = [c.tamanho, ...c.carnes, ...c.acompanhamentos, ...c.bebidas].filter(Boolean) as ItemSelecionado[];
  return itens.reduce((s, i) => s + Number(i.preco), 0);
}

export default function ClientApp() {
  const [config, setConfig] = useState<Configuracoes | null>(null);
  const [itens, setItens] = useState<ItemCardapio[]>([]);
  const [loading, setLoading] = useState(true);
  const [carrinho, setCarrinho] = useState<Carrinho>(carrinhoInicial);
  const [etapa, setEtapa] = useState<1 | 2 | 3 | 4>(1);
  const [pedido, setPedido] = useState<Pedido | null>(null);

  const hoje = new Date().getDay();
  const feijoadaItem = itens.find((i) => i.categoria === 'Acompanhamento' && i.nome === 'Feijoada');
  const modo = config?.feijoada_modo ?? 'auto';
  // A Feijoada é habilitada para o dia pelo modo (sempre/auto na sexta). Nesse caso
  // segue a regra dos 3 status (esgotada = visível apagada; oculta = some). Fora do
  // dia permitido, ela é removida da lista completamente.
  const feijoadaHabilitada = modo === 'sempre' || (modo === 'auto' && hoje === 5);
  const feijoadaVisivel = feijoadaHabilitada && feijoadaItem != null;
  const itensVisiveis = feijoadaHabilitada
    ? itens
    : itens.filter((i) => i.nome !== 'Feijoada');

  // A marmita única (R$ 18) já vem pré-selecionada para o cliente montar o resto direto.
  const marmitaPadrao = itens
    .filter((i) => i.categoria === 'Tamanho' && i.status !== 'oculto')
    .map((i) => ({ id: i.id, nome: i.nome, preco: Number(i.preco) }))[0] ?? null;

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [cfgRes, itensRes] = await Promise.all([
        supabase.from('configuracoes').select('*').eq('id', 1).maybeSingle(),
        supabase.from('itens_cardapio').select('*').order('id'),
      ]);
      if (cfgRes.data) setConfig(cfgRes.data);
      if (itensRes.data) setItens(itensRes.data);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    if (marmitaPadrao) {
      setCarrinho((c) => (c.tamanho ? c : { ...c, tamanho: marmitaPadrao }));
    }
  }, [marmitaPadrao]);

  // Se a Feijoada sair do ar (oculta ou dia/modo mudou), ela sai do carrinho.
  useEffect(() => {
    if (!feijoadaVisivel || feijoadaItem?.status !== 'ativo') {
      setCarrinho((c) =>
        c.acompanhamentos.some((a) => a.nome === 'Feijoada')
          ? { ...c, acompanhamentos: c.acompanhamentos.filter((a) => a.nome !== 'Feijoada') }
          : c
      );
    }
  }, [feijoadaVisivel, feijoadaItem]);

  useEffect(() => {
    if (!config) return;
    const channel = supabase
      .channel('config-changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'configuracoes', filter: 'id=eq.1' },
        (payload) => setConfig(payload.new as Configuracoes)
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [config]);

  async function finalizarPedido(dados: { nome: string; whatsapp: string }) {
    const itensSelecionados: ItemSelecionado[] = [
      carrinho.tamanho,
      ...carrinho.carnes,
      ...carrinho.acompanhamentos,
      ...carrinho.bebidas,
    ]
      .filter(Boolean)
      .map((i) => ({ id: i!.id, nome: i!.nome, preco: Number(i!.preco) }));

    // O pedido nasce sem número (aguardando pagamento); a numeração vem só
    // depois de confirmar o pagamento, via marcar_pago.
    setFinalizando(true);
    setErroFinalizar('');
    const { data, error } = await supabase
      .rpc('criar_pedido', {
        p_nome: dados.nome,
        p_whatsapp: dados.whatsapp,
        p_itens: itensSelecionados,
        p_valor: calcularTotal(carrinho),
        p_horario: carrinho.horario!,
      })
      .select()
      .single();
    setFinalizando(false);

    if (error || !data) {
      setErroFinalizar('Não foi possível criar o pedido. Tente novamente.');
      return;
    }
    setPedido(data as Pedido);
    setEtapa(3);
  }

  const [confirmandoPagamento, setConfirmandoPagamento] = useState(false);
  const [erroPagamento, setErroPagamento] = useState('');
  const [finalizando, setFinalizando] = useState(false);
  const [erroFinalizar, setErroFinalizar] = useState('');

  // O número do pedido (#1, #2, #3...) só é atribuído pelo banco quando o
  // pagamento é confirmado, contando os pedidos pagos do dia.
  async function marcarPago() {
    if (!pedido) return;
    setConfirmandoPagamento(true);
    setErroPagamento('');
    const { data, error } = await supabase
      .rpc('marcar_pago', { p_pedido_id: pedido.id })
      .select()
      .single();
    setConfirmandoPagamento(false);
    if (error || !data) {
      setErroPagamento('Não foi possível confirmar agora. Tente novamente.');
      return;
    }
    setPedido(data as Pedido);
    setEtapa(4);
  }

  function voltarInicio() {
    setCarrinho({ ...carrinhoInicial, tamanho: marmitaPadrao });
    setPedido(null);
    setEtapa(1);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center">
        <div className="animate-pulse text-brand-yellow font-bold text-lg">Carregando...</div>
      </div>
    );
  }

  function irParaAdmin() {
    window.history.pushState({}, '', '/admin');
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  function irParaMaster() {
    window.history.pushState({}, '', '/master');
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  if (config && !config.sistema_ativo) {
    return <SuspendedScreen nomeLoja={config.nome_loja} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 pb-24">
      {etapa === 1 && (
        <MenuScreen
          itens={itensVisiveis.filter((i) => i.status !== 'oculto')}
          feijoadaVisivel={feijoadaVisivel}
          carrinho={carrinho}
          setCarrinho={setCarrinho}
          total={calcularTotal(carrinho)}
          onContinuar={() => setEtapa(2)}
        />
      )}
      {etapa === 2 && (
        <ScheduleScreen
          carrinho={carrinho}
          setCarrinho={setCarrinho}
          total={calcularTotal(carrinho)}
          onVoltar={() => setEtapa(1)}
          onFinalizar={finalizarPedido}
          finalizando={finalizando}
          erro={erroFinalizar}
        />
      )}
      {etapa === 3 && pedido && (
        <PaymentScreen pedido={pedido} onPago={marcarPago} confirmando={confirmandoPagamento} erro={erroPagamento} />
      )}
      {etapa === 4 && pedido && (
        <ReceiptScreen pedido={pedido} nomeLoja={config?.nome_loja ?? 'Marmitaria Express'} onNovo={voltarInicio} />
      )}
      {etapa !== 4 && (
        <footer className="flex items-center justify-between text-xs text-gray-400 py-6 px-4">
          <button
            onClick={irParaMaster}
            aria-label="Controle master"
            title="Controle Master"
            className="p-1 text-gray-300 hover:text-gray-500 active:scale-90 transition"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>
          <span>Retirada no balcão • Pedidos agendados</span>
          <button
            onClick={irParaAdmin}
            aria-label="Painel administrativo"
            title="Painel Administrativo"
            className="p-1 text-gray-300 hover:text-gray-500 active:scale-90 transition"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>
        </footer>
      )}
    </div>
  );
}
