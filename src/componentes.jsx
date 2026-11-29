import { createContext, useContext, useEffect, useId, useRef } from 'react'
import { formatarDia } from './logica/datas'
import { formatarReal } from './logica/valores'

export const ContextoAviso = createContext('')

export function Marca() {
  return (
    <div className="marca">
      <img src={import.meta.env.BASE_URL + 'icone-192.png'} alt="" />
      <span>Gastos da Casa</span>
    </div>
  )
}

export function Avatar({ membro }) {
  return (
    <span className="avatar" style={{ backgroundColor: membro.cor }} aria-hidden="true">
      {membro.foto_url && <img src={membro.foto_url} alt="" onError={(evento) => evento.currentTarget.hidden = true} />}
      {membro.nome.slice(0, 1).toUpperCase()}
    </span>
  )
}

export function QuemPagou({ membros, escolhido, escolher }) {
  return (
    <fieldset className="pagadores">
      <legend>Quem pagou?</legend>
      <div className="duas-colunas">
        {membros.map((membro) => (
          <button key={membro.user_id} type="button" className="pagador" aria-pressed={membro.user_id === escolhido}
            onClick={() => escolher(membro.user_id)}>
            <Avatar membro={membro} />
            <span>{membro.nome}</span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function CampoValor({ rotulo, valor, editar, obrigatorio = false }) {
  return (
    <label>
      {rotulo}
      <input value={valor} onChange={(evento) => editar(evento.target.value)}
        inputMode="decimal" placeholder="0,00" required={obrigatorio} maxLength={16} />
    </label>
  )
}

export function Dialogo({ titulo, fechar, ocupado, children }) {
  const ref = useRef(null)
  const id = useId()
  const erro = useContext(ContextoAviso)
  useEffect(() => {
    const dialogo = ref.current
    dialogo.showModal()
    return () => dialogo.close()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(evento) => {
      evento.preventDefault()
      if (!ocupado) fechar()
    }}>
      <div className="dialogo-conteudo">
        <h2 id={id}>{titulo}</h2>
        {erro && <p className="erro-formulario" role="alert">{erro}</p>}
        {children}
        <button className="secundario" type="button" onClick={fechar} disabled={ocupado}>Voltar</button>
      </div>
    </dialog>
  )
}

export function ListaGastos({ gastos, categorias, membros, pedirApagar }) {
  if (gastos.length === 0) return <p className="vazio">Nenhum gasto por aqui.</p>
  return (
    <ul className="lista-gastos">
      {gastos.map((gasto) => {
        const categoria = categorias.find(({ id }) => id === gasto.categoria_id)
        const membro = membros.find(({ user_id }) => user_id === gasto.pago_por)
        const nome = gasto.descricao || categoria?.nome || 'Gasto'
        return (
          <li key={gasto.id}>
            <span className="icone-lista" aria-hidden="true" style={{ '--categoria': categoria?.cor }}>{categoria?.emoji ?? '📦'}</span>
            <div className="gasto-texto">
              <strong>{nome}</strong>
              <small>{formatarDia(gasto.data)} {membro && '· ' + membro.nome}</small>
            </div>
            <strong className="gasto-valor">{formatarReal(gasto.valor_centavos)}</strong>
            {pedirApagar && (
              <button className="botao-apagar" onClick={() => pedirApagar(gasto)} aria-label={'Apagar ' + nome} title="Apagar gasto">🗑️</button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
