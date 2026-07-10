"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { Plus, Upload } from "lucide-react"
import { useCreateOrder, useImportOrders } from "@/hooks/use-orders"
import * as XLSX from "xlsx"
import type { NewOrder } from "@/types/database"

interface OrderActionsProps {
  onRefresh?: () => void
}

export function OrderActions({ onRefresh }: OrderActionsProps) {
  const [showNew, setShowNew] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [newOrder, setNewOrder] = useState<NewOrder>({
    colaborador_nome: "",
    colaborador_re: "",
    numero_pedido: "",
    observacoes: "",
  })
  const [importFeedback, setImportFeedback] = useState<string | null>(null)

  const createMutation = useCreateOrder()
  const importMutation = useImportOrders()

  async function handleCreate() {
    if (!newOrder.colaborador_nome || !newOrder.colaborador_re || !newOrder.numero_pedido) return
    await createMutation.mutateAsync(newOrder)
    setNewOrder({ colaborador_nome: "", colaborador_re: "", numero_pedido: "", observacoes: "" })
    setShowNew(false)
    onRefresh?.()
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (ev) => {
      const data = new Uint8Array(ev.target?.result as ArrayBuffer)
      const workbook = XLSX.read(data, { type: "array" })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json<any>(sheet)

      const orders: NewOrder[] = rows.map((row: any) => ({
        colaborador_nome: row.Nome || row.nome || row.COLABORADOR || row.colaborador || "",
        colaborador_re: String(row.RE || row.re || row.Matricula || row.matricula || ""),
        numero_pedido: String(row.Pedido || row.pedido || row["Nº Pedido"] || row.numero_pedido || ""),
        observacoes: row.Observacoes || row.observacoes || row.Obs || row.obs || null,
      })).filter((o) => o.colaborador_nome && o.colaborador_re && o.numero_pedido)

      if (orders.length === 0) {
        setImportFeedback("Nenhum pedido válido encontrado na planilha.")
        return
      }

      await importMutation.mutateAsync(orders)
      setImportFeedback(`${orders.length} pedidos processados.`)
      setTimeout(() => {
        setShowImport(false)
        setImportFeedback(null)
        onRefresh?.()
      }, 1500)
    }
    reader.readAsArrayBuffer(file)
  }

  return (
    <div className="flex items-center gap-3">
      <Button variant="primary" size="md" onClick={() => setShowNew(true)}>
        <Plus className="h-5 w-5" />
        Novo Pedido
      </Button>
      <Button variant="secondary" size="md" onClick={() => setShowImport(true)}>
        <Upload className="h-5 w-5" />
        Importar
      </Button>

      <Modal open={showNew} onOpenChange={setShowNew} title="Novo Pedido" description="Preencha os dados do colaborador e pedido.">
        <div className="flex flex-col gap-4">
          <Input
            placeholder="Nome do colaborador"
            value={newOrder.colaborador_nome}
            onChange={(e) => setNewOrder((p) => ({ ...p, colaborador_nome: e.target.value }))}
          />
          <Input
            placeholder="RE"
            value={newOrder.colaborador_re}
            onChange={(e) => setNewOrder((p) => ({ ...p, colaborador_re: e.target.value }))}
          />
          <Input
            placeholder="Número do pedido"
            value={newOrder.numero_pedido}
            onChange={(e) => setNewOrder((p) => ({ ...p, numero_pedido: e.target.value }))}
          />
          <Input
            placeholder="Observações (opcional)"
            value={newOrder.observacoes || ""}
            onChange={(e) => setNewOrder((p) => ({ ...p, observacoes: e.target.value }))}
          />
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="ghost" onClick={() => setShowNew(false)}>Cancelar</Button>
            <Button
              variant="primary"
              onClick={handleCreate}
              loading={createMutation.isPending}
              disabled={!newOrder.colaborador_nome || !newOrder.colaborador_re || !newOrder.numero_pedido}
            >
              Criar Pedido
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={showImport} onOpenChange={setShowImport} title="Importar Planilha" description="Selecione um arquivo Excel (.xlsx ou .xls).">
        <div className="flex flex-col gap-4">
          {importFeedback ? (
            <p className="text-base text-emerald-600 dark:text-emerald-400">{importFeedback}</p>
          ) : (
            <>
              <p className="text-sm text-text-secondary">
                Colunas esperadas: <strong>Nome</strong>, <strong>RE</strong>, <strong>Pedido</strong> (e opcional: <strong>Observações</strong>).
              </p>
              <label className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border p-8 text-text-secondary hover:border-ajinomoto-400 hover:text-ajinomoto-500 transition-colors">
                <Upload className="h-6 w-6" />
                <span className="text-base font-medium">Selecionar arquivo</span>
                <input type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
              </label>
            </>
          )}
          <div className="flex justify-end">
            <Button variant="ghost" onClick={() => { setShowImport(false); setImportFeedback(null) }}>
              Fechar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
