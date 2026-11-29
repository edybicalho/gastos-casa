import { deslocarData, hoje } from '../logica/datas'

export const perfisDemo = [
  { user_id: 'eduardo', nome: 'Eduardo', foto_url: null, cor: '#23634a' },
  { user_id: 'esposa', nome: 'Esposa', foto_url: null, cor: '#9f4978' },
]

export function criarExemplos() {
  const data = hoje()
  const mes = data.slice(0, 7)
  const categorias = [
    ['mercado', 'Mercado', '🛒', '#258154', 50000],
    ['casa', 'Casa', '🏠', '#b8552e'],
    ['luz', 'Luz', '💡', '#9a6b08'],
    ['agua', 'Água', '💧', '#236bc1'],
    ['internet', 'Internet', '📶', '#7052a2'],
    ['transporte', 'Transporte', '🚗', '#177780', 10000],
    ['farmacia', 'Farmácia', '💊', '#ac3e62'],
    ['restaurante', 'Restaurante', '🍽️', '#a65d20', 10000],
    ['lazer', 'Lazer', '🎉', '#ab4392'],
    ['roupas', 'Roupas', '👕', '#5363ae'],
    ['pets', 'Pets', '🐶', '#7f623c'],
    ['outros', 'Outros', '📦', '#546563'],
  ].map(([id, nome, emoji, cor, limite_mensal_centavos = null], ordem) => ({
    id, nome, emoji, cor, limite_mensal_centavos, ordem, ativa: true,
  }))

  const gastos = [
    ['mercado', 28670, 'eduardo', 'Compra da semana'],
    ['restaurante', 12700, 'esposa', 'Almoço de domingo'],
    ['transporte', 8600, 'eduardo', 'Combustível'],
    ['farmacia', 3890, 'esposa', 'Farmácia'],
    ['mercado', 12830, 'esposa', 'Feira e padaria'],
    ['casa', 6490, 'eduardo', 'Produtos de limpeza'],
  ].map(([categoria_id, valor_centavos, pago_por, descricao], indice) => ({
    id: 'gasto-' + indice, categoria_id, valor_centavos, pago_por, descricao,
    data: [deslocarData(data, -indice), mes + '-01'].sort().at(-1),
    criado_por: pago_por, created_at: new Date(Date.now() - indice * 1000).toISOString(),
  }))

  const dia = Number(data.slice(-2))
  const contas = [
    ['internet', 'Internet', '📶', 10990, 5],
    ['luz', 'Luz', '💡', 18500, Math.min(dia + 2, 31)],
    ['agua', 'Água', '💧', 7900, Math.max(dia - 5, 1)],
  ].map(([id, nome, emoji, valor_previsto_centavos, dia_vencimento]) => ({
    id, nome, emoji, valor_previsto_centavos, dia_vencimento, ativa: true,
  }))

  return {
    categorias, gastos, contas,
    pagamentos: [{
      id: 'pagamento-internet', conta_id: 'internet', mes, valor_centavos: 10990,
      pago_por: 'eduardo', pago_em: new Date().toISOString(),
    }],
  }
}
