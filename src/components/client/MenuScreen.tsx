import { useMemo } from 'react';
import { Utensils, Plus, Drumstick, Cookie, CupSoda } from 'lucide-react';
import { formatarPreco } from '@/lib/supabase';
import type { Carrinho } from '@/ClientApp';
import type { ItemCardapio, ItemSelecionado } from '@/lib/supabase';

const LIMITE_ACOMP = 4;
const LIMITE_CARNES = 2;

const ICONE_CATEGORIA: Partial<Record<ItemCardapio['categoria'], typeof Cookie>> = {
  Acompanhamento: Cookie,
  Carne: Drumstick,
  Bebida: CupSoda,
} as const;

function ItemLinha({
  item,
  selecionado,
  disabled,
  onToggle,
}: {
  item: ItemCardapio;
  selecionado: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const Icone = ICONE_CATEGORIA[item.categoria] ?? Utensils;  return (
    <button
      onClick={onToggle}
      disabled={disabled && !selecionado}
      className={`relative w-full flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left border-2 transition-all active:scale-[0.98] disabled:cursor-not-allowed ${
        selecionado
          ? 'bg-brand-yellow border-brand-yellow text-brand-black shadow'
          : 'bg-white border-gray-200 text-gray-700 hover:border-brand-yellow'
      } ${item.status === 'esgotado' ? 'grayscale opacity-60' : ''}`}
    >
      <span
        className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
          selecionado ? 'bg-brand-black/10 text-brand-black' : 'bg-gray-100 text-gray-400'
        }`}
      >
        <Icone className="w-5 h-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{item.nome}</span>
        <span className={`block text-xs mt-0.5 ${selecionado ? 'text-brand-black/70' : 'text-gray-400'}`}>
          {Number(item.preco) > 0 ? formatarPreco(Number(item.preco)) : 'Incluído'}
        </span>
      </span>
      <span
        className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-[11px] font-extrabold ${
          selecionado ? 'bg-brand-black border-brand-black text-brand-yellow' : 'border-gray-300 text-transparent'
        }`}
      >
        ✓
      </span>
      {item.status === 'esgotado' && (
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
  carrinho,
  setCarrinho,
}: {
  titulo: string;
  descricao: string;
  itens: ItemCardapio[];
  carrinho: Carrinho;
  setCarrinho: (c: Carrinho) => void;
}) {
  const ehAcompanhamento = itens[0]?.categoria === 'Acompanhamento';
  const ehCarne = itens[0]?.categoria === 'Carne';
  const selecionados: ItemSelecionado[] = ehAcompanhamento
    ? carrinho.acompanhamentos
    : ehCarne
      ? carrinho.carnes
      : carrinho.bebidas;
  const limite = ehAcompanhamento ? LIMITE_ACOMP : ehCarne ? LIMITE_CARNES : Infinity;

  function toggleItem(item: ItemCardapio) {
    const sel: ItemSelecionado = { id: item.id, nome: item.nome, preco: Number(item.preco) };
    if (ehAcompanhamento) {
      const existe = carrinho.acompanhamentos.some((i) => i.id === item.id);
      if (existe) setCarrinho({ ...carrinho, acompanhamentos: carrinho.acompanhamentos.filter((i) => i.id !== item.id) });
      else if (carrinho.acompanhamentos.length < LIMITE_ACOMP)
        setCarrinho({ ...carrinho, acompanhamentos: [...carrinho.acompanhamentos, sel] });
    } else if (ehCarne) {
      const existe = carrinho.carnes.some((i) => i.id === item.id);
      if (existe) setCarrinho({ ...carrinho, carnes: carrinho.carnes.filter((i) => i.id !== item.id) });
      else if (carrinho.carnes.length < LIMITE_CARNES)
        setCarrinho({ ...carrinho, carnes: [...carrinho.carnes, sel] });
    } else {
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
          {Number.isFinite(limite) ? `${selecionados.length}/${limite}` : 'Opcional'}
        </p>
      </div>
      <p className="text-xs text-gray-400 mb-2 px-1">{descricao}</p>
      <div className="flex flex-col gap-2">
        {itens.map((item) => (
          <ItemLinha
            key={item.id}
            item={item}
            selecionado={selecionados.some((i) => i.id === item.id)}
            disabled={selecionados.length >= limite}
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

  return (
    <div className="min-h-screen bg-brand-black">
      <header className="bg-brand-yellow px-4 pt-8 pb-5">
        <p className="text-brand-black/60 text-xs font-extrabold uppercase tracking-widest">Marmitaria Express</p>
        <h1 className="text-brand-black text-2xl font-extrabold mt-1">Monte sua marmita</h1>
      </header>
      <div className="bg-brand-black px-4 py-3">
        <p className="text-white text-sm font-bold text-center">
          Agende seu horário e retire sem fila
        </p>
      </div>

      <div className="bg-gray-100 rounded-t-3xl min-h-[70vh] px-4 py-5">
        {acompanhamentos.length === 0 && carnes.length === 0 && bebidas.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-10">
            Nenhum item disponível no momento. Volte mais tarde.
          </p>
        )}

        {acompanhamentos.length > 0 && (
          <SecaoCategoria
            titulo="Acompanhamentos"
            descricao="Escolha até 4 para acompanhar sua marmita"
            itens={acompanhamentos}
            carrinho={carrinho}
            setCarrinho={setCarrinho}
          />
        )}

        {carnes.length > 0 && (
          <SecaoCategoria
            titulo="Carnes"
            descricao="Escolha até 2 carnes do churrasco"
            itens={carnes}
            carrinho={carrinho}
            setCarrinho={setCarrinho}
          />
        )}

        {bebidas.length > 0 && (
          <SecaoCategoria
            titulo="Bebidas"
            descricao="Opcionais, pagas à parte"
            itens={bebidas}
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
            <button
              onClick={onContinuar}
              className="bg-brand-yellow text-brand-black font-extrabold text-sm px-5 py-3 rounded-xl flex items-center gap-1.5 active:scale-95 transition"
            >
              Continuar <Plus className="w-4 h-4 rotate-45" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
