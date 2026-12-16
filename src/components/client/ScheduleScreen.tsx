import { useState } from 'react';
import { Loader2, ArrowLeft, Wallet, Clock, User, Phone } from 'lucide-react';
import { HORARIOS, formatarPreco } from '@/lib/supabase';
import type { Carrinho } from '@/ClientApp';

export default function ScheduleScreen({
  carrinho,
  setCarrinho,
  total,
  onVoltar,
  onFinalizar,
  finalizando,
  erro,
}: {
  carrinho: Carrinho;
  setCarrinho: (c: Carrinho) => void;
  total: number;
  onVoltar: () => void;
  onFinalizar: (dados: { nome: string; whatsapp: string }) => void;
  finalizando: boolean;
  erro: string;
}) {
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  const dadosValidos = nome.trim().length >= 2 && whatsapp.trim().length >= 8;

  return (
    <div className="min-h-screen bg-brand-black">
      <header className="px-4 pt-6 pb-4">
        <button
          onClick={onVoltar}
          className="flex items-center gap-1.5 text-white/60 text-sm font-bold mb-4 active:scale-95 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao menu
        </button>
        <h1 className="text-white text-2xl font-extrabold">Escolha o horário</h1>
        <p className="text-white/50 text-sm mt-1">Selecione quando deseja retirar sua marmita.</p>
      </header>

      <div className="bg-gray-100 rounded-t-3xl min-h-[70vh] px-4 py-5">
        <div className="grid grid-cols-3 gap-2">
          {HORARIOS.map((h) => {
            const selecionado = carrinho.horario === h;
            return (
              <button
                key={h}
                onClick={() => setCarrinho({ ...carrinho, horario: h })}
                className={`py-3.5 rounded-xl font-extrabold text-sm border-2 transition-all active:scale-95 ${
                  selecionado
                    ? 'bg-brand-yellow border-brand-yellow text-brand-black shadow-md'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-brand-yellow'
                }`}
              >
                {h}
              </button>
            );
          })}
        </div>

        <div className="mt-5 bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Seus dados</p>
          <div className="relative">
            <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
              className="w-full bg-gray-50 border-2 border-gray-200 focus:border-brand-yellow rounded-xl py-3 pl-10 pr-4 text-sm font-semibold outline-none"
            />
          </div>
          <div className="relative">
            <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="WhatsApp (só números, com DDD)"
              inputMode="numeric"
              className="w-full bg-gray-50 border-2 border-gray-200 focus:border-brand-yellow rounded-xl py-3 pl-10 pr-4 text-sm font-semibold outline-none"
            />
          </div>
        </div>

        <div className="mt-4 bg-white rounded-2xl border border-gray-100 p-4 flex items-center justify-between">
          <span className="text-sm font-bold text-gray-500 flex items-center gap-2">
            <Wallet className="w-4 h-4" /> Total do pedido
          </span>
          <span className="text-xl font-extrabold text-brand-black">{formatarPreco(total)}</span>
        </div>

        {erro && <p className="mt-4 text-sm font-semibold text-red-500 text-center">{erro}</p>}

        <button
          onClick={() => onFinalizar({ nome: nome.trim(), whatsapp: whatsapp.trim() })}
          disabled={!carrinho.horario || !dadosValidos || finalizando}
          className="mt-4 w-full bg-brand-yellow text-brand-black font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition disabled:opacity-40 disabled:active:scale-100"
        >
          {finalizando ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Clock className="w-5 h-5" />
              {carrinho.horario ? `Finalizar pedido — retirada ${carrinho.horario}` : 'Escolha um horário'}
            </>
          )}
        </button>
        {!dadosValidos && (
          <p className="text-xs text-gray-400 text-center mt-2">Preencha nome, WhatsApp e horário para continuar.</p>
        )}
      </div>
    </div>
  );
}
