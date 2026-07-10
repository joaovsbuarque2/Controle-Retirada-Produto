"use client"

import { type OrderTimeline as TimelineType } from "@/types/database"
import { formatDateTime } from "@/lib/utils"
import { Clock, FileUp, PackageCheck, DoorOpen, Package, XCircle } from "lucide-react"

const timelineIcons: Record<string, React.ReactNode> = {
  criado: <FileUp className="h-4 w-4" />,
  importado: <FileUp className="h-4 w-4" />,
  recebido: <Package className="h-4 w-4" />,
  disponivel: <DoorOpen className="h-4 w-4" />,
  entregue: <PackageCheck className="h-4 w-4" />,
  cancelado: <XCircle className="h-4 w-4" />,
  atualizado: <Clock className="h-4 w-4" />,
}

const timelineColors: Record<string, string> = {
  criado: "bg-blue-400",
  importado: "bg-blue-400",
  recebido: "bg-amber-400",
  disponivel: "bg-emerald-400",
  entregue: "bg-gray-400",
  cancelado: "bg-red-400",
  atualizado: "bg-gray-300",
}

interface OrderTimelineProps {
  events: TimelineType[]
}

export function OrderTimeline({ events }: OrderTimelineProps) {
  return (
    <div className="space-y-0">
      <h4 className="text-sm font-medium text-text-secondary mb-4">Histórico</h4>
      <div className="relative">
        <div className="absolute left-4 top-0 h-full w-px bg-border" />
        <div className="space-y-4">
          {events.map((event) => (
            <div key={event.id} className="relative flex items-start gap-4 pl-10">
              <div
                className={`absolute left-2.5 flex h-3 w-3 items-center justify-center rounded-full ${
                  timelineColors[event.tipo] || "bg-gray-300"
                } ring-4 ring-surface dark:ring-surface-secondary`}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary capitalize">
                  {event.tipo === "criado" && "Pedido criado"}
                  {event.tipo === "importado" && "Importado via planilha"}
                  {event.tipo === "recebido" && "Produto recebido"}
                  {event.tipo === "disponivel" && "Disponível para retirada"}
                  {event.tipo === "entregue" && "Entregue ao colaborador"}
                  {event.tipo === "cancelado" && "Pedido cancelado"}
                  {event.tipo === "atualizado" && "Pedido atualizado"}
                  {event.tipo === "solicitado" && "Solicitado"}
                  {!["criado", "importado", "recebido", "disponivel", "entregue", "cancelado", "atualizado", "solicitado"].includes(event.tipo) && event.tipo}
                </p>
                {event.observacao && (
                  <p className="text-sm text-text-tertiary mt-0.5">{event.observacao}</p>
                )}
                <p className="text-xs text-text-tertiary mt-0.5">{formatDateTime(event.created_at)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
