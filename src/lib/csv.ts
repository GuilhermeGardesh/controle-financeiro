export function formatarNumeroCsv(valor: number): string {
  return valor.toFixed(2).replace('.', ',')
}

function escaparCampoCsv(valor: string | number): string {
  const texto = String(valor)
  if (/[";\n]/.test(texto)) {
    return `"${texto.replace(/"/g, '""')}"`
  }
  return texto
}

export function baixarCsv(nomeArquivo: string, cabecalhos: string[], linhas: (string | number)[][]) {
  const conteudo = [cabecalhos, ...linhas]
    .map((linha) => linha.map(escaparCampoCsv).join(';'))
    .join('\r\n')

  const blob = new Blob(['﻿' + conteudo], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = nomeArquivo
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
