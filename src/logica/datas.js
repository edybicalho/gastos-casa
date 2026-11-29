const dataSaoPaulo = new Intl.DateTimeFormat('en', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
})
const nomeMes = new Intl.DateTimeFormat('pt-BR', {
  month: 'long', year: 'numeric', timeZone: 'UTC',
})
const diaMes = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric', month: 'short', timeZone: 'UTC',
})

export function hoje(agora = new Date()) {
  const campos = Object.fromEntries(dataSaoPaulo.formatToParts(agora).map(({ type, value }) => [type, value]))
  return [campos.year, campos.month, campos.day].join('-')
}

export function mesAtual(agora) {
  return hoje(agora).slice(0, 7)
}

export function deslocarData(data, dias) {
  const base = new Date(data + 'T00:00:00Z')
  base.setUTCDate(base.getUTCDate() + dias)
  return base.toISOString().slice(0, 10)
}

export function deslocarMes(mes, meses) {
  const base = new Date(mes + '-01T00:00:00Z')
  base.setUTCMonth(base.getUTCMonth() + meses)
  return base.toISOString().slice(0, 7)
}

export function formatarMes(mes) {
  const nome = nomeMes.format(new Date(mes + '-01T00:00:00Z'))
  return nome.charAt(0).toUpperCase() + nome.slice(1)
}

export function formatarDia(data) {
  return diaMes.format(new Date(data + 'T00:00:00Z'))
}

export function statusConta(diaVencimento, pagamento, data = hoje()) {
  if (pagamento) return 'paga'
  const faltam = diaVencimentoNoMes(diaVencimento, data.slice(0, 7)) - Number(data.slice(-2))
  if (faltam < 0) return 'vencida'
  return faltam <= 3 ? 'perto' : 'ok'
}

export function diaVencimentoNoMes(diaVencimento, mes) {
  const ultimoDia = Number(deslocarData(deslocarMes(mes, 1) + '-01', -1).slice(-2))
  return Math.min(diaVencimento, ultimoDia)
}
