"use client"

import { useState, useMemo } from "react"
import { OrderCard } from "@/components/orders/order-card"
import { OrderActions } from "@/components/orders/order-actions"
import { OrderTimeline } from "@/components/orders/order-timeline"
import { SearchBar } from "@/components/ui/search-bar"
import { SelectField } from "@/components/ui/select"
import { Modal } from "@/components/ui/modal"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useOrders, useUpdateOrderStatus, useOrderTimeline } from "@/hooks/use-orders"
import { ORDER_STATUS_OPTIONS, CABINET_COUNT } from "@/lib/constants"
import { Filter, Package, Loader2 } from "lucide-react"
import type { Order } from "@/types/database"

export default function OrdersPage() {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("todos")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [showCabinetModal, setShowCabinetModal] = useState(false)
  const [showDeliverModal, setShowDeliverModal] = useState(false)
  const [cabinetNumber, setCabinetNumber] = useState("")
  const [cabinetOrder, setCabinetOrder] = useState<Order | null>(null)
  const [deliverOrder, setDeliverOrder] = useState<Order | null>(null)

  const { data: orders, isLoading, refetch } = useOrders(search, statusFilter === "todos" ? undefined : statusFilter)
  const updateMutation = useUpdateOrderStatus()
  const { data: timeline } = useOrderTimeline(selectedOrder?.id || "")

  const filteredOrders = useMemo(() => {
    if (!orders) return []
    return orders
  }, [orders])

  function handleSetCabinet(order: Order) {
    setCabinetOrder(order)
    setCabinetNumber(order.armario_numero?.toString() || "")
    setShowCabinetModal(true)
  }

  async function confirmCabinet() {
    if (!cabinetOrder || !cabinetNumber) return
    const num = parseInt(cabinetNumber)
    if (isNaN(num) || num < 1 || num > CABINET_COUNT) return

    await updateMutation.mutateAsync({
      id: cabinetOrder.id,
      status: "disponivel",
      armario_numero: num,
      observacao: `Produto guardado no armário ${num}`,
    })

    setShowCabinetModal(false)
    setCabinetOrder(null)
    setCabinetNumber("")
  }

  function handleDeliver(order: Order) {
    setDeliverOrder(order)
    setShowDeliverModal(true)
  }

  async function confirmDeliver() {
    if (!deliverOrder) return

    await updateMutation.mutateAsync({
      id: deliverOrder.id,
      status: "entregue",
      armario_numero: null,
      observacao: "Produto entregue ao colaborador",
    })

    setShowDeliverModal(false)
    setDeliverOrder(null)
  }

  async function handleReceive(order: Order) {
    await updateMutation.mutateAsync({
      id: order.id,
      status: "recebido",
      observacao: "Produto recebido na recepção",
    })
  }

  async function handleCancel(order: Order) {
    const novoStatus = order.status === "entregue" ? "disponivel" : "cancelado"
    await updateMutation.mutateAsync({
      id: order.id,
      status: novoStatus,
      observacao: novoStatus === "cancelado" ? "Pedido cancelado" : "Pedido reaberto",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} />
        </div>
        <OrderActions onRefresh={() => refetch()} />
      </div>

      <div className="flex items-center gap-3">
        <Filter className="h-4 w-4 text-text-tertiary" />
        <SelectField
          options={[{ value: "todos", label: "Todos os status" }, ...ORDER_STATUS_OPTIONS]}
          value={statusFilter}
          onChange={setStatusFilter}
          className="w-44"
        />
        {orders && (
          <span className="text-sm text-text-tertiary">
            {orders.length} pedido{orders.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-text-tertiary" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-text-tertiary">
          <Package className="h-12 w-12 mb-4" />
          <p className="text-lg">Nenhum pedido encontrado</p>
          <p className="text-sm mt-1">Crie um novo pedido ou importe uma planilha.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onSetCabinet={handleSetCabinet}
              onDeliver={handleDeliver}
              onReceive={handleReceive}
              onCancel={handleCancel}
              onView={(o) => setSelectedOrder(o)}
            />
          ))}
        </div>
      )}

      <Modal
        open={showCabinetModal}
        onOpenChange={setShowCabinetModal}
        title="Definir Armário"
        description={`Atribuir armário para ${cabinetOrder?.colaborador_nome}`}
      >
        <div className="flex flex-col gap-4">
          <div className="text-center">
            <p className="text-sm text-text-secondary mb-2">Número do armário (1 a {CABINET_COUNT})</p>
            <Input
              type="number"
              min={1}
              max={CABINET_COUNT}
              value={cabinetNumber}
              onChange={(e) => setCabinetNumber(e.target.value)}
              placeholder="Ex: 254"
              className="text-center text-3xl font-bold h-16"
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="ghost" onClick={() => setShowCabinetModal(false)}>Cancelar</Button>
            <Button
              variant="primary"
              onClick={confirmCabinet}
              loading={updateMutation.isPending}
              disabled={!cabinetNumber}
            >
              Confirmar Armário
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={showDeliverModal}
        onOpenChange={setShowDeliverModal}
        title="Confirmar Entrega"
        description={`Entregar produto para ${deliverOrder?.colaborador_nome}`}
      >
        <div className="flex flex-col gap-4">
          {deliverOrder && (
            <div className="rounded-xl bg-surface-secondary dark:bg-surface-tertiary p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-text-secondary">Colaborador</span>
                <span className="font-medium">{deliverOrder.colaborador_nome}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">RE</span>
                <span className="font-medium">{deliverOrder.colaborador_re}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Pedido</span>
                <span className="font-medium">{deliverOrder.numero_pedido}</span>
              </div>
              {deliverOrder.armario_numero && (
                <div className="flex justify-between">
                  <span className="text-text-secondary">Armário</span>
                  <span className="font-bold text-xl text-ajinomoto-500">{deliverOrder.armario_numero}</span>
                </div>
              )}
            </div>
          )}
          <p className="text-sm text-text-secondary">
            O armário será liberado automaticamente após a confirmação.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setShowDeliverModal(false)}>Cancelar</Button>
            <Button
              variant="primary"
              onClick={confirmDeliver}
              loading={updateMutation.isPending}
            >
              Confirmar Entrega
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!selectedOrder && !showCabinetModal && !showDeliverModal}
        onOpenChange={(open) => { if (!open) setSelectedOrder(null) }}
        title={selectedOrder?.colaborador_nome || "Detalhes do Pedido"}
        description={`RE ${selectedOrder?.colaborador_re} • Pedido ${selectedOrder?.numero_pedido}`}
        className="max-w-lg"
      >
        {selectedOrder && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-surface-secondary dark:bg-surface-tertiary p-3">
                <p className="text-xs text-text-tertiary uppercase tracking-wide">Status</p>
                <p className="text-base font-medium mt-1 capitalize">{selectedOrder.status}</p>
              </div>
              {selectedOrder.armario_numero && (
                <div className="rounded-xl bg-ajinomoto-50 dark:bg-ajinomoto-900/20 p-3">
                  <p className="text-xs text-ajinomoto-600 dark:text-ajinomoto-400 uppercase tracking-wide">Armário</p>
                  <p className="text-2xl font-bold text-ajinomoto-600 dark:text-ajinomoto-400 mt-1">{selectedOrder.armario_numero}</p>
                </div>
              )}
            </div>
            {timeline && timeline.length > 0 && <OrderTimeline events={timeline} />}
          </div>
        )}
      </Modal>
    </div>
  )
}
