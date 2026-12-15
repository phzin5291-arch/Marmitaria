import { CheckCircle2, PartyPopper } from 'lucide-react';
import { formatarPreco } from '@/lib/supabase';
import type { Pedido } from '@/lib/supabase';

export default function ReceiptScreen({
  pedido,
  nomeLoja,
  onNovo,
}: {
  pedido: Pedido;
  nomeLoja: string;
  onNovo: () => void;
}) {
  return (
    <div className="min-h-screen bg-brand-black flex flex-col">
      <header className="px-4 pt-10 pb-6 text-center">
        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 className="w-9 h-9 text-green-400" />
        </div>
        <h1 className="text-white text-2xl font-extrabold">Pedido confirmado!</h1>
        <p className="text-white/50 text-sm mt-1">Pagamento aprovado — seu pedido entrou na fila.</p>
      </header>

      <div className="bg-gray-100 flex-1 rounded-t-3xl px-4 py-6">
        <div className="bg-brand-yellow rounded-2xl p-5 text-center shadow-lg">
          <p className="text-xs font-extrabold text-brand-black/60 uppercase tracking-wide">Seu número</p>
          <p className="text-5xl font-extrabold text-brand-black mt-1">#{pedido.codigo_pedido}</p>
          <p className="text-sm font-bold text-brand-black/70 mt-2">
            Retirada às {pedido.horario_retirada}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 mt-4">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">{nomeLoja}</p>
          <p className="font-extrabold text-gray-900">{pedido.nome_cliente}</p>
          <p className="text-sm text-gray-500">{pedido.whatsapp_cliente}</p>
          <ul className="mt-3 border-t border-gray-100 pt-3 space-y-1">
            {pedido.itens_selecionados.map((i, idx) => (
              <li key={idx} className="flex justify-between text-sm">
                <span className="text-gray-700">{i.nome}</span>
                <span className="font-bold text-gray-500">{formatarPreco(Number(i.preco))}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-gray-100 pt-3 mt-3">
            <span className="font-extrabold text-gray-900">Total</span>
            <span className="font-extrabold text-brand-black">{formatarPreco(Number(pedido.valor_total))}</span>
          </div>
        </div>

        <button
          onClick={onNovo}
          className="mt-6 w-full bg-brand-black text-brand-yellow font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <PartyPopper className="w-5 h-5" /> Fazer novo pedido
        </button>
      </div>
    </div>
  );
}
