'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import * as yup from 'yup'
import { supabase } from '@/lib/supabase'
import { loginSchema } from '@/lib/validationSchemas'

type CamposErro = Partial<Record<'email' | 'senha', string>>

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erros, setErros] = useState<CamposErro>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErros({})
    setErroGeral(null)
    setEnviando(true)
    try {
      const dados = await loginSchema.validate({ email, senha }, { abortEarly: false })
      const { error } = await supabase.auth.signInWithPassword({
        email: dados.email,
        password: dados.senha,
      })
      if (error) {
        setErroGeral('E-mail ou senha inválidos.')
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
        setErroGeral(err instanceof Error ? err.message : 'Erro ao entrar')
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
        <h1 className="mb-6 text-lg font-semibold text-foreground">Controle Financeiro</h1>
        {erroGeral && <p className="mb-4 text-sm text-red-400">{erroGeral}</p>}
        <div className="mb-4">
          <label className="mb-1 block text-sm text-muted">E-mail</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
          />
          {erros.email && <p className="mt-1 text-xs text-red-400">{erros.email}</p>}
        </div>
        <div className="mb-6">
          <label className="mb-1 block text-sm text-muted">Senha</label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
          />
          {erros.senha && <p className="mt-1 text-xs text-red-400">{erros.senha}</p>}
        </div>
        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
