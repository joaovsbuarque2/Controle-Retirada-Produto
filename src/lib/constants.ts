import type { OrderStatus } from "@/types/database"

export const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string; dot: string }> = {
  solicitado: {
    label: "Solicitado",
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-900/30",
    dot: "bg-amber-400",
  },
  recebido: {
    label: "Recebido",
    color: "text-blue-700 dark:text-blue-300",
    bg: "bg-blue-50 dark:bg-blue-900/30",
    dot: "bg-blue-400",
  },
  disponivel: {
    label: "Disponível",
    color: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-900/30",
    dot: "bg-emerald-400",
  },
  entregue: {
    label: "Entregue",
    color: "text-gray-500 dark:text-gray-400",
    bg: "bg-gray-50 dark:bg-gray-800/50",
    dot: "bg-gray-400",
  },
  cancelado: {
    label: "Cancelado",
    color: "text-red-700 dark:text-red-300",
    bg: "bg-red-50 dark:bg-red-900/30",
    dot: "bg-red-400",
  },
}

export const ORDER_STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
  value: value as OrderStatus,
  label: config.label,
}))

export const CABINET_COUNT = 370
