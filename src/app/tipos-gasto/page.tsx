'use client'

import { useState } from 'react'
import * as yup from 'yup'
import { useTiposGasto } from '@/hooks/useTiposGasto'
import { useMetasOrcamento } from '@/hooks/useMetasOrcamento'
import { useToast } from '@/context/ToastContext'
import { Modal } from '@/components/shared/Modal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { tipoSchema, valorNaoNegativoSchema } from '@/lib/validationSchemas'

export default function TiposGastoPage() {
  const { mostrar } = useToast()
  const { tipos, loading, error, criar, atualizar, excluir } = useTiposGasto()
  const { metas, definirMeta } = useMetasOrcamento()
  const [modalAberto, setModalAberto] = useState(false)
  const [novoNome, setNovoNome] = useState('')
  const [novaCor, setNovaCor] = useState('#3b82f6')
  const [idParaExcluir, setIdParaExcluir] = useState<string | null>(null)
  const [erroExclusao, setErroExclusao] = useState<string | null>(null)
  const [erroForm, setErroForm] = useState<string | null>(null)

  async function handleCriar(e: React.FormEvent) {
    e.preventDefault()
    setErroForm(null)
    try {
      const dados = await tipoSchema.validate({ nome: novoNome, cor: novaCor })
      await criar(dados.nome, dados.cor)
      setNovoNome('')
      setNovaCor('#3b82f6')
      setModalAberto(false)
      mostrar('Tipo de gasto criado com sucesso.')
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        setErroForm(err.message)
      } else {
        setErroForm(err instanceof Error ? err.message : 'Erro ao criar')
      }
    }
  }

  function handleAtualizarNome(id: string, nomeAtual: string, novoValor: string) {
    if (novoValor === nomeAtual) return
    if (!novoValor.trim()) {
      mostrar('O nome não pode ficar vazio.', 'erro')
      return
    }
    atualizar(id, { nome: novoValor.trim() })
  }

  function handleDefinirMeta(tipoGastoId: string, valorDigitado: string) {
    try {
      const valor = valorNaoNegativoSchema.validateSync(valorDigitado.replace(',', '.').trim() || 0)
      definirMeta(tipoGastoId, valor)
    } catch (err) {
      mostrar(err instanceof yup.ValidationError ? err.message : 'Valor de meta inválido', 'erro')
    }
  }

  async function handleExcluir() {
    if (!idParaExcluir) return
    setErroExclusao(null)
    try {
      await excluir(idParaExcluir)
      setIdParaExcluir(null)
      mostrar('Tipo de gasto excluído.')
    } catch (err) {
      setErroExclusao(err instanceof Error ? err.message : 'Erro ao excluir')
    }
  }

  async function moverOrdem(id: string, direcao: -1 | 1) {
    const index = tipos.findIndex((t) => t.id === id)
    const alvo = tipos[index + direcao]
    if (!alvo) return
    const atual = tipos[index]
    await atualizar(atual.id, { ordem: alvo.ordem })
    await atualizar(alvo.id, { ordem: atual.ordem })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          onClick={() => setModalAberto(true)}
          className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          + Novo Tipo
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-muted">
            <tr>
              <th className="px-4 py-3">Ordem</th>
              <th className="px-4 py-3">Cor</th>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Meta Mensal</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-muted">
                  Carregando...
                </td>
              </tr>
            )}
            {tipos.map((tipo, index) => (
              <tr key={tipo.id} className="text-foreground">
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button
                      onClick={() => moverOrdem(tipo.id, -1)}
                      disabled={index === 0}
                      className="text-muted hover:text-foreground disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      onClick={() => moverOrdem(tipo.id, 1)}
                      disabled={index === tipos.length - 1}
                      className="text-muted hover:text-foreground disabled:opacity-30"
                    >
                      ↓
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <input
                    type="color"
                    value={tipo.cor}
                    onChange={(e) => atualizar(tipo.id, { cor: e.target.value })}
                    className="h-6 w-6 cursor-pointer rounded border border-border bg-transparent"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    defaultValue={tipo.nome}
                    onBlur={(e) => handleAtualizarNome(tipo.id, tipo.nome, e.target.value)}
                    className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 hover:border-border focus:border-blue-500 focus:outline-none"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Sem meta"
                    defaultValue={
                      metas.find((m) => m.tipo_gasto_id === tipo.id)?.valor.toFixed(2).replace('.', ',') ?? ''
                    }
                    onBlur={(e) => handleDefinirMeta(tipo.id, e.target.value)}
                    className="w-28 rounded border border-border bg-input px-2 py-1 text-sm text-foreground focus:border-blue-500 focus:outline-none"
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => atualizar(tipo.id, { ativo: !tipo.ativo })}
                    className={`rounded-full px-2 py-1 text-xs ${
                      tipo.ativo
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-surface-muted text-muted'
                    }`}
                  >
                    {tipo.ativo ? 'Ativo' : 'Inativo'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => {
                      setErroExclusao(null)
                      setIdParaExcluir(tipo.id)
                    }}
                    className="text-muted hover:text-red-400"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal aberto={modalAberto} onFechar={() => setModalAberto(false)} titulo="Novo Tipo de Gasto">
        <form onSubmit={handleCriar} className="flex flex-col gap-4">
          {erroForm && <p className="text-sm text-red-400">{erroForm}</p>}
          <div>
            <label className="mb-1 block text-sm text-muted">Nome</label>
            <input
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              required
              className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-muted">Cor</label>
            <input
              type="color"
              value={novaCor}
              onChange={(e) => setNovaCor(e.target.value)}
              className="h-10 w-20 cursor-pointer rounded border border-border bg-transparent"
            />
          </div>
          <div className="mt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalAberto(false)}
              className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-surface-muted"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
            >
              Salvar
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        aberto={idParaExcluir !== null}
        titulo="Excluir tipo de gasto"
        mensagem={erroExclusao ?? 'Tem certeza que deseja excluir este tipo? Essa ação não pode ser desfeita.'}
        onConfirmar={handleExcluir}
        onCancelar={() => setIdParaExcluir(null)}
      />
    </div>
  )
}
