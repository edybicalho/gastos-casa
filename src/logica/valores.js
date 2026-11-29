export const MAX_CENTAVOS = 2147483647

const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function textoParaCentavos(texto) {
  const valor = texto.trim()
  if (valor === '') return null
  if (!/^\d+(?:,\d{0,2})?$/.test(valor)) return null
  const [reais, centavos = ''] = valor.split(',')
  const total = Number(reais) * 100 + Number(centavos.padEnd(2, '0'))
  return total <= MAX_CENTAVOS ? total : null
}

export function centavosParaTexto(valor) {
  if (valor == null) return ''
  return [Math.trunc(valor / 100), String(valor % 100).padStart(2, '0')].join(',')
}

export function formatarReal(valor) {
  return real.format(valor / 100).replace(/\u00a0/g, ' ')
}

export function totaisPor(gastos, campo) {
  return gastos.reduce((totais, gasto) => {
    const chave = gasto[campo]
    totais.set(chave, (totais.get(chave) ?? 0) + gasto.valor_centavos)
    return totais
  }, new Map())
}

export function statusLimite(total, limite) {
  if (!limite) return null
  if (total > limite) return 'vermelho'
  return total * 5 >= limite * 4 ? 'amarelo' : 'verde'
}
