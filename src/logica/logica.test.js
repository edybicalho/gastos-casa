import { describe, expect, it } from 'vitest'
import { centavosParaTexto, formatarReal, statusLimite, textoParaCentavos, totaisPor } from './valores'
import { deslocarData, deslocarMes, hoje, mesAtual, statusConta } from './datas'

describe('valores em centavos', () => {
  it.each([['12,5', 1250], ['12,50', 1250], ['12,', 1200], ['0,01', 1], ['0', 0], ['21474836,47', 2147483647]])('converte %s', (texto, centavos) => {
    expect(textoParaCentavos(texto)).toBe(centavos)
    expect(textoParaCentavos(centavosParaTexto(centavos))).toBe(centavos)
  })

  it.each(['', '-2', '1.00', '2,005', '21474836,48'])('rejeita %s', (texto) => {
    expect(textoParaCentavos(texto)).toBeNull()
  })

  it('formata em reais', () => {
    expect(formatarReal(1250)).toBe('R$ 12,50')
    expect(formatarReal(123456)).toBe('R$ 1.234,56')
  })

  it('soma por categoria e membro', () => {
    const gastos = [
      { categoria_id: 'a', pago_por: '1', valor_centavos: 150 },
      { categoria_id: 'b', pago_por: '1', valor_centavos: 70 },
      { categoria_id: 'a', pago_por: '2', valor_centavos: 45 },
    ]
    expect(totaisPor(gastos, 'categoria_id')).toEqual(new Map([['a', 195], ['b', 70]]))
    expect(totaisPor(gastos, 'pago_por')).toEqual(new Map([['1', 220], ['2', 45]]))
  })

  it.each([[0, null, null], [79, 100, 'verde'], [80, 100, 'amarelo'], [100, 100, 'amarelo'], [101, 100, 'vermelho']])('classifica o limite de %s sobre %s', (total, limite, status) => {
    expect(statusLimite(total, limite)).toBe(status)
  })
})

describe('datas e vencimento', () => {
  it('usa o dia e mês de São Paulo na virada UTC', () => {
    expect(hoje(new Date('2026-12-01T01:59:00Z'))).toBe('2026-11-30')
    expect(mesAtual(new Date('2026-12-01T03:00:00Z'))).toBe('2026-12')
  })

  it('atravessa meses e anos', () => {
    expect(deslocarData('2028-03-01', -1)).toBe('2028-02-29')
    expect(deslocarMes('2026-12', 1)).toBe('2027-01')
  })

  it.each([[20, {}, 'paga'], [19, null, 'vencida'], [20, null, 'perto'], [23, null, 'perto'], [24, null, 'ok']])('classifica o vencimento no dia %s', (dia, pagamento, status) => {
    expect(statusConta(dia, pagamento, '2026-02-20')).toBe(status)
  })

  it('considera o último dia quando o mês é curto', () => {
    expect(statusConta(31, null, '2026-02-25')).toBe('perto')
  })
})
