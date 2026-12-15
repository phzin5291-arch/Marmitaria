import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Configuracoes {
  id: number;
  nome_loja: string;
  sistema_ativo: boolean;
  senha_admin: string;
  limite_por_horario: number;
  feijoada_modo: 'auto' | 'sempre' | 'nunca';
}

export type StatusItem = 'ativo' | 'esgotado' | 'oculto';

export interface ItemCardapio {
  id: number;
  categoria: 'Tamanho' | 'Acompanhamento' | 'Carne' | 'Bebida';
  nome: string;
  preco: number;
  disponivel: boolean;
  status: StatusItem;
}

export interface ItemSelecionado {
  id: number;
  nome: string;
  preco: number;
}

export interface Pedido {
  id: number;
  codigo_pedido: number | null;
  nome_cliente: string;
  whatsapp_cliente: string;
  itens_selecionados: ItemSelecionado[];
  valor_total: number;
  horario_retirada: string;
  status_pagamento: 'pendente' | 'pago';
  status_preparo: 'aguardando' | 'pronto' | 'entregue';
  criado_em: string;
}

export const HORARIOS = [
  '11:45', '12:00', '12:15', '12:30', '12:45',
  '13:00', '13:15', '13:30', '13:45', '14:00', '14:15',
];

export const PIN_MESTRE = '9999';

export function formatarPreco(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
