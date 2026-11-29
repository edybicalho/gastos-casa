import { useState } from 'react'
import { CampoValor, Dialogo, QuemPagou } from '../componentes'
import { dados } from '../dados'
import { diaVencimentoNoMes, formatarMes, statusConta } from '../logica/datas'
import { centavosParaTexto, formatarReal, textoParaCentavos } from '../logica/valores'

const rotulos = {
  paga: '✅ Paga',
  vencida: '🔴 Vencida',
  perto: '🟡 Vence logo',
}

export function Contas({ contas, pagamentos, membros, usuario, dataHoje, executar, ocupado }) {
  const [acao, setAcao] = useState(null)
  const fechar = () => setAcao(null)
  const mes = dataHoje.slice(0, 7)
  const ativas = contas.filter(({ ativa }) => ativa)
  const desteMes = new Map(pagamentos.map((pagamento) => [pagamento.conta_id, pagamento]))

  return (
    <>
      <h1>Contas fixas</h1>
      <div className="cabecalho-contas">
        <p className="subtitulo">{formatarMes(mes)}</p>
        <button className="primario" onClick={() => setAcao({ tipo: 'editar' })}>＋ Nova conta</button>
      </div>
      {ativas.length === 0 && <p className="vazio">Nenhuma conta fixa cadastrada.</p>}
      <ul className="lista-contas">
        {ativas.map((conta) => {
          const pagamento = desteMes.get(conta.id)
          const status = statusConta(conta.dia_vencimento, pagamento, dataHoje)
          const pagador = membros.find(({ user_id }) => user_id === pagamento?.pago_por)
          return (
            <li className={'cartao-conta ' + status} key={conta.id}>
              <div className="conta-topo">
                <span className="icone-conta" aria-hidden="true">{conta.emoji}</span>
                <div>
                  <h2>{conta.nome}</h2>
                  <small>Vence dia {diaVencimentoNoMes(conta.dia_vencimento, mes)}</small>
                </div>
                <button className="secundario" aria-label={'Editar ' + conta.nome} onClick={() => setAcao({ tipo: 'editar', conta })}>Editar</button>
              </div>
              <div className="conta-rodape">
                <div className="conta-valores">
                  <strong>{conta.valor_previsto_centavos != null ? formatarReal(conta.valor_previsto_centavos) : 'Valor em aberto'}</strong>
                  {rotulos[status] && <span className="status-conta">{rotulos[status]}</span>}
                  {pagamento && (
                    <small>{pagamento.valor_centavos !== conta.valor_previsto_centavos && formatarReal(pagamento.valor_centavos) + ' · '}{pagador?.nome}</small>
                  )}
                </div>
                {pagamento ? (
                  <button className="secundario" aria-label={'Desfazer pagamento de ' + conta.nome}
                    onClick={() => setAcao({ tipo: 'desfazer', conta, pagamento })}>Desfazer</button>
                ) : (
                  <button className="botao-pagar" aria-label={'Já paguei ' + conta.nome}
                    onClick={() => setAcao({ tipo: 'pagar', conta })}>Já paguei</button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {acao?.tipo === 'pagar' && (
        <Pagar conta={acao.conta} fechar={fechar} executar={executar} ocupado={ocupado}
          membros={membros} usuario={usuario} mes={mes} />
      )}
      {acao?.tipo === 'editar' && <EditarConta conta={acao.conta} fechar={fechar} executar={executar} ocupado={ocupado} />}
      {acao?.tipo === 'desfazer' && (
        <Dialogo titulo="Desfazer pagamento?" fechar={fechar} ocupado={ocupado}>
          <p>{acao.conta.nome} volta a aparecer como pendente.</p>
          <button className="perigo" disabled={ocupado} onClick={() => {
            void executar(() => dados.desmarcarContaPaga(acao.pagamento.id), 'Pagamento desfeito ✅', fechar)
          }}>Desfazer pagamento</button>
        </Dialogo>
      )}
    </>
  )
}

function Pagar({ conta, membros, usuario, mes, fechar, executar, ocupado }) {
  const [valor, setValor] = useState(centavosParaTexto(conta.valor_previsto_centavos))
  const [pagador, setPagador] = useState(usuario.id)
  const centavos = textoParaCentavos(valor)
  return (
    <Dialogo titulo={conta.emoji + ' Pagar ' + conta.nome} fechar={fechar} ocupado={ocupado}>
      <form className="formulario" onSubmit={(evento) => {
        evento.preventDefault()
        if (centavos > 0 && pagador) void executar(() => dados.marcarContaPaga({
          conta_id: conta.id, mes, valor_centavos: centavos, pago_por: pagador,
        }), 'Pagamento salvo! ✅', fechar)
      }}>
        <CampoValor rotulo="Valor pago (R$)" valor={valor} editar={setValor} obrigatorio />
        <QuemPagou membros={membros} escolhido={pagador} escolher={setPagador} />
        <button className="primario" disabled={ocupado || !(centavos > 0) || !pagador}>Salvar pagamento</button>
      </form>
    </Dialogo>
  )
}

function EditarConta({ conta, fechar, executar, ocupado }) {
  const [nome, setNome] = useState(conta?.nome ?? '')
  const [emoji, setEmoji] = useState(conta?.emoji ?? '🧾')
  const [valor, setValor] = useState(centavosParaTexto(conta?.valor_previsto_centavos))
  const [dia, setDia] = useState(conta?.dia_vencimento ?? '')
  const [desativando, setDesativando] = useState(false)
  const centavos = textoParaCentavos(valor)
  const diaValido = Number.isInteger(Number(dia)) && Number(dia) >= 1 && Number(dia) <= 31
  const valido = nome.trim() && emoji.trim() && diaValido && (!valor.trim() || centavos != null)

  if (desativando) {
    return (
      <Dialogo titulo="Desativar conta?" fechar={() => setDesativando(false)} ocupado={ocupado}>
        <p>{conta.nome} sai da lista de contas fixas.</p>
        <button className="perigo" disabled={ocupado} onClick={() => {
          void executar(() => dados.salvarConta({ id: conta.id, ativa: false }), 'Conta desativada ✅', fechar)
        }}>Desativar conta</button>
      </Dialogo>
    )
  }
  return (
    <Dialogo titulo={conta ? 'Editar conta' : 'Nova conta'} fechar={fechar} ocupado={ocupado}>
      <form className="formulario" onSubmit={(evento) => {
        evento.preventDefault()
        if (valido) void executar(() => dados.salvarConta({
          id: conta?.id, nome: nome.trim(), emoji: emoji.trim(), valor_previsto_centavos: centavos, dia_vencimento: Number(dia),
        }), 'Conta salva! ✅', fechar)
      }}>
        <label>Nome da conta<input value={nome} onChange={(evento) => setNome(evento.target.value)} required maxLength={60} placeholder="Ex.: Gás" /></label>
        <label>Emoji<input value={emoji} onChange={(evento) => setEmoji(evento.target.value)} required maxLength={12} /></label>
        <CampoValor rotulo="Valor previsto (R$)" valor={valor} editar={setValor} />
        <label>Dia do vencimento
          <input type="number" inputMode="numeric" min="1" max="31" step="1" value={dia} onChange={(evento) => setDia(evento.target.value)} required />
        </label>
        <button className="primario" disabled={ocupado || !valido}>Salvar conta</button>
        {conta && <button type="button" className="secundario texto-perigo" disabled={ocupado} onClick={() => setDesativando(true)}>Desativar conta</button>}
      </form>
    </Dialogo>
  )
}
