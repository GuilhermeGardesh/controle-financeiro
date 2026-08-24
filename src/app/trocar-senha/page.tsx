'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import * as yup from 'yup'
import { supabase } from '@/lib/supabase'
import { trocarSenhaSchema } from '@/lib/validationSchemas'
import { useUsuarioAtual } from '@/hooks/useUsuarioAtual'

type CamposErro = Partial<Record<'novaSenha' | 'confirmarSenha', string>>

export default function TrocarSenhaPage() {
  const router = useRouter()
  const usuario = useUsuarioAtual()
  const precisaTrocar = usuario?.user_metadata?.must_change_password === true
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erros, setErros] = useState<CamposErro>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErros({})
    setErroGeral(null)
    setEnviando(true)
    try {
      const dados = await trocarSenhaSchema.validate({ novaSenha, confirmarSenha }, { abortEarly: false })
      const { error } = await supabase.auth.updateUser({
        password: dados.novaSenha,
        data: { must_change_password: false },
      })
      if (error) {
        setErroGeral(error.message)
        return
      }
      router.refresh()
      router.push('/dashboard')
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        const novosErros: CamposErro = {}
        err.inner.forEach((e) => {
          if (e.path) novosErros[e.path as keyof CamposErro] = e.message
        })
        setErros(novosErros)
      } else {
        setErroGeral(err instanceof Error ? err.message : 'Erro ao trocar senha')
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 shadow-xl"
      >
        <h1 className="mb-2 text-lg font-semibold text-foreground">Defina uma nova senha</h1>
        <p className="mb-6 text-sm text-muted">
          {precisaTrocar
            ? 'Por segurança, você precisa trocar a senha temporária antes de continuar.'
            : 'Digite a nova senha desejada.'}
        </p>
        {erroGeral && <p className="mb-4 text-sm text-red-400">{erroGeral}</p>}
        <div className="mb-4">
          <label className="mb-1 block text-sm text-muted">Nova senha</label>
          <input
            type="password"
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
          />
          {erros.novaSenha && <p className="mt-1 text-xs text-red-400">{erros.novaSenha}</p>}
        </div>
        <div className="mb-6">
          <label className="mb-1 block text-sm text-muted">Confirmar nova senha</label>
          <input
            type="password"
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
          />
          {erros.confirmarSenha && <p className="mt-1 text-xs text-red-400">{erros.confirmarSenha}</p>}
        </div>
        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
        >
          {enviando ? 'Salvando...' : 'Salvar nova senha'}
        </button>
      </form>
    </div>
  )
}
