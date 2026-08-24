'use client'

import { useState, FormEvent } from 'react'
import { Modal } from '@/components/shared/Modal'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/context/ToastContext'

interface EditarContaModalProps {
  aberto: boolean
  nomeAtual: string
  onFechar: () => void
}

export function EditarContaModal({ aberto, nomeAtual, onFechar }: EditarContaModalProps) {
  const { mostrar } = useToast()
  const [nome, setNome] = useState(nomeAtual)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    if (!nome.trim()) {
      setErro('O nome não pode ficar vazio')
      return
    }
    setEnviando(true)
    const { error } = await supabase.auth.updateUser({ data: { nome: nome.trim() } })
    setEnviando(false)
    if (error) {
      setErro(error.message)
      return
    }
    mostrar('Conta atualizada com sucesso.')
    onFechar()
  }

  return (
    <Modal aberto={aberto} onFechar={onFechar} titulo="Editar Conta">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {erro && <p className="text-sm text-red-400">{erro}</p>}
        <div>
          <label className="mb-1 block text-sm text-muted">Nome</label>
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div className="mt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-surface-muted"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={enviando}
            className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
          >
            {enviando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
