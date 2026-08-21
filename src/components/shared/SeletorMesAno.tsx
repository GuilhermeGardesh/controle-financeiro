'use client'

import { useEffect, useRef, useState } from 'react'
import { useMesAno } from '@/context/MesAnoContext'
import { mesAnterior, NOMES_MESES, nomeMes } from '@/lib/utils'

export function SeletorMesAno() {
  const { mes, ano, setMesAno } = useMesAno()
  const [pickerAberto, setPickerAberto] = useState(false)
  const [anoPicker, setAnoPicker] = useState(ano)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function aoClicarFora(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPickerAberto(false)
      }
    }
    document.addEventListener('mousedown', aoClicarFora)
    return () => document.removeEventListener('mousedown', aoClicarFora)
  }, [])

  function irParaAnterior() {
    const anterior = mesAnterior(mes, ano)
    setMesAno(anterior.mes, anterior.ano)
  }

  function irParaProximo() {
    const proximo = mes === 12 ? { mes: 1, ano: ano + 1 } : { mes: mes + 1, ano }
    setMesAno(proximo.mes, proximo.ano)
  }

  function abrirPicker() {
    setAnoPicker(ano)
    setPickerAberto(true)
  }

  function selecionarMes(mesEscolhido: number) {
    setMesAno(mesEscolhido, anoPicker)
    setPickerAberto(false)
  }

  return (
    <div ref={containerRef} className="relative flex items-center gap-1 rounded-lg border border-border bg-surface px-1 py-1">
      <button
        onClick={irParaAnterior}
        className="rounded-md px-[10px] py-[5px] text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        aria-label="Mês anterior"
      >
        ‹
      </button>
      <button
        onClick={abrirPicker}
        className="min-w-[140px] cursor-pointer rounded-md px-[10px] py-[5px] text-center text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
      >
        {nomeMes(mes)} {ano}
      </button>
      <button
        onClick={irParaProximo}
        className="rounded-md px-[10px] py-[5px] text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        aria-label="Próximo mês"
      >
        ›
      </button>

      {pickerAberto && (
        <div className="absolute top-full right-0 z-50 mt-2 w-64 rounded-xl border border-border bg-surface p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <button
              onClick={() => setAnoPicker((a) => a - 1)}
              className="rounded-md px-[10px] py-[5px] text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              aria-label="Ano anterior"
            >
              ‹
            </button>
            <span className="text-sm font-medium text-foreground">{anoPicker}</span>
            <button
              onClick={() => setAnoPicker((a) => a + 1)}
              className="rounded-md px-[10px] py-[5px] text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              aria-label="Próximo ano"
            >
              ›
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {NOMES_MESES.map((nome, i) => {
              const numeroMes = i + 1
              const selecionado = numeroMes === mes && anoPicker === ano
              return (
                <button
                  key={nome}
                  onClick={() => selecionarMes(numeroMes)}
                  className={`rounded-md px-2 py-2 text-xs font-medium ${
                    selecionado
                      ? 'bg-blue-500 text-white'
                      : 'text-foreground hover:bg-surface-muted'
                  }`}
                >
                  {nome.slice(0, 3)}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
