import { useState } from 'react'
import { Marca } from '../componentes'
import { dados, demonstracao } from '../dados'

const cores = ['#23634a', '#9f4978', '#315d9e', '#8f4d26']

export function Entrar({ usuario, atualizarSessao, atualizarDados }) {
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [codigo, setCodigo] = useState('')
  const [nome, setNome] = useState('')
  const [cor, setCor] = useState(cores[0])
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')

  async function executar(acao, mensagem) {
    setErro('')
    setOcupado(true)
    try {
      await acao()
    } catch {
      setErro(mensagem)
    } finally {
      setOcupado(false)
    }
  }

  function enviar() {
    return executar(async () => {
      await dados.entrar(email.trim().toLowerCase())
      setEnviado(true)
    }, 'O código não saiu. Confira o e-mail e tente de novo em instantes.')
  }

  function confirmar() {
    return executar(async () => {
      await dados.confirmarCodigo(email.trim().toLowerCase(), codigo)
      await atualizarSessao()
    }, 'O código não funcionou. Confira os 6 números ou peça outro código.')
  }

  async function salvarPerfil() {
    setErro('')
    setOcupado(true)
    try {
      await dados.salvarMembro({ user_id: usuario.id, nome: nome.trim(), cor })
      await atualizarDados()
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não deu para salvar seu nome. Tente de novo.')
    } finally {
      setOcupado(false)
    }
  }

  return (
    <main className="entrada">
      <Marca />
      {demonstracao && <p className="faixa-demo">Modo demonstração</p>}
      <section className="cartao-entrada">
        <span className="icone-entrada" aria-hidden="true">{usuario ? '👋' : '🔑'}</span>
        <h1>{usuario ? 'Como você se chama?' : 'Vamos entrar'}</h1>
        {erro && <p role="alert" className="erro-formulario">{erro}</p>}
        {usuario ? (
          <form className="formulario" onSubmit={(evento) => { evento.preventDefault(); void salvarPerfil() }}>
            <label>Seu nome<input autoComplete="given-name" value={nome} onChange={(evento) => setNome(evento.target.value)} required maxLength={40} /></label>
            <fieldset>
              <legend>Sua cor</legend>
              <div className="cores">
                {cores.map((opcao, indice) => (
                  <button type="button" key={opcao} style={{ '--cor-perfil': opcao }} aria-pressed={cor === opcao}
                    aria-label={['Verde', 'Rosa', 'Azul', 'Laranja'][indice]} onClick={() => setCor(opcao)}>{cor === opcao && '✓'}</button>
                ))}
              </div>
            </fieldset>
            <button className="primario" disabled={ocupado || !nome.trim()}>Salvar meu nome</button>
            <button type="button" className="secundario" disabled={ocupado}
              onClick={() => executar(async () => { await dados.sair(); await atualizarSessao() }, 'Não deu para sair. Tente de novo.')}>Trocar e-mail</button>
          </form>
        ) : (
          <form className="formulario" onSubmit={(evento) => { evento.preventDefault(); void (enviado ? confirmar() : enviar()) }}>
            {enviado ? (
              <>
                <p className="subtitulo">{demonstracao ? 'Na demonstração, use 123456.' : 'Abra seu e-mail e digite o código que chegou.'}</p>
                <label>Código de 6 números
                  <input key="codigo" autoFocus className="codigo" type="text" inputMode="numeric" autoComplete="one-time-code"
                    maxLength={6} pattern="[0-9]{6}" value={codigo} required
                    onChange={(evento) => setCodigo(evento.target.value.replace(/\D/g, ''))} />
                </label>
                <button className="primario" disabled={ocupado || codigo.length !== 6}>{ocupado ? 'Entrando…' : 'Entrar'}</button>
                <button type="button" className="secundario" disabled={ocupado} onClick={() => {
                  setEnviado(false)
                  setCodigo('')
                  setErro('')
                }}>Trocar e-mail ou pedir outro código</button>
              </>
            ) : (
              <>
                <p className="subtitulo">{demonstracao ? 'Digite um e-mail para testar a entrada.' : 'Você vai receber um código por e-mail.'}</p>
                <label>Seu e-mail<input key="email" type="email" autoComplete="email" value={email} required
                  placeholder="voce@exemplo.com" onChange={(evento) => setEmail(evento.target.value)} /></label>
                <button className="primario" disabled={ocupado}>{ocupado ? 'Enviando…' : 'Enviar código'}</button>
              </>
            )}
          </form>
        )}
      </section>
    </main>
  )
}
