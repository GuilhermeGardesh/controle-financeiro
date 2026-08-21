'use client'

interface ConfirmDialogProps {
  aberto: boolean
  titulo: string
  mensagem: string
  onConfirmar: () => void
  onCancelar: () => void
}

export function ConfirmDialog({ aberto, titulo, mensagem, onConfirmar, onCancelar }: ConfirmDialogProps) {
  if (!aberto) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 shadow-xl">
        <h2 className="mb-2 text-lg font-semibold text-foreground">{titulo}</h2>
        <p className="mb-6 text-sm text-muted">{mensagem}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancelar}
            className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-surface-muted"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  )
}
