import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { Avatar, CampoValor, Dialogo, ListaGastos } from '../componentes'
import { dados } from '../dados'
import { deslocarMes, formatarMes } from '../logica/datas'
import { centavosParaTexto, formatarReal, statusLimite, textoParaCentavos, totaisPor } from '../logica/valores'

export function Mes({ mes, mudarMes, gastos, categorias, membros, executar, ocupado }) {
  const [categoriaId, setCategoriaId] = useState(null)
  const [limite, setLimite] = useState('')
  const porCategoria = totaisPor(gastos, 'categoria_id')
  const porMembro = totaisPor(gastos, 'pago_por')
  const total = gastos.reduce((soma, gasto) => soma + gasto.valor_centavos, 0)
  const resumo = categorias.filter(({ ativa, id }) => ativa || porCategoria.has(id))
    .map((categoria) => ({ ...categoria, valor: porCategoria.get(categoria.id) ?? 0 }))
  const fatias = resumo.filter(({ valor }) => valor > 0)
  const categoria = resumo.find(({ id }) => id === categoriaId)
  const centavos = textoParaCentavos(limite)
  const limiteValido = !limite.trim() || centavos > 0

  function abrir(item) {
    setCategoriaId(item.id)
    setLimite(centavosParaTexto(item.limite_mensal_centavos))
  }

  return (
    <>
      <h1>Resumo do mês</h1>
      <div className="controle-mes">
        <button className="secundario" aria-label="Mês anterior" onClick={() => mudarMes(deslocarMes(mes, -1))}>◀</button>
        <strong aria-live="polite">{formatarMes(mes)}</strong>
        <button className="secundario" aria-label="Próximo mês" onClick={() => mudarMes(deslocarMes(mes, 1))}>▶</button>
      </div>
      <section className="painel-mes" aria-label="Total do mês">
        <div className="total-mes">
          <p>Total em gastos</p>
          <strong>{formatarReal(total)}</strong>
        </div>
        {fatias.length > 0 ? (
          <div className="painel-grafico">
            <div className="grafico" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%" minWidth={80} minHeight={80}>
                <PieChart accessibilityLayer={false}>
                  <Pie data={fatias} dataKey="valor" nameKey="nome" innerRadius="57%" outerRadius="98%"
                    paddingAngle={fatias.length > 1 ? 3 : 0} stroke="none" isAnimationActive={false}>
                    {fatias.map(({ id, cor }) => <Cell key={id} fill={cor} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="legenda-grafico">
              {fatias.map(({ id, nome, cor }) => (
                <li key={id}><span style={{ backgroundColor: cor }} aria-hidden="true" />{nome}</li>
              ))}
            </ul>
          </div>
        ) : <p className="vazio">Nenhum gasto neste mês.</p>}
      </section>

      <section className="por-membro" aria-labelledby="titulo-pagadores">
        <h2 id="titulo-pagadores">Quem pagou</h2>
        <div className="duas-colunas">
          {membros.map((membro) => (
            <div key={membro.user_id}>
              <Avatar membro={membro} /><span>{membro.nome}</span>
              <strong>{formatarReal(porMembro.get(membro.user_id) ?? 0)}</strong>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="titulo-limites">
        <h2 id="titulo-limites">Limites por categoria</h2>
        <ul className="lista-limites">
          {resumo.map((item) => {
            const teto = item.limite_mensal_centavos
            const status = statusLimite(item.valor, teto)
            return (
              <li key={item.id}>
                <button className="limite" onClick={() => abrir(item)} style={{ '--categoria': item.cor }}>
                  <span className="icone-lista" aria-hidden="true">{item.emoji}</span>
                  <span className="limite-dados">
                    <span className="limite-linha"><strong>{item.nome}</strong><strong>{formatarReal(item.valor)}</strong></span>
                    {teto ? (
                      <>
                        <span className={'barra ' + status} aria-hidden="true">
                          <span style={{ width: Math.min(100, item.valor / teto * 100) + '%' }} />
                        </span>
                        <small>{item.valor > teto ? 'Passou ' : 'Faltam '}{formatarReal(Math.abs(teto - item.valor))}</small>
                      </>
                    ) : <small>Definir limite</small>}
                  </span>
                  <span className="chevron" aria-hidden="true">›</span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {categoria && (
        <Dialogo titulo={categoria.emoji + ' ' + categoria.nome} fechar={() => setCategoriaId(null)} ocupado={ocupado}>
          <p className="subtitulo">{formatarMes(mes)}</p>
          <form className="formulario" onSubmit={(evento) => {
            evento.preventDefault()
            if (limiteValido) void executar(() => dados.salvarLimite(categoria.id, centavos), 'Limite salvo! ✅', () => setCategoriaId(null))
          }}>
            <CampoValor rotulo="Limite mensal (R$)" valor={limite} editar={setLimite} />
            <p className="ajuda">Deixe vazio para remover o limite.</p>
            <button className="primario" disabled={ocupado || !limiteValido}>Salvar limite</button>
          </form>
          <h3>Gastos do mês</h3>
          <ListaGastos gastos={gastos.filter(({ categoria_id }) => categoria_id === categoria.id)} categorias={categorias} membros={membros} />
        </Dialogo>
      )}
    </>
  )
}
