import { useEffect, useState } from 'react'
import { ListaGastos, QuemPagou } from '../componentes'
import { dados } from '../dados'
import { deslocarData, hoje } from '../logica/datas'
import { formatarReal, textoParaCentavos } from '../logica/valores'

const teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫']

export function Lancar({ categorias, membros, recentes, usuario, pedirApagar, executar, ocupado }) {
  const [categoria, setCategoria] = useState(null)
  const [valor, setValor] = useState('')
  const [pagoPor, setPagoPor] = useState(usuario.id)
  const [descricao, setDescricao] = useState('')
  const [dataEditada, setData] = useState(null)
  const data = dataEditada ?? hoje()
  const centavos = textoParaCentavos(valor) ?? 0
  const selecionada = categorias.find(({ id }) => id === categoria)

  useEffect(() => { window.scrollTo(0, 0) }, [categoria])

  function digitar(tecla) {
    if (tecla === '⌫') {
      setValor(valor.slice(0, -1))
      return
    }
    const novo = tecla === ',' && !valor ? '0,' : (valor === '0' && tecla !== ',' ? '' : valor) + tecla
    if (novo.length < 12 && textoParaCentavos(novo) != null) setValor(novo)
  }

  function salvar(evento) {
    evento.preventDefault()
    if (!centavos || !pagoPor || !data) return
    void executar(() => dados.adicionarGasto({
      valor_centavos: centavos, categoria_id: categoria, pago_por: pagoPor, data,
      descricao: descricao.trim() || null,
    }), 'Gasto salvo! ✅', () => {
      setCategoria(null)
      setValor('')
      setPagoPor(usuario.id)
      setData(null)
      setDescricao('')
    })
  }

  return (
    <>
      <section aria-labelledby="titulo-lancar">
        <h1 id="titulo-lancar" className={selecionada ? 'visualmente-oculto' : undefined}>Lançar gasto</h1>
        {selecionada ? (
          <form className="formulario formulario-gasto" onSubmit={salvar}>
            <div className="categoria-selecionada" style={{ '--categoria': selecionada.cor }}>
              <strong><span aria-hidden="true">{selecionada.emoji}</span> {selecionada.nome}</strong>
              <button type="button" className="secundario" onClick={() => setCategoria(null)} disabled={ocupado}>Trocar</button>
            </div>
            <div className="visor">
              <label htmlFor="valor-gasto">Valor do gasto</label>
              <output id="valor-gasto">{formatarReal(centavos)}</output>
              {valor.endsWith(',') && <small>Digite os centavos</small>}
            </div>
            <div className="teclado" aria-label="Teclado do valor">
              {teclas.map((tecla) => (
                <button key={tecla} type="button" onClick={() => digitar(tecla)}
                  aria-label={tecla === '⌫' ? 'Apagar número' : tecla === ',' ? 'Vírgula' : undefined}>{tecla}</button>
              ))}
            </div>
            <QuemPagou membros={membros} escolhido={pagoPor} escolher={setPagoPor} />
            <div className="salvar-gasto">
              <button className="primario" disabled={ocupado || !centavos || !data || !pagoPor}>Salvar gasto</button>
            </div>
            <label>Descrição <small>(opcional)</small>
              <input value={descricao} onChange={(evento) => setDescricao(evento.target.value)} maxLength={120} placeholder="Ex.: compra da semana" />
            </label>
            <div className="linha-data">
              <label>Data<input type="date" value={data} required onChange={(evento) => setData(evento.target.value)} /></label>
              <button type="button" className="secundario" onClick={() => setData(deslocarData(hoje(), -1))}>Ontem</button>
            </div>
          </form>
        ) : (
          <>
            <p className="subtitulo">O que você comprou ou pagou?</p>
            <div className="grade-categorias">
              {categorias.filter(({ ativa }) => ativa).map(({ id, nome, emoji, cor }) => (
                <button className="categoria" key={id} style={{ '--categoria': cor }} onClick={() => setCategoria(id)}>
                  <span aria-hidden="true">{emoji}</span><strong>{nome}</strong>
                </button>
              ))}
            </div>
          </>
        )}
      </section>
      <section className="recentes" aria-labelledby="titulo-recentes">
        <h2 id="titulo-recentes">Últimos gastos</h2>
        <ListaGastos gastos={recentes} categorias={categorias} membros={membros} pedirApagar={pedirApagar} />
      </section>
    </>
  )
}
