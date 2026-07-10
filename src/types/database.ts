export type OrderStatus = "solicitado" | "recebido" | "disponivel" | "entregue" | "cancelado"

export interface Order {
  id: string
  colaborador_nome: string
  colaborador_re: string
  numero_pedido: string
  data: string
  status: OrderStatus
  armario_numero: number | null
  observacoes: string | null
  created_at: string
  updated_at: string
}

export interface OrderTimeline {
  id: string
  pedido_id: string
  tipo: string
  observacao: string | null
  created_at: string
}

export interface Cabinet {
  numero: number
  ocupado: boolean
  pedidos?: Order[]
}

export type NewOrder = Pick<Order, "colaborador_nome" | "colaborador_re" | "numero_pedido" | "observacoes">

export interface ImportResult {
  criados: number
  atualizados: number
  erros: number
}
