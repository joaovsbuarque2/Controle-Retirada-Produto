"use client"

import { Package, User, Hash, DoorOpen, Clock, ExternalLink } from "lucide-react"
import type { Order } from "@/types/database"
import { STATUS_CONFIG } from "@/lib/constants"
import { formatTime, formatDate } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface OrderCardProps {
  order: Order
  onDeliver?: (order: Order) => void
  onSetCabinet?: (order: Order) => void
  onReceive?: (order: Order) => void
  onCancel?: (order: Order) => void
  onView?: (order: Order) => void
  variant?: "default" | "compact"
}

export function OrderCard({ order, onDeliver, onSetCabinet, onReceive, onCancel, onView, variant = "default" }: OrderCardProps) {
  const status = STATUS_CONFIG[order.status]
  const isCompact = variant === "compact"

  return (
    <div
      className={cn(
        "group relative w-full animate-fade-in rounded-2xl border border-border/60 bg-surface p-6 shadow-card transition-all duration-200 hover:shadow-card-hover",
        "dark:bg-surface-secondary",
        isCompact && "p-4"
      )}
    >
      <div className="flex items-start gap-6">
        <div
          className={cn(
            "flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-ajinomoto-50 dark:bg-ajinomoto-900/20",
            isCompact && "h-10 w-10 rounded-lg"
          )}
        >
          <User className={cn("h-6 w-6 text-ajinomoto-500", isCompact && "h-5 w-5")} />
        </div>

        <div className="flex flex-1 flex-col gap-3 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className={cn("text-[22px] font-semibold leading-tight text-text-primary truncate", isCompact && "text-lg")}>
                {order.colaborador_nome}
              </h3>
              <div className="mt-1 flex items-center gap-3 text-sm text-text-secondary">
                <span className="flex items-center gap-1">
                  <Hash className="h-3.5 w-3.5" />
                  RE {order.colaborador_re}
                </span>
                <span className="text-text-tertiary">•</span>
                <span className="flex items-center gap-1">
                  <Package className="h-3.5 w-3.5" />
                  Pedido {order.numero_pedido}
                </span>
              </div>
            </div>
            <Badge variant={order.status} dot className={cn("shrink-0 text-sm", isCompact && "text-xs")}>
              {status.label}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            {order.armario_numero && (
              <div className="flex items-center gap-2 rounded-lg bg-ajinomoto-50 dark:bg-ajinomoto-900/20 px-3 py-1.5">
                <DoorOpen className="h-4 w-4 text-ajinomoto-500" />
                <span className="font-semibold text-[28px] leading-none text-ajinomoto-600 dark:text-ajinomoto-400">
                  {order.armario_numero}
                </span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-text-tertiary">
              <Clock className="h-3.5 w-3.5" />
              {formatDate(order.data)} às {formatTime(order.data)}
            </div>
            {order.observacoes && (
              <span className="text-text-tertiary truncate max-w-[200px]">
                {order.observacoes}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {order.status === "solicitado" && (
            <>
              {onReceive && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onReceive(order)}
                  className="whitespace-nowrap"
                >
                  <Package className="h-4 w-4" />
                  Receber
                </Button>
              )}
              {onCancel && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onCancel(order)}
                  className="whitespace-nowrap text-red-500 hover:text-red-600"
                >
                  Cancelar
                </Button>
              )}
            </>
          )}
          {order.status === "recebido" && !order.armario_numero && onSetCabinet && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onSetCabinet(order)}
              className="whitespace-nowrap"
            >
              <DoorOpen className="h-4 w-4" />
              Definir Armário
            </Button>
          )}
          {(order.status === "disponivel" || (order.status === "recebido" && order.armario_numero)) && onDeliver && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onDeliver(order)}
              className="whitespace-nowrap"
            >
              Entregar
            </Button>
          )}
          {order.status === "entregue" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCancel?.(order)}
              className="whitespace-nowrap text-red-400 hover:text-red-500"
            >
              Reabrir
            </Button>
          )}
          {onView && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onView(order)}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
