import { useCallback, useEffect, useRef, useState } from 'react'
import { ContextoAviso, Dialogo, Marca } from './componentes'
import { dados, demonstracao } from './dados'
import { hoje } from './logica/datas'
import { formatarReal } from './logica/valores'
import { Entrar } from './telas/Entrar'
import { Lancar } from './telas/Lancar'
import { Mes } from './telas/Mes'
import { Contas } from './telas/Contas'

const telas = [
  { id: 'lancar', nome: 'Lançar', emoji: '➕' },
  { id: 'mes', nome: 'Mês', emoji: '📊' },
  { id: 'contas', nome: 'Contas', emoji: '🧾' },
]

export function App() {
  const [usuario, setUsuario] = useState(undefined)
  const [erro, setErro] = useState(false)
  const consulta = useRef(0)

  const atualizarSessao = useCallback(async () => {
    const id = ++consulta.current
    try {
      const sessao = await dados.sessao()
      if (id === consulta.current) {
        setUsuario(sessao)
        setErro(false)
      }
    } catch {
      if (id === consulta.current) setErro(true)
    }
  }, [])

  useEffect(() => {
    void atualizarSessao()
    return dados.assinarSessao(atualizarSessao)
  }, [atualizarSessao])

  if (erro) return <Carregamento erro="Não deu para abrir sua sessão." repetir={atualizarSessao} />
  if (usuario === undefined) return <Carregamento />
  if (!usuario) return <Entrar atualizarSessao={atualizarSessao} />
  return <Identificar key={usuario.id} usuario={usuario} atualizarSessao={atualizarSessao} />
}

function Carregamento({ erro, repetir }) {
  return (
    <main className="entrada">
      <Marca />
      {erro ? (
        <section className="cartao-entrada">
          <p role="alert">{erro}</p>
          <button className="primario" onClick={repetir}>Tentar de novo</button>
        </section>
      ) : <p role="status">Só um instante…</p>}
    </main>
  )
}

function Identificar({ usuario, atualizarSessao }) {
  const [perfil, setPerfil] = useState(null)
  const [erro, setErro] = useState(false)

  const atualizarMembros = useCallback(async () => {
    try {
      const membros = await dados.membros()
      if (membros.some(({ user_id }) => user_id === usuario.id)) {
        setPerfil('pronto')
      } else {
        setPerfil(await dados.emailPermitido() ? 'pendente' : 'bloqueado')
      }
      setErro(false)
    } catch {
      setErro(true)
    }
  }, [usuario.id])

  useEffect(() => { void atualizarMembros() }, [atualizarMembros])

  if (erro) return <Carregamento erro="Não deu para abrir os perfis." repetir={atualizarMembros} />
  if (!perfil) return <Carregamento />
  if (perfil !== 'pronto') {
    return <Entrar usuario={usuario} bloqueado={perfil === 'bloqueado'} atualizarSessao={atualizarSessao} atualizarDados={atualizarMembros} />
  }
  return <Casa usuario={usuario} atualizarSessao={atualizarSessao} />
}

function Casa({ usuario, atualizarSessao }) {
  const [tela, setTela] = useState('lancar')
  const [mesEscolhido, setMesEscolhido] = useState(null)
  const [dataHoje, setDataHoje] = useState(hoje)
  const [conteudo, setConteudo] = useState(null)
  const [falhaLeitura, setFalhaLeitura] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [gastoApagar, setGastoApagar] = useState(null)
  const [confirmarSaida, setConfirmarSaida] = useState(false)
  const operacao = useRef(false)
  const consulta = useRef(0)
  const mesCorrente = dataHoje.slice(0, 7)
  const mes = mesEscolhido ?? mesCorrente

  const atualizar = useCallback(async () => {
    const id = ++consulta.current
    try {
      const [categorias, gastos, recentes, membros, contas] = await Promise.all([
        dados.listarCategorias(), dados.listarGastos({ mes }), dados.listarGastos({ limite: 5 }),
        dados.membros(), dados.listarContas(mesCorrente),
      ])
      if (id === consulta.current) {
        setConteudo({ categorias, gastos, recentes, membros, ...contas, mes, mesCorrente })
        setFalhaLeitura(false)
      }
    } catch {
      if (id === consulta.current) setFalhaLeitura(true)
    }
  }, [mes, mesCorrente])

  const atualizarRef = useRef(atualizar)
  useEffect(() => {
    atualizarRef.current = atualizar
    void atualizar()
    return () => { consulta.current += 1 }
  }, [atualizar])

  useEffect(() => {
    const parar = dados.assinarMudanças(() => { void atualizarRef.current() })
    function aoVoltar() {
      if (document.hidden) return
      setDataHoje(hoje())
      void atualizarRef.current()
    }
    document.addEventListener('visibilitychange', aoVoltar)
    const timer = setInterval(() => setDataHoje(hoje()), 60_000)
    return () => {
      parar()
      document.removeEventListener('visibilitychange', aoVoltar)
      clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    if (!aviso || aviso.erro) return
    const timer = setTimeout(() => setAviso(null), 3500)
    return () => clearTimeout(timer)
  }, [aviso])

  async function executar(acao, mensagem, depois) {
    if (operacao.current) return
    operacao.current = true
    setOcupado(true)
    setAviso(null)
    try {
      await acao()
      depois?.()
      if (mensagem) setAviso({ texto: mensagem })
      await atualizar()
    } catch (erro) {
      setAviso({
        texto: erro instanceof Error ? erro.message : 'Não deu para salvar a mudança. Tente de novo.',
        erro: true,
      })
    } finally {
      operacao.current = false
      setOcupado(false)
    }
  }

  function trocarTela(destino) {
    if (tela === destino) return
    setAviso(null)
    setTela(destino)
    window.scrollTo(0, 0)
  }

  if (!conteudo) return <Carregamento erro={falhaLeitura && 'Não deu para abrir os gastos.'} repetir={atualizar} />

  const { categorias, membros, recentes, gastos, contas, pagamentos } = conteudo
  const dadosDaTela = tela === 'mes' ? conteudo.mes === mes : tela !== 'contas' || conteudo.mesCorrente === mesCorrente
  return (
    <ContextoAviso.Provider value={aviso?.erro ? aviso.texto : ''}>
      <div className="app">
        <header className="topo">
          <Marca />
          <button className="botao-sair" onClick={() => setConfirmarSaida(true)} disabled={ocupado}>Sair</button>
        </header>
        {demonstracao && <div className="faixa-demo">Modo demonstração</div>}
        <main id="conteudo" className="conteudo">
          {falhaLeitura && (
            <div className="erro-formulario" role="alert">
              <p>Não deu para atualizar os dados.</p>
              <button className="secundario" onClick={atualizar}>Tentar de novo</button>
            </div>
          )}
          {!dadosDaTela ? <p role="status">Carregando…</p> : (
            <>
              {tela === 'lancar' && <Lancar {...{ categorias, membros, recentes, usuario, executar, ocupado }} pedirApagar={setGastoApagar} />}
              {tela === 'mes' && (
                <Mes {...{ mes, gastos, categorias, membros, executar, ocupado }}
                  mudarMes={(destino) => setMesEscolhido(destino === mesCorrente ? null : destino)} />
              )}
              {tela === 'contas' && <Contas {...{ contas, pagamentos, membros, usuario, dataHoje, executar, ocupado }} />}
            </>
          )}
        </main>
        {aviso && (
          <div className={aviso.erro ? 'aviso erro' : 'aviso'} role={aviso.erro ? 'alert' : 'status'}>
            {aviso.texto}
            {aviso.erro && <button onClick={() => setAviso(null)} aria-label="Fechar aviso">✕</button>}
          </div>
        )}
        <nav className="navegacao" aria-label="Telas">
          {telas.map(({ id, nome, emoji }) => (
            <button key={id} aria-current={tela === id ? 'page' : undefined} disabled={ocupado} onClick={() => trocarTela(id)}>
              <span aria-hidden="true">{emoji}</span>{nome}
            </button>
          ))}
        </nav>

        {gastoApagar && (
          <Dialogo titulo="Apagar gasto?" fechar={() => setGastoApagar(null)} ocupado={ocupado}>
            <p>Confirme para apagar o gasto de <strong>{formatarReal(gastoApagar.valor_centavos)}</strong>.</p>
            <button className="perigo" disabled={ocupado}
              onClick={() => executar(() => dados.apagarGasto(gastoApagar.id), 'Gasto apagado ✅', () => setGastoApagar(null))}>Apagar gasto</button>
          </Dialogo>
        )}
        {confirmarSaida && (
          <Dialogo titulo="Sair do app?" fechar={() => setConfirmarSaida(false)} ocupado={ocupado}>
            <p>Para entrar de novo, use seu e-mail e sua senha.</p>
            <button className="perigo" disabled={ocupado} onClick={async () => {
              if (operacao.current) return
              operacao.current = true
              setOcupado(true)
              setAviso(null)
              try {
                await dados.sair()
                await atualizarSessao()
              } catch {
                setAviso({ texto: 'Não deu para sair. Tente de novo.', erro: true })
              } finally {
                operacao.current = false
                setOcupado(false)
              }
            }}>Sair do app</button>
          </Dialogo>
        )}
      </div>
    </ContextoAviso.Provider>
  )
}
