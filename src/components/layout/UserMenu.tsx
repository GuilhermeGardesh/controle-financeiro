'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUsuarioAtual } from '@/hooks/useUsuarioAtual'
import { supabase } from '@/lib/supabase'
import { EditarContaModal } from '@/components/shared/EditarContaModal'

export function UserMenu() {
  const router = useRouter()
  const usuario = useUsuarioAtual()
  const [menuAberto, setMenuAberto] = useState(false)
  const [modalEditarAberto, setModalEditarAberto] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const nome = usuario?.user_metadata?.nome || usuario?.email || 'Usuário'

  useEffect(() => {
    function aoClicarFora(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuAberto(false)
      }
    }
    document.addEventListener('mousedown', aoClicarFora)
    return () => document.removeEventListener('mousedown', aoClicarFora)
  }, [])

  async function handleSair() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setMenuAberto((atual) => !atual)}
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface-muted"
      >
        <span className="max-w-[120px] truncate">{nome}</span>
        <span aria-hidden>☰</span>
      </button>

      {menuAberto && (
        <div className="absolute top-full right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
          <button
            onClick={() => {
              setModalEditarAberto(true)
              setMenuAberto(false)
            }}
            className="block w-full px-4 py-2 text-left text-sm text-foreground hover:bg-surface-muted"
          >
            Editar conta
          </button>
          <button
            onClick={() => {
              setMenuAberto(false)
              router.push('/trocar-senha')
            }}
            className="block w-full px-4 py-2 text-left text-sm text-foreground hover:bg-surface-muted"
          >
            Alterar senha
          </button>
          <button
            onClick={handleSair}
            className="block w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-surface-muted"
          >
            Sair
          </button>
        </div>
      )}

      <EditarContaModal
        aberto={modalEditarAberto}
        nomeAtual={usuario?.user_metadata?.nome ?? ''}
        onFechar={() => setModalEditarAberto(false)}
      />
    </div>
  )
}
