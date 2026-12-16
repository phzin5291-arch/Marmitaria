import { useState } from 'react';
import { Copy, Check, Loader2, Clock3 } from 'lucide-react';
import { formatarPreco } from '@/lib/supabase';
import type { Pedido } from '@/lib/supabase';

export default function PaymentScreen({
  pedido,
  onPago,
  confirmando,
  erro,
}: {
  pedido: Pedido;
  onPago: () => void;
  confirmando: boolean;
  erro: string;
}) {
  const [copiado, setCopiado] = useState(false);

  const chavePix = 'pix@marmitariaexpress.com.br';

  async function copiar() {
    try {
      await navigator.clipboard.writeText(chavePix);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-black flex flex-col">
      <header className="px-4 pt-8 pb-4 text-center">
        <h1 className="text-white text-2xl font-extrabold">Pagamento via Pix</h1>
        <p className="text-white/50 text-sm mt-1">Pedido recebido! Pague para confirmar sua retirada.</p>
      </header>

      <div className="bg-gray-100 flex-1 rounded-t-3xl px-4 py-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 text-center">
          <Clock3 className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Aguardando Pagamento</p>
          <p className="text-xs text-gray-400 mt-1">
            Seu número na fila (#1, #2, #3...) será gerado assim que o pagamento for confirmado.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-gray-500">Valor</span>
            <span className="text-2xl font-extrabold text-brand-black">{formatarPreco(Number(pedido.valor_total))}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-gray-500">Retirada</span>
            <span className="font-extrabold text-gray-800">{pedido.horario_retirada}</span>
          </div>
          <div className="border-t border-gray-100 pt-3">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Chave Pix</p>
            <button
              onClick={copiar}
              className="w-full flex items-center justify-between gap-2 bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 active:scale-[0.98] transition hover:border-brand-yellow"
            >
              <span className="text-sm font-bold text-gray-800 truncate">{chavePix}</span>
              {copiado ? (
                <Check className="w-4 h-4 text-green-600 shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-gray-400 shrink-0" />
              )}
            </button>
            {copiado && <p className="text-xs font-bold text-green-600 mt-1.5">Chave copiada!</p>}
          </div>
        </div>

        {erro && <p className="text-sm font-semibold text-red-500 text-center mt-3">{erro}</p>}

        <button
          onClick={onPago}
          disabled={confirmando}
          className="mt-6 w-full bg-green-500 text-white font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition disabled:opacity-60"
        >
          {confirmando ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Já paguei — confirmar'}
        </button>
        <p className="text-xs text-gray-400 text-center mt-3">
          Ao confirmar, seu pedido entra na fila de pagamento aprovado e recebe um número.
        </p>
      </div>
    </div>
  );
}
