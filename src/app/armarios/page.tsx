"use client"

import { useMemo, useState } from "react"
import { useCabinets } from "@/hooks/use-orders"
import { CABINET_COUNT } from "@/lib/constants"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { Badge } from "@/components/ui/badge"
import { Search, DoorOpen, Package, Loader2, X } from "lucide-react"
import type { Order } from "@/types/database"
import { cn } from "@/lib/utils"

export default function CabinetsPage() {
  const { data: occupiedMap, isLoading } = useCabinets()
  const [search, setSearch] = useState("")
  const [selectedCabinet, setSelectedCabinet] = useState<number | null>(null)

  const cabinets = useMemo(() => {
    const result: { numero: number; ocupado: boolean; pedidos: Order[] }[] = []
    for (let i = 1; i <= CABINET_COUNT; i++) {
      const pedidos = occupiedMap?.get(i) || []
      result.push({
        numero: i,
        ocupado: pedidos.length > 0,
        pedidos,
      })
    }
    return result
  }, [occupiedMap])

  const filteredCabinets = useMemo(() => {
    if (!search) return cabinets
    const q = search.toLowerCase()
    return cabinets.filter(
      (c) =>
        c.numero.toString().includes(q) ||
        c.pedidos.some(
          (p) =>
            p.colaborador_nome.toLowerCase().includes(q) ||
            p.colaborador_re.toLowerCase().includes(q)
        )
    )
  }, [cabinets, search])

  const selectedCabinetData = selectedCabinet ? cabinets.find((c) => c.numero === selectedCabinet) : null

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-text-tertiary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar armário, nome ou RE..."
            className="h-12 w-full rounded-xl border border-border bg-surface pl-12 pr-4 text-base text-text-primary placeholder:text-text-tertiary focus:border-ajinomoto-400 focus:outline-none focus:ring-2 focus:ring-ajinomoto-400/20"
          />
        </div>
        <div className="flex items-center gap-4 text-sm text-text-tertiary">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            {cabinets.filter((c) => c.ocupado).length} ocupados
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-gray-200 dark:bg-gray-700" />
            {cabinets.filter((c) => !c.ocupado).length} livres
          </span>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-2">
        {filteredCabinets.map((cabinet) => (
          <button
            key={cabinet.numero}
            onClick={() => setSelectedCabinet(cabinet.numero)}
            className={cn(
              "flex aspect-square items-center justify-center rounded-xl text-sm font-medium transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-ajinomoto-400 focus:ring-offset-2",
              cabinet.ocupado
                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 shadow-sm dark:bg-emerald-900/30 dark:text-emerald-300"
                : "bg-surface text-text-tertiary hover:bg-surface-secondary border border-border/60 dark:bg-surface-secondary",
              cabinet.pedidos.length > 1 && "ring-2 ring-ajinomoto-400/30"
            )}
          >
            {cabinet.numero}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 text-sm text-text-tertiary">
        <DoorOpen className="h-4 w-4" />
        <span>
          Exibindo {filteredCabinets.length} de {CABINET_COUNT} armários
        </span>
      </div>

      <Modal
        open={!!selectedCabinet}
        onOpenChange={(open) => { if (!open) setSelectedCabinet(null) }}
        title={`Armário ${selectedCabinet}`}
        description={selectedCabinetData?.ocupado
          ? `${selectedCabinetData.pedidos.length} pedido(s) armazenado(s)`
          : "Armário livre"}
      >
        {selectedCabinetData && (
          <div className="flex flex-col gap-3">
            {selectedCabinetData.pedidos.length === 0 ? (
              <p className="text-base text-text-secondary py-4 text-center">
                Nenhum pedido neste armário.
              </p>
            ) : (
              selectedCabinetData.pedidos.map((pedido) => (
                <div
                  key={pedido.id}
                  className="rounded-xl bg-surface-secondary dark:bg-surface-tertiary p-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-base font-medium text-text-primary">{pedido.colaborador_nome}</p>
                      <p className="text-sm text-text-secondary">RE {pedido.colaborador_re}</p>
                    </div>
                    <Badge variant={pedido.status as any} dot className="text-xs">
                      {pedido.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-text-tertiary mt-1">Pedido {pedido.numero_pedido}</p>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
