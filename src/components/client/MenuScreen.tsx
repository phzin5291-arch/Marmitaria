import { useMemo, useState } from 'react';
import { Drumstick, CupSoda, Search, ShoppingBasket, Utensils, Plus, Minus, Loader2 } from 'lucide-react';
import { formatarPreco } from '@/lib/supabase';
import type { Carrinho } from '@/ClientApp';
import type { ItemCardapio, ItemSelecionado } from '@/lib/supabase';

const LIMITE_ACOMP = 4;
const LIMITE_CARNES = 2;

function ItemBotao({ item, selecionado, disabled, onToggle }: { item: ItemCardapio; selecionado: boolean; disabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      disabled={disabled && !selecionado}
      className={`relative w-full rounded-xl px-3 py-3 text-sm font-bold border-2 transition-all active:scale-95 disabled:cursor-not-allowed ${
        selecionado
          ? 'bg-brand-yellow border-brand-yellow text-brand-black shadow'
          : 'bg-white border-gray-200 text-gray-700 hover:border-brand-yellow'
      } ${item.status === 'esgotado' ? 'grayscale opacity-60' : ''}`}
    >
      {item.status === 'esgotado' && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-red-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full tracking-wide">
          ESGOTADO
        </span>
      )}
      <span className="block truncate">{item.nome}</span>
      <span className={`block text-xs mt-0.5 ${selecionado ? 'text-brand-black/70' : 'text-gray-400'}`}>
        {Number(item.preco) > 0 ? formatarPreco(Number(item.preco)) : 'Incluído'}
      </span>
    </button>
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
  const [categoria, setCategoria] = useState<'Acompanhamento' | 'Carne' | 'Bebida'>('Acompanhamento');

  const visiveis = useMemo(() => itens.filter((i) => i.status !== 'oculto' && i.nome !== 'Marmita'), [itens]);

  const tamanho = carrinho.tamanho;
  const selecionadosDaCategoria = (cat: 'Acompanhamento' | 'Carne' | 'Bebida') =>
    cat === 'Acompanhamento' ? carrinho.acompanhamentos : cat === 'Carne' ? carrinho.carnes : carrinho.bebidas;

  function toggleItem(item: ItemCardapio) {
    const sel: ItemSelecionado = { id: item.id, nome: item.nome, preco: Number(item.preco) };
    if (categoria === 'Acompanhamento') {
      const lista = carrinho.acompanhamentos;
      const existe = lista.some((i) => i.id === item.id);
      if (existe) setCarrinho({ ...carrinho, acompanhamentos: lista.filter((i) => i.id !== item.id) });
      else if (lista.length < LIMITE_ACOMP) setCarrinho({ ...carrinho, acompanhamentos: [...lista, sel] });
    } else if (categoria === 'Carne') {
      const lista = carrinho.carnes;
      const existe = lista.some((i) => i.id === item.id);
      if (existe) setCarrinho({ ...carrinho, carnes: lista.filter((i) => i.id !== item.id) });
      else if (lista.length < LIMITE_CARNES) setCarrinho({ ...carrinho, carnes: [...lista, sel] });
    } else {
      const lista = carrinho.bebidas;
      const existe = lista.some((i) => i.id === item.id);
      if (existe) setCarrinho({ ...carrinho, bebidas: lista.filter((i) => i.id !== item.id) });
      else setCarrinho({ ...carrinho, bebidas: [...lista, sel] });
    }
  }

  const itensCategoria = visiveis.filter((i) => i.categoria === categoria);
  const selecionados = selecionadosDaCategoria(categoria);
  const limiteCategoria = categoria === 'Acompanhamento' ? LIMITE_ACOMP : categoria === 'Carne' ? LIMITE_CARNES : Infinity;

  return (
    <div className="min-h-screen bg-brand-black">
      <header className="px-4 pt-8 pb-4">
        <p className="text-brand-yellow text-xs font-extrabold uppercase tracking-widest">Marmitaria Express</p>
        <h1 className="text-white text-2xl font-extrabold mt-1">Monte sua marmita</h1>
        {tamanho && (
          <div className="mt-3 inline-flex items-center gap-2 bg-brand-yellow/10 border border-brand-yellow/30 rounded-full px-4 py-1.5">
            <Utensils className="w-4 h-4 text-brand-yellow" />
            <span className="text-brand-yellow text-sm font-extrabold">{tamanho.nome}</span>
          </div>
        )}
      </header>

      <div className="bg-gray-100 rounded-t-3xl min-h-[70vh] px-4 py-5">
        <div className="grid grid-cols-3 gap-2 mb-5">
          {(
            [
              { id: 'Acompanhamento', label: 'Acomp.', icon: Search },
              { id: 'Carne', label: 'Carnes', icon: Drumstick },
              { id: 'Bebida', label: 'Bebidas', icon: CupSoda },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setCategoria(id)}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold border-2 transition-all active:scale-95 ${
                categoria === id
                  ? 'bg-brand-black text-brand-yellow border-brand-black'
                  : 'bg-white text-gray-500 border-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        <p className="text-xs font-bold text-gray-500 mb-3">
          {categoria === 'Carne'
            ? `Escolha até ${LIMITE_CARNES} carnes (${selecionados.length}/${LIMITE_CARNES})`
            : categoria === 'Acompanhamento'
              ? `Escolha até ${LIMITE_ACOMP} acompanhamentos (${selecionados.length}/${LIMITE_ACOMP})`
              : 'Bebidas avulsas (opcional)'}
        </p>

        <div className="grid grid-cols-2 gap-2">
          {itensCategoria.map((item) => {
            const disabled =
              (categoria === 'Acompanhamento' && carrinho.acompanhamentos.length >= LIMITE_ACOMP) ||
              (categoria === 'Carne' && carrinho.carnes.length >= LIMITE_CARNES);
            return (
              <ItemBotao
                key={item.id}
                item={item}
                selecionado={selecionados.some((i) => i.id === item.id)}
                disabled={disabled}
                onToggle={() => toggleItem(item)}
              />
            );
          })}
          {categoria === 'Acompanhamento' && feijoadaVisivel && itensCategoria.length === 0 && (
            <p className="col-span-2 text-xs text-gray-400 text-center py-4">Feijoada indisponível hoje.</p>
          )}
        </div>

        <div className="sticky bottom-20 mt-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <ShoppingBasket className="w-5 h-5 text-brand-black shrink-0" />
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
              Continuar <Plus className="w-4 h-4 rotate-90" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
