"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getSupabase } from "@/lib/supabase"
import type { Order, NewOrder, OrderTimeline, ImportResult } from "@/types/database"

const ORDERS_KEY = "orders"
const CABINETS_KEY = "cabinets"

function useOrders(search?: string, status?: string) {
  return useQuery({
    queryKey: [ORDERS_KEY, search, status],
    queryFn: async () => {
      const sb = getSupabase()
      let query = sb.from("pedidos").select("*").order("created_at", { ascending: false })

      if (search) {
        query = query.or(
          `colaborador_nome.ilike.%${search}%,colaborador_re.ilike.%${search}%,armario_numero.eq.${isNaN(Number(search)) ? 0 : Number(search)},numero_pedido.ilike.%${search}%`
        )
      }

      if (status && status !== "todos") {
        query = query.eq("status", status)
      }

      const { data, error } = await query
      if (error) throw error
      return data as Order[]
    },
  })
}

function useOrder(id: string) {
  return useQuery({
    queryKey: [ORDERS_KEY, id],
    queryFn: async () => {
      const sb = getSupabase()
      const { data, error } = await sb.from("pedidos").select("*").eq("id", id).single()
      if (error) throw error
      return data as Order
    },
    enabled: !!id,
  })
}

function useOrderTimeline(pedidoId: string) {
  return useQuery({
    queryKey: ["timeline", pedidoId],
    queryFn: async () => {
      const sb = getSupabase()
      const { data, error } = await sb
        .from("pedido_timeline")
        .select("*")
        .eq("pedido_id", pedidoId)
        .order("created_at", { ascending: true })
      if (error) throw error
      return data as OrderTimeline[]
    },
    enabled: !!pedidoId,
  })
}

function useCreateOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (order: NewOrder) => {
      const sb = getSupabase()
      const { data, error } = await sb
        .from("pedidos")
        .insert({
          colaborador_nome: order.colaborador_nome,
          colaborador_re: order.colaborador_re,
          numero_pedido: order.numero_pedido,
          observacoes: order.observacoes,
          data: new Date().toISOString(),
          status: "solicitado",
        })
        .select()
        .single()
      if (error) throw error

      await sb.from("pedido_timeline").insert({
        pedido_id: data.id,
        tipo: "criado",
        observacao: "Pedido criado manualmente",
      })

      return data as Order
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORDERS_KEY] })
    },
  })
}

function useImportOrders() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (orders: NewOrder[]) => {
      const sb = getSupabase()
      let criados = 0
      let atualizados = 0
      let erros = 0

      for (const order of orders) {
        try {
          const { data: existing } = await sb
            .from("pedidos")
            .select("id, status")
            .eq("numero_pedido", order.numero_pedido)
            .single()

          if (existing) {
            if (existing.status !== "entregue" && existing.status !== "cancelado") {
              await sb
                .from("pedidos")
                .update({
                  colaborador_nome: order.colaborador_nome,
                  colaborador_re: order.colaborador_re,
                  observacoes: order.observacoes,
                  updated_at: new Date().toISOString(),
                })
                .eq("id", existing.id)

              await sb.from("pedido_timeline").insert({
                pedido_id: existing.id,
                tipo: "atualizado",
                observacao: "Pedido atualizado por importação",
              })

              atualizados++
            }
          } else {
            const { data: newOrder, error } = await sb
              .from("pedidos")
              .insert({
                colaborador_nome: order.colaborador_nome,
                colaborador_re: order.colaborador_re,
                numero_pedido: order.numero_pedido,
                observacoes: order.observacoes,
                data: new Date().toISOString(),
                status: "solicitado",
              })
              .select()
              .single()

            if (error) {
              erros++
              continue
            }

            await sb.from("pedido_timeline").insert({
              pedido_id: newOrder.id,
              tipo: "importado",
              observacao: "Pedido importado via planilha",
            })

            criados++
          }
        } catch {
          erros++
        }
      }

      return { criados, atualizados, erros } as ImportResult
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORDERS_KEY] })
    },
  })
}

function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      status,
      armario_numero,
      observacao,
    }: {
      id: string
      status: Order["status"]
      armario_numero?: number | null
      observacao?: string
    }) => {
      const sb = getSupabase()
      const updates: Partial<Order> = { status, updated_at: new Date().toISOString() }
      if (armario_numero !== undefined) updates.armario_numero = armario_numero

      const { error } = await sb.from("pedidos").update(updates).eq("id", id)
      if (error) throw error

      await sb.from("pedido_timeline").insert({
        pedido_id: id,
        tipo: status,
        observacao: observacao || `Status alterado para ${status}`,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORDERS_KEY] })
      qc.invalidateQueries({ queryKey: [CABINETS_KEY] })
    },
  })
}

function useCabinets() {
  return useQuery({
    queryKey: [CABINETS_KEY],
    queryFn: async () => {
      const sb = getSupabase()
      const { data, error } = await sb
        .from("pedidos")
        .select("armario_numero, id, colaborador_nome, colaborador_re, numero_pedido, status")
        .not("armario_numero", "is", null)
        .in("status", ["recebido", "disponivel"])

      if (error) throw error

      const occupiedMap = new Map<number, Order[]>()
      ;(data || []).forEach((order: any) => {
        const num = order.armario_numero
        if (!occupiedMap.has(num)) occupiedMap.set(num, [])
        occupiedMap.get(num)!.push(order)
      })

      return occupiedMap
    },
  })
}

export { useOrders, useOrder, useOrderTimeline, useCreateOrder, useImportOrders, useUpdateOrderStatus, useCabinets }
