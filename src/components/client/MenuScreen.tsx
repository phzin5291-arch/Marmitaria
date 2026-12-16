import { useMemo, useEffect } from 'react';
import { Utensils, Plus, Drumstick, Cookie, CupSoda, Lock } from 'lucide-react';
import { formatarPreco } from '@/lib/supabase';
import type { Carrinho } from '@/ClientApp';
import type { ItemCardapio, ItemSelecionado } from '@/lib/supabase';

const LIMITE_CARNES_BASE = 3;
const LIMITE_CARNES_FEIJOADA = 2;

const ICONE_CATEGORIA: Partial<Record<ItemCardapio['categoria'], typeof Cookie>> = {
  Acompanhamento: Cookie,
  Carne: Drumstick,
  Bebida: CupSoda,
} as const;

function ItemLinha({
  item,
  selecionado,
  bloqueado,
  onToggle,
}: {
  item: ItemCardapio;
  selecionado: boolean;
  bloqueado: boolean;
  onToggle: () => void;
}) {
  const Icone = ICONE_CATEGORIA[item.categoria] ?? Utensils;
  const esgotado = item.status === 'esgotado';
  return (
    <button
      onClick={onToggle}
      disabled={esgotado || (bloqueado && !selecionado)}
      className={`relative w-full flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left border-2 transition-all active:scale-[0.98] disabled:cursor-not-allowed ${
        esgotado
          ? 'bg-gray-100 border-gray-200 text-gray-400 grayscale cursor-not-allowed'
          : selecionado
            ? 'bg-brand-yellow border-brand-yellow text-brand-black shadow'
            : 'bg-white border-gray-200 text-gray-700 hover:border-brand-yellow'
      }`}
    >
      <span
        className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
          esgotado
            ? 'bg-gray-200 text-gray-400'
            : selecionado
              ? 'bg-brand-black/10 text-brand-black'
              : 'bg-gray-100 text-gray-400'
        }`}
      >
        {esgotado ? <Lock className="w-5 h-5" /> : <Icone className="w-5 h-5" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{item.nome}</span>
        <span
          className={`block text-xs mt-0.5 ${esgotado ? 'text-gray-400' : selecionado ? 'text-brand-black/70' : 'text-gray-400'}`}
        >
          {esgotado ? 'Indisponível hoje' : Number(item.preco) > 0 ? formatarPreco(Number(item.preco)) : 'Incluído'}
        </span>
      </span>
      <span
        className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-[11px] font-extrabold ${
          selecionado ? 'bg-brand-black border-brand-black text-brand-yellow' : 'border-gray-300 text-transparent'
        }`}
      >
        ✓
      </span>
      {esgotado && (
        <span className="absolute top-2 right-3 bg-red-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full tracking-wide">
          ESGOTADO
        </span>
      )}
    </button>
  );
}

function SecaoCategoria({
  titulo,
  descricao,
  itens,
  selecionados,
  limite,
  carrinho,
  setCarrinho,
}: {
  titulo: string;
  descricao: string;
  itens: ItemCardapio[];
  selecionados: ItemSelecionado[];
  limite: number;
  carrinho: Carrinho;
  setCarrinho: (c: Carrinho) => void;
}) {
  const ehAcompanhamento = itens[0]?.categoria === 'Acompanhamento';
  const ehCarne = itens[0]?.categoria === 'Carne';
  const ehBebida = itens[0]?.categoria === 'Bebida';

  function toggleItem(item: ItemCardapio) {
    if (item.status === 'esgotado') return;
    const sel: ItemSelecionado = { id: item.id, nome: item.nome, preco: Number(item.preco) };
    if (ehAcompanhamento) {
      const existe = carrinho.acompanhamentos.some((i) => i.id === item.id);
      if (existe) setCarrinho({ ...carrinho, acompanhamentos: carrinho.acompanhamentos.filter((i) => i.id !== item.id) });
      else setCarrinho({ ...carrinho, acompanhamentos: [...carrinho.acompanhamentos, sel] });
    } else if (ehCarne) {
      const existe = carrinho.carnes.some((i) => i.id === item.id);
      if (existe) setCarrinho({ ...carrinho, carnes: carrinho.carnes.filter((i) => i.id !== item.id) });
      else if (carrinho.carnes.length < limite) setCarrinho({ ...carrinho, carnes: [...carrinho.carnes, sel] });
    } else if (ehBebida) {
      const existe = carrinho.bebidas.some((i) => i.id === item.id);
      if (existe) setCarrinho({ ...carrinho, bebidas: carrinho.bebidas.filter((i) => i.id !== item.id) });
      else setCarrinho({ ...carrinho, bebidas: [...carrinho.bebidas, sel] });
    }
  }

  return (
    <section className="mb-6">
      <div className="flex items-baseline justify-between gap-2 mb-2 px-1">
        <h2 className="text-sm font-extrabold text-brand-black">{titulo}</h2>
        <p className="text-xs font-bold text-gray-500">
          {Number.isFinite(limite) ? `Escolha até ${limite}` : descricao}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        {itens.map((item) => (
          <ItemLinha
            key={item.id}
            item={item}
            selecionado={selecionados.some((i) => i.id === item.id)}
            bloqueado={selecionados.length >= limite}
            onToggle={() => toggleItem(item)}
          />
        ))}
      </div>
    </section>
  );
}

export default function MenuScreen({
  itens,
  feijoadaVisivel,
  carrinho,
  setCarrinho,
  total,
  onContinuar,
}: {
  itens: ItemCardapio[];
  feijoadaVisivel: boolean;
  carrinho: Carrinho;
  setCarrinho: (c: Carrinho) => void;
  total: number;
  onContinuar: () => void;
}) {
  const visiveis = useMemo(() => itens.filter((i) => i.status !== 'oculto' && i.nome !== 'Marmita'), [itens]);

  const acompanhamentos = visiveis.filter((i) => i.categoria === 'Acompanhamento');
  const carnes = visiveis.filter((i) => i.categoria === 'Carne');
  const bebidas = visiveis.filter((i) => i.categoria === 'Bebida');

  const marmita = itens.find((i) => i.categoria === 'Tamanho' && i.status !== 'oculto');
  const feijoadaItem = itens.find((i) => i.categoria === 'Acompanhamento' && i.nome === 'Feijoada');
  const feijoadaSelecionada = !!feijoadaItem && carrinho.acompanhamentos.some((a) => a.id === feijoadaItem.id);
  const limiteCarnes = feijoadaSelecionada ? LIMITE_CARNES_FEIJOADA : LIMITE_CARNES_BASE;

  // Se a Feijoada sair do ar (esgotada/oculta/dia mudou) ou o limite cair,
  // ajusta o carrinho na hora: desmarca esgotados e remove carnes em excesso.
  useEffect(() => {
    const idsAcompValidos = new Set(acompanhamentos.filter((i) => i.status === 'ativo').map((i) => i.id));
    const idsCarnesValidos = new Set(carnes.filter((i) => i.status === 'ativo').map((i) => i.id));
    const idsBebidasValidos = new Set(bebidas.filter((i) => i.status === 'ativo').map((i) => i.id));

    const precisaCorrigir =
      carrinho.acompanhamentos.some((a) => !idsAcompValidos.has(a.id)) ||
      carrinho.carnes.some((c) => !idsCarnesValidos.has(c.id)) ||
      carrinho.bebidas.some((b) => !idsBebidasValidos.has(b.id)) ||
      carrinho.carnes.length > limiteCarnes;

    if (!precisaCorrigir) return;

    const novosAcomp = carrinho.acompanhamentos.filter((a) => idsAcompValidos.has(a.id));
    let novasCarnes = carrinho.carnes.filter((c) => idsCarnesValidos.has(c.id)).slice(0, limiteCarnes);
    const novasBebidas = carrinho.bebidas.filter((b) => idsBebidasValidos.has(b.id));

    // Se perdeu a Feijoada, devolve a 3ª carne cortada pelo limite especial (quando couber).
    if (!novosAcomp.some((a) => a.nome === 'Feijoada') && novasCarnes.length === LIMITE_CARNES_FEIJOADA) {
      const terceira = carrinho.carnes.filter((c) => idsCarnesValidos.has(c.id)).slice(LIMITE_CARNES_FEIJOADA, LIMITE_CARNES_BASE);
      if (terceira.length) novasCarnes = [...novasCarnes, ...terceira];
    }

    setCarrinho({ ...carrinho, acompanhamentos: novosAcomp, carnes: novasCarnes, bebidas: novasBebidas });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itens]);

  const temCarne = carrinho.carnes.length > 0;

  return (
    <div className="min-h-screen bg-brand-black">
      <header className="bg-brand-yellow px-4 pt-8 pb-5">
        <p className="text-brand-black/60 text-xs font-extrabold uppercase tracking-widest">Marmitaria Express</p>
        <h1 className="text-brand-black text-2xl font-extrabold mt-1">Monte sua marmita</h1>
      </header>
      <div className="bg-brand-black px-4 py-3">
        <p className="text-white text-sm font-bold text-center">Agende seu horário e retire sem fila</p>
      </div>

      <div className="bg-gray-100 rounded-t-3xl min-h-[70vh] px-4 py-5">
        <section className="mb-6">
          <div className="flex items-center gap-2 mb-2 px-1">
            <h2 className="text-sm font-extrabold text-brand-black">Sua Marmita</h2>
            <span className="bg-red-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full tracking-wide">
              OBRIGATÓRIO
            </span>
          </div>
          {marmita ? (
            <div className="w-full flex items-center gap-3 rounded-2xl px-4 py-3.5 bg-brand-yellow border-2 border-brand-yellow text-brand-black shadow">
              <span className="shrink-0 w-10 h-10 rounded-xl bg-brand-black/10 flex items-center justify-center">
                <Utensils className="w-5 h-5 text-brand-black" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{marmita.nome}</span>
                <span className="block text-xs mt-0.5 text-brand-black/70">{formatarPreco(Number(marmita.preco))}</span>
              </span>
              <span className="shrink-0 w-6 h-6 rounded-full border-2 bg-brand-black border-brand-black text-brand-yellow flex items-center justify-center text-[11px] font-extrabold">
                ✓
              </span>
            </div>
          ) : (
            <p className="text-xs text-gray-400 px-1 py-3">Nenhuma marmita disponível no momento.</p>
          )}
        </section>

        {acompanhamentos.length > 0 && (
          <SecaoCategoria
            titulo="Acompanhamentos"
            descricao="Escolha quantos quiser"
            itens={acompanhamentos}
            selecionados={carrinho.acompanhamentos}
            limite={Infinity}
            carrinho={carrinho}
            setCarrinho={setCarrinho}
          />
        )}

        {carnes.length > 0 && (
          <SecaoCategoria
            titulo="Carnes"
            descricao={feijoadaSelecionada ? 'Escolha até 2 (com Feijoada selecionada)' : 'Escolha até 3 carnes'}
            itens={carnes}
            selecionados={carrinho.carnes}
            limite={limiteCarnes}
            carrinho={carrinho}
            setCarrinho={setCarrinho}
          />
        )}

        {bebidas.length > 0 && (
          <SecaoCategoria
            titulo="Bebidas"
            descricao="Opcionais, pagas à parte"
            itens={bebidas}
            selecionados={carrinho.bebidas}
            limite={Infinity}
            carrinho={carrinho}
            setCarrinho={setCarrinho}
          />
        )}

        <div className="sticky bottom-20 mt-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Utensils className="w-5 h-5 text-brand-black shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-gray-400 leading-none">
                  {[...carrinho.carnes, ...carrinho.acompanhamentos, ...carrinho.bebidas].length} itens
                </p>
                <p className="font-extrabold text-brand-black">{formatarPreco(total)}</p>
              </div>
            </div>
            {temCarne ? (
              <button
                onClick={onContinuar}
                className="bg-brand-yellow text-brand-black font-extrabold text-sm px-5 py-3 rounded-xl flex items-center gap-1.5 active:scale-95 transition"
              >
                Continuar <Plus className="w-4 h-4 rotate-45" />
              </button>
            ) : (
              <button
                disabled
                className="bg-gray-300 text-gray-500 font-extrabold text-sm px-5 py-3 rounded-xl flex items-center gap-1.5 cursor-not-allowed"
              >
                Escolha ao menos 1 carne
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
