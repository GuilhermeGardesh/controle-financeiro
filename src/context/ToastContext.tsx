'use client'

import { createContext, useCallback, useContext, useState, ReactNode } from 'react'

interface Toast {
  id: number
  mensagem: string
  tipo: 'sucesso' | 'erro'
}

interface ToastContextValue {
  mostrar: (mensagem: string, tipo?: Toast['tipo']) => void
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

let proximoId = 1

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const mostrar = useCallback((mensagem: string, tipo: Toast['tipo'] = 'sucesso') => {
    const id = proximoId++
    setToasts((atual) => [...atual, { id, mensagem, tipo }])
    setTimeout(() => {
      setToasts((atual) => atual.filter((t) => t.id !== id))
    }, 3500)
  }, [])

  return (
    <ToastContext.Provider value={{ mostrar }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`rounded-lg border px-4 py-3 text-sm shadow-lg ${
              toast.tipo === 'sucesso'
                ? 'border-green-500/30 bg-green-500/10 text-green-400'
                : 'border-red-500/30 bg-red-500/10 text-red-400'
            }`}
          >
            {toast.mensagem}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast deve ser usado dentro de um ToastProvider')
  }
  return context
}
